
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import date
from collections import defaultdict

from app.database import get_db
from app.calculations.financial_summary import get_financial_summary
from app.models.transaction import Transaction
from app.models.user import User
from app.dependencies.auth import get_current_user

router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard"]
)


@router.get("/summary")
def dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_financial_summary(db, current_user.id)


@router.get("/monthly")
def monthly_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    transactions = (
        db.query(Transaction)
        .filter(Transaction.user_id == current_user.id)
        .all()
    )

    today = date.today()
    months = []
    year = today.year
    month = today.month

    # Current month and previous eleven months
    for _ in range(12):
        months.append(f"{year}-{month:02d}")
        month -= 1

        if month == 0:
            month = 12
            year -= 1

    months.reverse()

    totals = defaultdict(
        lambda: {"sales": 0, "expenses": 0}
    )

    for item in transactions:
        key = item.transaction_date.strftime("%Y-%m")

        if key in months:
            if item.transaction_type == "sale":
                totals[key]["sales"] += item.amount
            elif item.transaction_type == "expense":
                totals[key]["expenses"] += item.amount

    result = []

    for key in months:
        year_text, month_text = key.split("-")

        month_name = date(
            int(year_text),
            int(month_text),
            1
        ).strftime("%b")

        result.append({
            "month": month_name,
            "sales": round(totals[key]["sales"], 2),
            "expenses": round(totals[key]["expenses"], 2)
        })

    return result


@router.get("/expense-categories")
def expense_category_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    transactions = (
        db.query(Transaction)
        .filter(
            Transaction.user_id == current_user.id,
            Transaction.transaction_type == "expense"
        )
        .all()
    )

    category_totals = defaultdict(float)

    for item in transactions:
        category_totals[item.category] += item.amount

    result = [
        {
            "category": category,
            "amount": round(amount, 2)
        }
        for category, amount in category_totals.items()
    ]

    result.sort(
        key=lambda item: item["amount"],
        reverse=True
    )

    return result