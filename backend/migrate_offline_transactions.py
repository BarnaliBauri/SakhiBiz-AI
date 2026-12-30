
from sqlalchemy import inspect, text

from app.database import engine


def migrate():
    inspector = inspect(engine)

    if "transactions" not in inspector.get_table_names():
        raise RuntimeError("Transactions table does not exist.")

    columns = [
        column["name"]
        for column in inspector.get_columns("transactions")
    ]

    with engine.begin() as connection:
        if "client_transaction_id" not in columns:
            connection.execute(text(
                "ALTER TABLE transactions "
                "ADD COLUMN client_transaction_id VARCHAR(36)"
            ))

        connection.execute(text(
            """
            CREATE UNIQUE INDEX IF NOT EXISTS
            uq_user_client_transaction
            ON transactions (user_id, client_transaction_id)
            """
        ))

    print("Offline transaction database migration completed.")


if __name__ == "__main__":
    migrate()