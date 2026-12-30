
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.ai.scheme_assistant import generate_scheme_guidance


router = APIRouter(
    prefix="/api/schemes",
    tags=["Government Schemes"],
)


class SchemeChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    text: str = Field(min_length=1, max_length=1500)


class SchemeAssistantRequest(BaseModel):
    question: str = Field(min_length=2, max_length=1500)

    language: Literal["en", "bn", "hi"] = "en"

    business_type: str = Field(default="", max_length=150)
    business_stage: str = Field(default="", max_length=100)
    location: str = Field(default="", max_length=150)
    shg_member: str = Field(default="", max_length=50)
    funding_requirement: str = Field(default="", max_length=100)

    conversation_history: list[SchemeChatMessage] = Field(
        default_factory=list,
        max_length=8,
    )


class SchemeAssistantResponse(BaseModel):
    answer: str
    language: str
    assistant: str = "SakhiBiz Scheme Assistant"


@router.post(
    "/assistant",
    response_model=SchemeAssistantResponse,
)
def ask_scheme_assistant(
    data: SchemeAssistantRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Authentication is required.
    # No personal identity or financial credentials are sent to Gemini.

    try:
        answer = generate_scheme_guidance(
            question=data.question,
            language=data.language,
            business_type=data.business_type,
            business_stage=data.business_stage,
            location=data.location,
            shg_member=data.shg_member,
            funding_requirement=data.funding_requirement,
            conversation_history=[
                message.model_dump()
                for message in data.conversation_history
            ],
        )

        return SchemeAssistantResponse(
            answer=answer,
            language=data.language,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error),
        )

    except Exception:
        raise HTTPException(
            status_code=502,
            detail=(
                "The Scheme Assistant is temporarily unavailable. "
                "Please try again."
            ),
        )