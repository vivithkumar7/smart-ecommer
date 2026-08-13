import os
from typing import Optional

from dotenv import load_dotenv


load_dotenv()


class Settings:
    DATABASE_URL: str = (
        os.getenv("DATABASE_URL")
        or os.getenv("DB_URL")
        or "sqlite:///./ecommerce.db"
    )

    SECRET_KEY: str = (
        os.getenv("SECRET_KEY")
        or os.getenv("JWT_SECRET")
        or "change_this_to_a_long_random_secret_key"
    )
    ALGORITHM: str = (
        os.getenv("ALGORITHM")
        or os.getenv("JWT_ALGORITHM")
        or "HS256"
    )
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(
        os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES")
        or os.getenv("ACCESS_TOKEN_MINUTES")
        or 30
    )
    REFRESH_TOKEN_EXPIRE_DAYS: int = int(
        os.getenv("REFRESH_TOKEN_EXPIRE_DAYS")
        or os.getenv("REFRESH_TOKEN_DAYS")
        or 7
    )

    AUTH0_DOMAIN: str = os.getenv("AUTH0_DOMAIN") or ""
    AUTH0_CLIENT_ID: str = os.getenv("AUTH0_CLIENT_ID") or ""
    AUTH0_CLIENT_SECRET: str = os.getenv("AUTH0_CLIENT_SECRET") or ""
    AUTH0_AUDIENCE: str = os.getenv("AUTH0_AUDIENCE") or ""
    AUTH0_CALLBACK_URL: str = (
        os.getenv("AUTH0_CALLBACK_URL")
        or "http://localhost:8000/auth/social/callback"
    )

    FRONTEND_URL: Optional[str] = os.getenv("FRONTEND_URL")


settings = Settings()
