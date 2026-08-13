from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.auth0 import Auth0Error, detect_provider, get_auth0_userinfo
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    verify_password,
)
from app.crud.user import (
    create_social_user,
    create_user,
    get_user_by_auth0_sub,
    get_user_by_email,
)
from app.db.database import get_db
from app.models.user import User
from app.schemas.user import (
    RefreshTokenRequest,
    SocialLoginRequest,
    TokenResponse,
    UserCreate,
    UserLogin,
    UserOut,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _issue_tokens(user: User) -> TokenResponse:
    token_data = {"sub": str(user.id), "role": user.role.value, "email": user.email}
    access_token = create_access_token(token_data)
    refresh_token = create_refresh_token(token_data)
    return TokenResponse(access_token=access_token, refresh_token=refresh_token)


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    existing = get_user_by_email(db, user_in.email)
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")
    user = create_user(db, user_in)
    return user


@router.post("/login", response_model=TokenResponse)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    user = get_user_by_email(db, credentials.email)
    if not user or not user.password or not verify_password(credentials.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is disabled")
    return _issue_tokens(user)


@router.post("/refresh", response_model=TokenResponse)
def refresh_token(payload: RefreshTokenRequest, db: Session = Depends(get_db)):
    decoded = decode_token(payload.refresh_token)
    if not decoded or decoded.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    user = db.query(User).filter(User.id == decoded.get("sub")).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found or inactive")

    return _issue_tokens(user)


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/social/login", response_model=TokenResponse)
async def social_login(payload: SocialLoginRequest, db: Session = Depends(get_db)):
    """Exchanges a validated Auth0 access token (Google/Facebook login) for
    our own JWT access/refresh token pair. Creates the user on first login."""
    try:
        profile = await get_auth0_userinfo(payload.auth0_access_token)
    except Auth0Error as e:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))

    auth0_sub = profile["sub"]
    email = profile["email"]
    name = profile.get("name") or profile.get("nickname") or email.split("@")[0]

    user = get_user_by_auth0_sub(db, auth0_sub)
    if not user:
        # link to an existing local account with the same email, if any
        user = get_user_by_email(db, email)
        if user:
            user.auth0_sub = auth0_sub
            user.provider = detect_provider(auth0_sub)
            db.commit()
            db.refresh(user)
        else:
            user = create_social_user(
                db, name=name, email=email, auth0_sub=auth0_sub, provider=detect_provider(auth0_sub)
            )

    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is disabled")

    return _issue_tokens(user)
