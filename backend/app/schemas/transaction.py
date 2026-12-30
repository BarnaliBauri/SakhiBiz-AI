
from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class TransactionCreate(BaseModel):
    transaction_type: Literal["sale", "expense"]
    amount: float = Field(gt=0)
    category: str = Field(min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=500)
    payment_method: str | None = Field(default=None, max_length=50)
    transaction_date: date

    client_transaction_id: str | None = Field(
        default=None,
        max_length=36
    )


class TransactionUpdate(TransactionCreate):
    pass


class TransactionResponse(TransactionCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)