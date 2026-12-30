
from sqlalchemy.orm import Session

from app.models.business_profile import BusinessProfile
from app.schemas.business_profile import BusinessProfileCreate


def get_business_profile(db: Session, user_id: int):
    return (
        db.query(BusinessProfile)
        .filter(BusinessProfile.user_id == user_id)
        .first()
    )


def save_business_profile(
    db: Session,
    data: BusinessProfileCreate,
    user_id: int
):
    profile = get_business_profile(db, user_id)

    if profile:
        for field, value in data.model_dump().items():
            setattr(profile, field, value)
    else:
        profile = BusinessProfile(
            **data.model_dump(),
            user_id=user_id
        )
        db.add(profile)

    db.commit()
    db.refresh(profile)

    return profile