
from sqlalchemy.orm import Session

from app.models.transaction import Transaction


def get_financial_summary(db: Session, user_id: int):
    transactions = (
        db.query(Transaction)
        .filter(Transaction.user_id == user_id)
        .all()
    )

    total_sales = sum(
        t.amount for t in transactions
        if t.transaction_type == "sale"
    )

    total_expenses = sum(
        t.amount for t in transactions
        if t.transaction_type == "expense"
    )

    return {
        "total_sales": total_sales,
        "total_expenses": total_expenses,
        "net_amount_before_other_costs": total_sales - total_expenses,
        "transaction_count": len(transactions)
    }