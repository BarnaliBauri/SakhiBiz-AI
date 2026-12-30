
import os

from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker, declarative_base


# Use SQLite locally and PostgreSQL when DATABASE_URL is configured.
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./sakhibiz.db",
)

database_url = make_url(DATABASE_URL)

# SQLite requires a special connection argument.
connect_args = (
    {"check_same_thread": False}
    if database_url.get_backend_name() == "sqlite"
    else {}
)

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

Base = declarative_base()


def get_db():
    """Provide a database session to an API request."""
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


def check_database_connection():
    """Check whether the database is reachable."""
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))

    return True