
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.transaction import Transaction
from app.schemas.transaction import TransactionCreate


def create_transaction(db: Session, data: TransactionCreate, user_id: int):
    payload = data.model_dump()
    client_id = payload.get("client_transaction_id")

    if client_id:
        existing = (
            db.query(Transaction)
            .filter(
                Transaction.user_id == user_id,
                Transaction.client_transaction_id == client_id,
            )
            .first()
        )

        if existing:
            return existing

    transaction = Transaction(**payload, user_id=user_id)

    try:
        db.add(transaction)
        db.commit()
        db.refresh(transaction)
        return transaction

    except IntegrityError:
        db.rollback()

        # Another simultaneous request may have inserted the same record.
        if client_id:
            existing = (
                db.query(Transaction)
                .filter(
                    Transaction.user_id == user_id,
                    Transaction.client_transaction_id == client_id,
                )
                .first()
            )

            if existing:
                return existing

        raise


def get_transactions(db: Session, user_id: int):
    return (
        db.query(Transaction)
        .filter(Transaction.user_id == user_id)
        .order_by(
            Transaction.transaction_date.desc(),
            Transaction.id.desc(),
        )
        .all()
    )


def get_transaction(db: Session, transaction_id: int, user_id: int):
    return (
        db.query(Transaction)
        .filter(
            Transaction.id == transaction_id,
            Transaction.user_id == user_id,
        )
        .first()
    )


def update_transaction(
    db: Session,
    transaction: Transaction,
    data: TransactionCreate,
):
    for field, value in data.model_dump(
        exclude={"client_transaction_id"}
    ).items():
        setattr(transaction, field, value)

    db.commit()
    db.refresh(transaction)

    return transaction


def delete_transaction(db: Session, transaction: Transaction):
    db.delete(transaction)
    db.commit()