
import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types

from app.schemas.ai_transaction import TransactionExtractionResponse


# Load backend/.env reliably, regardless of the working directory.
BACKEND_ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=BACKEND_ENV_FILE)

API_KEY = os.getenv("GEMINI_API_KEY")
MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")

SUPPORTED_LANGUAGES = {
    "en": "English",
    "bn": "Bengali",
    "hi": "Hindi",
}


def extract_transactions(
    user_text: str,
    language: str = "en",
) -> TransactionExtractionResponse:

    if not API_KEY:
        raise RuntimeError(
            "Gemini API key is missing. Configure GEMINI_API_KEY "
            "in backend/.env or your deployment environment."
        )

    if not user_text or not user_text.strip():
        raise ValueError(
            "Please enter a transaction description."
        )

    if len(user_text) > 2000:
        raise ValueError(
            "Please keep the description under 2,000 characters."
        )

    if language not in SUPPORTED_LANGUAGES:
        language = "en"

    preferred_language = SUPPORTED_LANGUAGES[language]

    system_instruction = f"""
You are SakhiBiz AI, a business transaction assistant.

The user's preferred response language is {preferred_language}.

Extract only sales and expenses explicitly mentioned by the user.

Rules:
1. A sale must have transaction_type "sale".
2. An expense must have transaction_type "expense".
3. Extract the exact amount mentioned.
4. Never invent an amount or transaction.
5. Choose a suitable category.
6. If an amount is missing or unclear, do not create that
   transaction. Set needs_clarification to true.
7. If both sales and expenses are mentioned, return both.
8. Do not calculate totals or profit.
9. Understand Bengali, Hindi and English input.
10. Return data matching the required response structure.
11. Write clarification_question in {preferred_language}.
12. Keep clarification questions short and easy to understand.
13. Do not translate or change the numerical amount.
"""

    client = genai.Client(api_key=API_KEY)

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=user_text.strip(),
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=TransactionExtractionResponse,
            temperature=0.1,
        ),
    )

    if not response.text:
        raise RuntimeError(
            "The AI returned an empty response."
        )

    return TransactionExtractionResponse.model_validate_json(
        response.text
    )