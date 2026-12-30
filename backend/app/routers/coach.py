
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.calculations.financial_summary import get_financial_summary
from app.services.business_profile_service import get_business_profile
from app.ai.growth_coach import (
    generate_growth_advice,
    generate_coach_response,
)


router = APIRouter(
    prefix="/api/coach",
    tags=["Growth Coach"]
)


# --------------------------------------------------
# REQUEST MODELS
# --------------------------------------------------

class GrowthCoachPreferences(BaseModel):
    language: Literal["en", "bn", "hi"] = "en"
    simple_explanations: bool = True
    growth_suggestions: bool = True


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    text: str = Field(min_length=1, max_length=2000)


class GrowthCoachQuestion(BaseModel):
    question: str = Field(min_length=2, max_length=1000)
    language: Literal["en", "bn", "hi"] = "en"
    simple_explanations: bool = True

    conversation_history: list[ChatMessage] = Field(
        default_factory=list,
        max_length=12
    )


# --------------------------------------------------
# GENERATE BUSINESS GROWTH ADVICE
# --------------------------------------------------

@router.post("/advice")
def get_business_advice(
    preferences: GrowthCoachPreferences,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        # Get only the logged-in user's financial records
        financial_data = get_financial_summary(
            db,
            current_user.id
        )

        # Get the user's optional business profile
        business_profile = get_business_profile(
            db,
            current_user.id
        )

        # Generate personalized AI growth advice
        advice = generate_growth_advice(
            financial_data=financial_data,
            business_profile=business_profile,
            language=preferences.language,
            simple_explanations=preferences.simple_explanations,
            growth_suggestions=preferences.growth_suggestions
        )

        return {
            "financial_summary": financial_data,
            "business_profile": (
                {
                    "business_name": business_profile.business_name,
                    "business_category": business_profile.business_category,
                    "business_location": business_profile.business_location,
                    "business_description": business_profile.business_description,
                }
                if business_profile else None
            ),
            "advice": advice
        }

    except Exception as error:
        print("Growth Coach error:", repr(error))

        raise HTTPException(
            status_code=502,
            detail=(
                "Growth Coach is temporarily unavailable. "
                "Please try again."
            )
        )


# --------------------------------------------------
# CONVERSATIONAL AI GROWTH COACH
# --------------------------------------------------

@router.post("/chat")
def chat_with_growth_coach(
    data: GrowthCoachQuestion,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        # Get the logged-in user's financial records
        financial_data = get_financial_summary(
            db,
            current_user.id
        )

        # Get the user's optional business profile
        business_profile = get_business_profile(
            db,
            current_user.id
        )

        # Generate an answer using Gemini and conversation context
        answer = generate_coach_response(
            question=data.question,
            financial_data=financial_data,
            business_profile=business_profile,
            language=data.language,
            simple_explanations=data.simple_explanations,
            conversation_history=[
                message.model_dump()
                for message in data.conversation_history
            ]
        )

        return {
            "answer": answer
        }

    except Exception as error:
        print("Growth Coach chat error:", repr(error))

        raise HTTPException(
            status_code=502,
            detail=(
                "The AI Coach is temporarily unavailable. "
                "Please try again."
            )
        )