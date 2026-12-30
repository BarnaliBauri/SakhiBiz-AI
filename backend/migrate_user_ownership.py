
import sqlite3

DB_NAME = "sakhibiz.db"

connection = sqlite3.connect(DB_NAME)
cursor = connection.cursor()

try:
    # Add user_id to transactions if it does not exist
    transaction_columns = [
        column[1]
        for column in cursor.execute(
            "PRAGMA table_info(transactions)"
        ).fetchall()
    ]

    if "user_id" not in transaction_columns:
        cursor.execute("""
            ALTER TABLE transactions
            ADD COLUMN user_id INTEGER REFERENCES users(id)
        """)
        print("Added user_id to transactions.")

    # Add user_id to business_profiles if it does not exist
    profile_columns = [
        column[1]
        for column in cursor.execute(
            "PRAGMA table_info(business_profiles)"
        ).fetchall()
    ]

    if "user_id" not in profile_columns:
        cursor.execute("""
            ALTER TABLE business_profiles
            ADD COLUMN user_id INTEGER REFERENCES users(id)
        """)
        print("Added user_id to business_profiles.")

    # Create indexes
    cursor.execute("""
        CREATE INDEX IF NOT EXISTS ix_transactions_user_id
        ON transactions(user_id)
    """)

    cursor.execute("""
        CREATE UNIQUE INDEX IF NOT EXISTS ix_business_profiles_user_id
        ON business_profiles(user_id)
    """)

    connection.commit()
    print("\nDatabase migration completed successfully!")

except Exception as error:
    connection.rollback()
    print("Migration failed:", error)
    raise

finally:
    connection.close()