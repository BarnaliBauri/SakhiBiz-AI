
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.business_profile import (
    BusinessProfileCreate,
    BusinessProfileResponse
)

from app.services.business_profile_service import (
    get_business_profile,
    save_business_profile
)

router = APIRouter(
    prefix="/api/business-profile",
    tags=["Business Profile"]
)


@router.get("/", response_model=BusinessProfileResponse | None)
def read_business_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_business_profile(db, current_user.id)


@router.put("/", response_model=BusinessProfileResponse)
def update_business_profile(
    data: BusinessProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        return save_business_profile(
            db,
            data,
            current_user.id
        )

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to save business profile."
        )