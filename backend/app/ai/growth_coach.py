
from google import genai
from google.genai import types

from app.ai.transaction_extractor import API_KEY, MODEL_NAME


# --------------------------------------------------
# LANGUAGE CONFIGURATION
# --------------------------------------------------

LANGUAGES = {
    "en": "English",
    "bn": "Bengali",
    "hi": "Hindi",
}


def get_language(language: str) -> str:
    return LANGUAGES.get(language, "English")


# --------------------------------------------------
# GEMINI CLIENT
# --------------------------------------------------

def get_client():
    if not API_KEY:
        raise ValueError("Gemini API key is not configured.")

    return genai.Client(api_key=API_KEY)


# --------------------------------------------------
# FINANCIAL CONTEXT
# --------------------------------------------------

def get_financial_context(financial_data: dict) -> str:
    total_sales = financial_data.get("total_sales", 0)
    total_expenses = financial_data.get("total_expenses", 0)

    net_amount = financial_data.get(
        "net_amount_before_other_costs",
        total_sales - total_expenses
    )

    transaction_count = financial_data.get("transaction_count", 0)

    return f"""
VERIFIED FINANCIAL RECORDS

Total recorded sales: ₹{total_sales}
Total recorded expenses: ₹{total_expenses}
Difference between recorded sales and expenses: ₹{net_amount}
Number of recorded transactions: {transaction_count}

Important:
- These figures come from the user's saved transaction records.
- The difference is not necessarily actual profit.
- Do not assume that all business transactions have been recorded.
- Do not invent missing figures, dates, customers or products.
"""


# --------------------------------------------------
# BUSINESS PROFILE CONTEXT
# --------------------------------------------------

def get_business_context(business_profile) -> str:
    if not business_profile:
        return """
BUSINESS PROFILE

The user has not completed a business profile.

Do not assume the business category, products, customers,
location or business model.

Give generally useful suggestions based on available records.
Ask a short follow-up question when business-specific context
is necessary.
"""

    return f"""
BUSINESS PROFILE

Business name: {business_profile.business_name}
Business category: {business_profile.business_category}
Business location: {business_profile.business_location or "Not provided"}
Business description: {business_profile.business_description or "Not provided"}

Use this information to make recommendations relevant to
the user's actual business.

Do not invent additional details about the business.
"""


# --------------------------------------------------
# EMPTY RECORD MESSAGE
# --------------------------------------------------

def get_empty_message(language: str) -> str:
    messages = {
        "en": (
            "Welcome to your SakhiBiz Growth Coach! "
            "You haven't recorded any transactions yet. "
            "Start by adding your first sale or expense. "
            "Once you have some records, I can help you "
            "understand your business and identify growth opportunities."
        ),
        "bn": (
            "আপনার SakhiBiz Growth Coach-এ স্বাগতম! "
            "আপনি এখনও কোনো লেনদেন যোগ করেননি। "
            "প্রথমে আপনার প্রথম বিক্রি বা খরচের তথ্য যোগ করুন। "
            "কিছু রেকর্ড তৈরি হলে আমি আপনার ব্যবসা বুঝতে "
            "এবং উন্নতির সুযোগ খুঁজে পেতে সাহায্য করব।"
        ),
        "hi": (
            "आपके SakhiBiz Growth Coach में स्वागत है! "
            "आपने अभी तक कोई लेन-देन दर्ज नहीं किया है। "
            "सबसे पहले अपनी पहली बिक्री या खर्च दर्ज करें। "
            "कुछ रिकॉर्ड होने के बाद मैं आपके व्यवसाय को समझने "
            "और विकास के अवसर पहचानने में मदद कर सकता हूँ।"
        ),
    }

    return messages.get(language, messages["en"])


# --------------------------------------------------
# MAIN GROWTH COACH
# --------------------------------------------------

