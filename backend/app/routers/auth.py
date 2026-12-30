
import os

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Response,
    status,
)
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.auth import (
    SignupRequest,
    LoginRequest,
    AuthResponse,
)
from app.schemas.user import UserResponse
from app.services import auth_service
from app.utils.security import create_access_token


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"],
)

COOKIE_NAME = "sakhibiz_session"


def set_session_cookie(response: Response, user_id: int):
    token = create_access_token(user_id)

    secure_cookie = (
        os.getenv("COOKIE_SECURE", "false").lower() == "true"
    )

    same_site = os.getenv(
        "COOKIE_SAMESITE",
        "lax",
    ).lower()

    if same_site not in {"lax", "strict", "none"}:
        raise ValueError(
            "COOKIE_SAMESITE must be lax, strict, or none."
        )

    if same_site == "none" and not secure_cookie:
        raise ValueError(
            "COOKIE_SECURE must be true when COOKIE_SAMESITE is none."
        )

    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        secure=secure_cookie,
        samesite=same_site,
        max_age=60 * 60 * 24,
        path="/",
    )


@router.post(
    "/signup",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def signup(
    data: SignupRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    try:
        user = auth_service.create_user(db, data)

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        )

    set_session_cookie(response, user.id)

    return {
        "message": "Account created successfully.",
        "user": user,
    }


@router.post(
    "/login",
    response_model=AuthResponse,
)
def login(
    data: LoginRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    user = auth_service.authenticate_user(
        db,
        str(data.email).lower(),
        data.password,
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
        )

    set_session_cookie(response, user.id)

    return {
        "message": "Login successful.",
        "user": user,
    }


@router.get(
    "/me",
    response_model=UserResponse,
)
def get_me(
    current_user: User = Depends(get_current_user),
):
    return current_user


@router.post("/logout")
def logout(response: Response):
    secure_cookie = (
        os.getenv("COOKIE_SECURE", "false").lower() == "true"
    )

    same_site = os.getenv(
        "COOKIE_SAMESITE",
        "lax",
    ).lower()

    response.delete_cookie(
        key=COOKIE_NAME,
        path="/",
        httponly=True,
        secure=secure_cookie,
        samesite=same_site,
    )

    return {
        "message": "Logged out successfully.",
    }