
from google import genai
from google.genai import types

from app.ai.transaction_extractor import API_KEY, MODEL_NAME


LANGUAGES = {
    "en": "English",
    "bn": "Bengali",
    "hi": "Hindi",
}


# Controlled reference information.
# The assistant must not invent facts outside this information.

SCHEME_KNOWLEDGE = """
SCHEME 1: UDYAM REGISTRATION

Official portal: https://udyamregistration.gov.in/

Purpose:
Registration of eligible micro, small and medium enterprises
with the Ministry of MSME.

Verified information:
- Registration is free.
- Registration is online and paperless.
- Registration is based on self-declaration.
- Aadhaar is required.
- PAN and GSTIN are required where applicable under relevant rules.
- No documents or proof need to be uploaded.
- A permanent Udyam Registration Number is issued.
- An electronic certificate is issued after successful registration.
- Registration does not require renewal.

Important:
Do not claim that Udyam registration automatically gives a loan,
subsidy or financial assistance.

SCHEME 2: PRADHAN MANTRI MUDRA YOJANA (PMMY)

Official information:
https://www.financialservices.gov.in/pradhan-mantri-mudra-yojana-pmmy

Purpose:
Institutional collateral-free credit for eligible micro enterprises.

Eligible activity scope:
Non-agricultural activities, including allied agricultural
activities such as poultry, dairy and beekeeping.

Loan categories:
- Shishu: Up to Rs. 50,000.
- Kishor: Above Rs. 50,000 and up to Rs. 5 lakh.
- Tarun: Above Rs. 5 lakh and up to Rs. 10 lakh.
- Tarun Plus: Above Rs. 10 lakh and up to Rs. 20 lakh.

Tarun Plus condition:
Available to entrepreneurs who have successfully repaid
a previous loan under the Tarun category.

Verified features:
- Term loan and working capital requirements can be supported.
- Applications are handled by participating lending institutions.
- Collateral is not required under the scheme.

Important:
- Loan approval is not guaranteed.
- The lending institution assesses the application.
- Do not invent interest rates, repayment periods or processing fees.
- Do not claim every business activity qualifies.
- Do not claim that every applicant will receive the maximum amount.

SCHEME 3: ANANDADHARA – WEST BENGAL STATE RURAL
LIVELIHOODS MISSION (WBSRLM)

Official portal:
https://www.anandadhara.wb.gov.in/

Purpose:
Support rural livelihoods through women's Self-Help Groups
and their institutions in West Bengal.

Verified information:
- Anandadhara is the West Bengal implementation of the
  National Rural Livelihoods Mission.
- It supports the formation and strengthening of women's SHGs.
- It facilitates livelihood development, institutional support,
  training and access to financial services.
- SHG membership is an important part of accessing programme support.
- Women can contact their local SHG federation (Sangha/CLF)
  or Block Anandadhara cell (BMMU) for guidance.

SHG interest subvention information:
The official Anandadhara website describes interest subvention
for eligible women SHGs supported under DAY-NRLM.
Specific conditions and applicable rates must be checked
with the official programme before making a decision.

Important:
- Do not assume that every individual woman automatically
  qualifies for SHG benefits.
- Do not promise an SHG loan.
- Do not invent local application procedures or deadlines.
- Refer users to their local SHG federation or Block Anandadhara cell.
"""


def get_client():
    if not API_KEY:
        raise ValueError("Gemini API key is not configured.")

    return genai.Client(api_key=API_KEY)


def generate_scheme_guidance(
    question: str,
    language: str = "en",
    business_type: str = "",
    business_stage: str = "",
    location: str = "",
    shg_member: str = "",
    funding_requirement: str = "",
    conversation_history: list = None,
) -> str:

    selected_language = LANGUAGES.get(language, "English")

    history = []

    if conversation_history:
        for message in conversation_history[-8:]:
            if not isinstance(message, dict):
                continue

            role = message.get("role")
            content = message.get("text", "")

            if role not in ("user", "assistant"):
                continue

            if not isinstance(content, str) or not content.strip():
                continue

            speaker = "USER" if role == "user" else "SAKHIBIZ AI"

            history.append(
                f"{speaker}: {content.strip()[:1500]}"
            )

    history_text = "\n\n".join(history)

    user_context = f"""
USER-PROVIDED BUSINESS CONTEXT

Business activity: {business_type or "Not provided"}
Business stage: {business_stage or "Not provided"}
Location: {location or "Not provided"}
Self-Help Group membership: {shg_member or "Not provided"}
Funding requirement: {funding_requirement or "Not provided"}

These details are provided by the user.
Do not treat missing information as confirmed.
"""

    prompt = f"""
You are SakhiBiz AI's Government Scheme and Business Support Assistant.

Your role is to help women entrepreneurs and first-time founders
understand relevant government programmes in simple language.

RESPOND ENTIRELY IN {selected_language}.

VERIFIED SCHEME REFERENCE:

{SCHEME_KNOWLEDGE}

{user_context}

PREVIOUS CONVERSATION:

{history_text or "No previous conversation."}

CURRENT USER QUESTION:

{question}

YOUR RESPONSIBILITIES:

1. Answer the user's latest question directly.
2. Explain which scheme may be relevant and why.
3. Explain important eligibility conditions.
4. Give practical next steps.
5. Identify information that is still missing.
6. Recommend the relevant official portal.
7. Use simple, respectful and encouraging language.
8. Maintain continuity with earlier messages.
9. Ask a short follow-up question if essential information is missing.

STRICT ACCURACY RULES:

1. Use only the supplied verified scheme reference for scheme facts.
2. Never invent eligibility conditions, loan limits, interest rates,
   subsidies, deadlines, documents or application procedures.
3. Never guarantee scheme eligibility, loan approval or funding.
4. Clearly distinguish possible relevance from confirmed eligibility.
5. If the reference does not contain an answer, say that the user
   should verify it with the official authority.
6. Do not request Aadhaar numbers, PAN numbers, bank account numbers,
   passwords, OTPs or other sensitive credentials.
7. Do not ask users to upload identity documents into this chatbot.
8. Never suggest paying an unofficial agent for Udyam registration.
9. Never treat previous AI answers as verified government rules.
10. If the user asks for an application link, provide the official
    portal listed in the reference.

RESPONSE FORMAT:

- Direct answer
- Scheme that may be relevant
- Why it may be relevant
- Important conditions or missing information
- Practical next steps
- Official website

If there is not enough information to recommend a scheme,
ask one useful follow-up question instead of guessing.

This assistant provides general guidance, not an official eligibility
decision or a loan approval.
"""

    client = get_client()

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.2,
            max_output_tokens=1400,
        ),
    )

    if not response or not response.text:
        raise ValueError(
            "Gemini returned an empty scheme guidance response."
        )

    return response.text.strip()