def generate_growth_advice(
    financial_data: dict,
    business_profile=None,
    language: str = "en",
    simple_explanations: bool = True,
    growth_suggestions: bool = True
) -> str:

    selected_language = get_language(language)

    transaction_count = financial_data.get("transaction_count", 0)

    if transaction_count == 0:
        return get_empty_message(language)

    financial_context = get_financial_context(financial_data)
    business_context = get_business_context(business_profile)

    explanation_style = (
        "Use simple, beginner-friendly language. "
        "Explain business terms briefly."
        if simple_explanations
        else "Use clear and professional business language."
    )

    suggestion_instruction = (
        """
        Provide exactly three practical growth suggestions.
        Each suggestion must be affordable and realistic
        for a small or first-time entrepreneur.
        """
        if growth_suggestions
        else """
        Focus on understanding the current financial position.
        Do not provide unnecessary growth recommendations.
        """
    )

    prompt = f"""
You are SakhiBiz AI, a supportive and practical AI co-founder
for women entrepreneurs, first-time founders and small businesses.

Your role is to help the entrepreneur understand their business
and make informed decisions.

Respond entirely in {selected_language}.

{explanation_style}

{financial_context}

{business_context}

YOUR TASK:

Analyse the available information and prepare a useful
business growth report.

Follow this exact structure:

### 1. Business Overview
Briefly explain what the available records tell us.
Mention when information is insufficient.

### 2. Sales Performance
Explain the recorded sales.
Do not invent sales trends or compare periods unless the
provided data supports that comparison.

### 3. Expense Analysis
Explain recorded expenses.
Identify possible areas to review, but do not label an expense
as unnecessary without evidence.

### 4. Growth Opportunities
{suggestion_instruction}

Make recommendations relevant to the business profile when
available. Otherwise, clearly state when a suggestion is general.

### 5. Action Plan
Give three clear next steps.
Make them specific, simple and achievable.

### 6. What to Track Next
Suggest which business records the entrepreneur should maintain
to make better decisions.

IMPORTANT RESPONSIBLE AI RULES:

1. Never invent financial records or business information.
2. Never describe sales minus expenses as guaranteed profit.
3. Do not guarantee income, loans, funding or business success.
4. Do not claim that the user is eligible for a government scheme
   without checking the applicable eligibility requirements.
5. Clearly distinguish recorded facts from suggestions.
6. If information is insufficient, ask questions instead of guessing.
7. Be encouraging, respectful and practical.
8. Avoid complicated accounting terminology.
9. Do not recommend expensive tools or investments without
   explaining lower-cost alternatives.
10. Never shame the entrepreneur for low sales or high expenses.

Make the response useful, specific and concise.
"""

    client = get_client()

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.3,
            max_output_tokens=1800
        )
    )

    if not response or not response.text:
        raise ValueError("Gemini returned an empty Growth Coach response.")

    return response.text.strip()


# --------------------------------------------------
# CONVERSATIONAL AI GROWTH COACH
# --------------------------------------------------

def generate_coach_response(
    question: str,
    financial_data: dict,
    business_profile=None,
    language: str = "en",
    simple_explanations: bool = True,
    conversation_history: list = None
) -> str:

    selected_language = get_language(language)

    financial_context = get_financial_context(financial_data)
    business_context = get_business_context(business_profile)

    explanation_style = (
        "Use simple, beginner-friendly language. "
        "Explain business terms with practical examples."
        if simple_explanations
        else "Use clear and professional business language."
    )

    # --------------------------------------------------
    # BUILD CONVERSATION HISTORY
    # --------------------------------------------------

    history_context = ""

    if conversation_history:
        valid_messages = []

        for message in conversation_history[-12:]:
            if not isinstance(message, dict):
                continue

            role = message.get("role")
            text = message.get("text", "")

            if role not in ("user", "assistant"):
                continue

            if not isinstance(text, str) or not text.strip():
                continue

            speaker = (
                "ENTREPRENEUR"
                if role == "user"
                else "SAKHIBIZ AI"
            )

            valid_messages.append(
                f"{speaker}: {text.strip()[:2000]}"
            )

        if valid_messages:
            history_context = """
PREVIOUS CONVERSATION

Use this conversation to understand the user's follow-up
questions, references and preferences.

""" + "\n\n".join(valid_messages)

    # --------------------------------------------------
    # CONVERSATION PROMPT
    # --------------------------------------------------

    prompt = f"""
You are SakhiBiz AI, a supportive and practical AI co-founder
for women entrepreneurs, first-time founders and small businesses.

You help entrepreneurs understand their finances, improve
business decisions and identify realistic growth opportunities.

Respond entirely in {selected_language}.

{explanation_style}

{financial_context}

{business_context}

{history_context}

CURRENT ENTREPRENEUR QUESTION:

{question}

YOUR RESPONSIBILITIES:

1. Answer the user's latest question directly.
2. Understand references to earlier messages.
   For example, if the user says "explain that again",
   use the previous conversation to identify what they mean.
3. Maintain conversational continuity instead of treating
   every question as a completely new conversation.
4. Use the latest verified financial records when discussing
   sales, expenses or financial performance.
5. Give practical and affordable recommendations.
6. Explain unfamiliar business terms simply.
7. Ask a follow-up question if important information is missing.
8. If the business profile is unavailable, do not assume
   what business the user operates.
9. Never invent sales, expenses, profit or business details.
10. Never guarantee income, loans, funding or business success.
11. Clearly distinguish recorded facts from estimates and suggestions.
12. Be encouraging, respectful and concise.
13. Do not repeat the entire previous answer unnecessarily.
14. If the user changes the topic, respond to the new question.
15. Never treat previous AI-generated suggestions as verified
    financial records.

IMPORTANT DATA RULE:

The latest financial records supplied by the application
are the source of truth for financial calculations.

Conversation history is provided only for context.
It must never override verified financial records.

Give an actionable answer with clear next steps.
"""

    client = get_client()

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.4,
            max_output_tokens=1200
        )
    )

    if not response or not response.text:
        raise ValueError("Gemini returned an empty response.")

    return response.text.strip()