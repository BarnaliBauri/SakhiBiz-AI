
from app.ai.transaction_extractor import extract_transactions

message = (
    "I sold 5 dresses for 2500 rupees "
    "and spent 600 rupees on fabric."
)

try:
    result = extract_transactions(message)

    print("\nAI EXTRACTION RESULT")
    print("====================")

    print(result.model_dump_json(indent=2))

except Exception as error:
    print("\nAI TEST FAILED")
    print(error)