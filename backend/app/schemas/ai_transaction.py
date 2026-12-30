
from typing import Literal
from pydantic import BaseModel, Field, field_validator


class ExtractedTransaction(BaseModel):
    transaction_type: Literal["sale", "expense"]

    # Positive amount is checked separately using a validator.
    amount: float

    category: str = Field(min_length=1, max_length=100)

    description: str = Field(default="", max_length=500)

    @field_validator("amount")
    @classmethod
    def validate_amount(cls, value):
        if value <= 0:
            raise ValueError("Transaction amount must be greater than zero.")
        return value


class TransactionExtractionResponse(BaseModel):
    transactions: list[ExtractedTransaction] = Field(default_factory=list)

    needs_clarification: bool = False

    clarification_question: str | None = None