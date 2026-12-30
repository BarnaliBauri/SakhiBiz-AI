
from typing import Literal

from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPAuthorizationCredentials
from pydantic import BaseModel, Field

from app.ai.transaction_extractor import extract_transactions
from app.schemas.ai_transaction import TransactionExtractionResponse
from app.utils.security import get_current_user
from app.models.user import User

router = APIRouter(
    prefix="/api/ai",
    tags=["AI"]
)


class TransactionTextRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2000)
    language: Literal["en", "bn", "hi"] = "en"
    simple_explanations: bool = True


@router.post(
    "/extract-transactions",
    response_model=TransactionExtractionResponse
)
def extract_transaction_data(
    request: TransactionTextRequest,
    current_user: User = Depends(get_current_user)
):
    try:
        result = extract_transactions(
            request.text,
            language=request.language
        )
        return result

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="AI service is temporarily unavailable. Please try again."
        )