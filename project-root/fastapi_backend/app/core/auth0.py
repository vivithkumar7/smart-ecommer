"""
Auth0 integration helper.

Flow used here (Authorization Code / Universal Login handled entirely on the
frontend):
1. Frontend redirects user to Auth0 Universal Login (with Google / Facebook
   connection).
2. Auth0 redirects back to the frontend with an access_token / id_token.
3. Frontend sends that Auth0 access_token to our backend:
       POST /auth/social/login  { "auth0_access_token": "..." }
4. Backend calls Auth0's /userinfo endpoint to verify the token and fetch
   the user's profile, then creates/links a local user account and issues
   our OWN JWT access & refresh tokens.

This avoids needing to verify Auth0's RS256 JWKS locally for this milestone,
while still fully relying on Auth0 for the Google/Facebook OAuth dance.
"""

import httpx

from app.core.config import settings


class Auth0Error(Exception):
    pass


async def get_auth0_userinfo(auth0_access_token: str) -> dict:
    """Calls Auth0's /userinfo endpoint to validate the token and return
    the authenticated user's profile (sub, email, name, picture, etc.)."""
    if not settings.AUTH0_DOMAIN:
        raise Auth0Error("AUTH0_DOMAIN is not configured on the server")

    url = f"https://{settings.AUTH0_DOMAIN}/userinfo"
    headers = {"Authorization": f"Bearer {auth0_access_token}"}

    async with httpx.AsyncClient(timeout=10) as client:
        response = await client.get(url, headers=headers)

    if response.status_code != 200:
        raise Auth0Error("Invalid or expired Auth0 access token")

    data = response.json()
    if "sub" not in data or "email" not in data:
        raise Auth0Error("Auth0 profile is missing required fields (sub/email)")

    return data


def detect_provider(auth0_sub: str) -> str:
    """auth0 'sub' looks like 'google-oauth2|1234567' or 'facebook|1234567'."""
    if auth0_sub.startswith("google"):
        return "google"
    if auth0_sub.startswith("facebook"):
        return "facebook"
    return "auth0"
