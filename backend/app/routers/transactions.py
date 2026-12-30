
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.models.transaction import Transaction
from app.schemas.transaction import TransactionCreate, TransactionResponse
from app.services import transaction_service

router = APIRouter(prefix="/api/transactions", tags=["Transactions"])


@router.post("/", response_model=TransactionResponse, status_code=201)
def add_transaction(
    data: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        return transaction_service.create_transaction(db, data, current_user.id)
    except IntegrityError:
        db.rollback()

        client_id = data.client_transaction_id
        if client_id:
            existing = db.query(Transaction).filter(
                Transaction.user_id == current_user.id,
                Transaction.client_transaction_id == client_id
            ).first()

            if existing:
                return existing

        raise HTTPException(status_code=409, detail="Unable to save transaction.")


@router.get("/", response_model=list[TransactionResponse])
def list_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return transaction_service.get_transactions(db, current_user.id)


@router.put("/{transaction_id}", response_model=TransactionResponse)
def edit_transaction(
    transaction_id: int,
    data: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    transaction = transaction_service.get_transaction(
        db, transaction_id, current_user.id
    )

    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")

    return transaction_service.update_transaction(db, transaction, data)


@router.delete("/{transaction_id}")
def remove_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    transaction = transaction_service.get_transaction(
        db, transaction_id, current_user.id
    )

    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")

    transaction_service.delete_transaction(db, transaction)

    return {"message": "Transaction deleted successfully"}