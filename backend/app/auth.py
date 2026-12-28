
import logging
import os
import secrets
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User


SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key-change-me")
ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "120")
)
logger = logging.getLogger(__name__)


# =====================================================
# BEARER TOKEN AUTHENTICATION
# =====================================================

bearer_scheme = HTTPBearer(
    bearerFormat="JWT",
    auto_error=False
)


# =====================================================
# PASSWORD HASHING
# =====================================================

def hash_password(password: str) -> str:

    salt = bcrypt.gensalt()

    return bcrypt.hashpw(
        password.encode("utf-8"),
        salt
    ).decode("utf-8")


def verify_password(
    plain_password: str,
    hashed_password: object
) -> bool:

    if not isinstance(hashed_password, str) or not hashed_password:
        return False

    try:
        return bcrypt.checkpw(
            plain_password.encode("utf-8"),
            hashed_password.encode("utf-8")
        )
    except ValueError:
        logger.warning("Password verification rejected malformed bcrypt input.")
        return False


# =====================================================
# SECURE TOKEN GENERATION
# =====================================================

def generate_secure_token(length: int = 32) -> str:

    return secrets.token_urlsafe(length)


# =====================================================
# JWT ACCESS TOKEN
# =====================================================

def create_access_token(
    email: str,
    user_id: int | None = None
) -> str:

    expires = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": email,
        "exp": expires
    }

    if user_id is not None:
        payload["user_id"] = user_id

    return jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


# =====================================================
# AUTHENTICATED USER
# =====================================================

def get_current_user(

    credentials: HTTPAuthorizationCredentials | None = Depends(
        bearer_scheme
    ),

    db: Session = Depends(get_db)

) -> User:

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"}
    )

    if credentials is None:
        raise credentials_exception

    if credentials.scheme.lower() != "bearer":
        raise credentials_exception

    return get_user_from_access_token(credentials.credentials, db)


def get_user_from_access_token(token: str, db: Session) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        email = payload.get("sub")
        user_id = payload.get("user_id")

        if email is None and user_id is None:
            raise credentials_exception

    except jwt.PyJWTError as exc:

        raise credentials_exception from exc

    user_query = db.query(User)

    if user_id is not None:

        user = user_query.filter(
            User.user_id == user_id
        ).first()

    else:

        user = user_query.filter(
            User.email == email
        ).first()

    if user is None:
        raise credentials_exception

    return user


# =====================================================
# ROLE-BASED ACCESS CONTROL
# =====================================================

def require_role(required_role: str):

    def dependency(
        current_user: User = Depends(get_current_user)
    ) -> User:

        user_role = (
            current_user.role or "farmer"
        ).strip().lower()

        if user_role != required_role.lower():

            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    f"This action requires the "
                    f"'{required_role}' role."
                )
            )

        return current_user

    return dependency
