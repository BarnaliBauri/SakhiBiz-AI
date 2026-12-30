
from sqlalchemy import Column, Integer, String, DateTime, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String(150), nullable=False)

    email = Column(
        String(255),
        unique=True,
        nullable=False,
        index=True
    )

    hashed_password = Column(String(255), nullable=False)

    auth_provider = Column(
        String(20),
        nullable=False,
        default="email",
        server_default="email"
    )

    is_active = Column(
        Boolean,
        nullable=False,
        default=True,
        server_default="1"
    )

    is_verified = Column(
        Boolean,
        nullable=False,
        default=True,
        server_default="1"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    # One user has one business profile
    business_profile = relationship(
        "BusinessProfile",
        back_populates="user",
        uselist=False
    )

    # One user can have multiple transactions
    transactions = relationship(
        "Transaction",
        back_populates="user"
    )