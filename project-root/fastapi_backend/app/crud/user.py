from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.user import User, RoleEnum
from app.schemas.user import UserCreate


def get_user_by_email(db: Session, email: str) -> User | None:
    return db.query(User).filter(User.email == email).first()


def get_user_by_id(db: Session, user_id: str) -> User | None:
    return db.query(User).filter(User.id == user_id).first()


def get_user_by_auth0_sub(db: Session, auth0_sub: str) -> User | None:
    return db.query(User).filter(User.auth0_sub == auth0_sub).first()


def create_user(db: Session, user_in: UserCreate, role: RoleEnum = RoleEnum.customer) -> User:
    db_user = User(
        name=user_in.name,
        email=user_in.email,
        password=hash_password(user_in.password),
        role=role,
        provider="local",
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


def create_social_user(db: Session, name: str, email: str, auth0_sub: str, provider: str) -> User:
    db_user = User(
        name=name,
        email=email,
        password=None,
        role=RoleEnum.customer,
        auth0_sub=auth0_sub,
        provider=provider,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user
