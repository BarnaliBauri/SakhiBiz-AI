
from sqlalchemy import Column, Integer, String, Date, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class BusinessProfile(Base):
    __tablename__ = "business_profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        unique=True,
        index=True
    )

    owner_name = Column(String(100), nullable=False)
    business_name = Column(String(150), nullable=False)
    business_category = Column(String(100), nullable=False)
    business_location = Column(String(200), nullable=True)
    business_description = Column(String(1000), nullable=True)
    business_start_date = Column(Date, nullable=True)

    user = relationship("User", back_populates="business_profile")