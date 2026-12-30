
from sqlalchemy import (
    Column, Integer, String, Float, Date, ForeignKey,
    UniqueConstraint
)
from sqlalchemy.orm import relationship

from app.database import Base


class Transaction(Base):
    __tablename__ = "transactions"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "client_transaction_id",
            name="uq_user_client_transaction"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True,
        index=True
    )

    client_transaction_id = Column(String(36), nullable=True, index=True)

    transaction_type = Column(String(20), nullable=False)
    amount = Column(Float, nullable=False)
    category = Column(String(100), nullable=False)
    description = Column(String(500), nullable=True)
    payment_method = Column(String(50), nullable=True)
    transaction_date = Column(Date, nullable=False)

    user = relationship("User", back_populates="transactions")