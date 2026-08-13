import uuid
from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, EmailStr, Field, ConfigDict


class RoleEnum(str, Enum):
    admin = "admin"
    staff = "staff"
    customer = "customer"


class UserCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(..., min_length=8)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    email: EmailStr
    role: RoleEnum
    provider: str
    is_active: bool
    created_at: datetime


class UserUpdateRole(BaseModel):
    role: RoleEnum


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class SocialLoginRequest(BaseModel):
    """Frontend sends the Auth0 access_token/id_token obtained after
    Google/Facebook login via Auth0's Universal Login."""
    auth0_access_token: str
