import os
import secrets

from dotenv import load_dotenv
from fastapi import HTTPException, Request, Response
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired


load_dotenv()

SESSION_SECRET_KEY = os.getenv("SESSION_SECRET_KEY")

if not SESSION_SECRET_KEY:
    raise RuntimeError(
        "SESSION_SECRET_KEY is required for anonymous sessions."
    )

SESSION_COOKIE_NAME = "archmind_session"
SESSION_MAX_AGE = 60 * 60 * 24 * 7  # 7 days

serializer = URLSafeTimedSerializer(
    secret_key=SESSION_SECRET_KEY,
    salt="archmind-anonymous-session-v1"
)


def create_session_id() -> str:
    """Generate a cryptographically secure anonymous session ID."""
    return secrets.token_urlsafe(32)


def sign_session_id(session_id: str) -> str:
    """Sign the session ID to prevent client-side tampering."""
    return serializer.dumps(session_id)


def verify_session_cookie(cookie_value: str) -> str | None:
    """Verify a signed session cookie and its expiration."""
    try:
        session_id = serializer.loads(
            cookie_value,
            max_age=SESSION_MAX_AGE
        )

        if not isinstance(session_id, str):
            return None

        return session_id

    except (BadSignature, SignatureExpired):
        return None


def get_or_create_session(
    request: Request,
    response: Response
) -> str:
    """
    Retrieve a valid anonymous session or create a new one.

    The signed cookie contains only an opaque session ID.
    No API keys or project data are stored in it.
    """
    cookie_value = request.cookies.get(SESSION_COOKIE_NAME)

    if cookie_value:
        session_id = verify_session_cookie(cookie_value)

        if session_id:
            return session_id

    session_id = create_session_id()

    signed_cookie = sign_session_id(session_id)

    is_production = os.getenv("APP_ENV") == "production"

    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=signed_cookie,
        httponly=True,
        secure=is_production,
        samesite="lax",
        max_age=SESSION_MAX_AGE,
        path="/"
    )

    return session_id
