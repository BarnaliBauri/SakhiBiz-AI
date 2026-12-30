
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import (
    Base,
    engine,
    check_database_connection,
)

# Import models before creating database tables.
from app.models.transaction import Transaction
from app.models.business_profile import BusinessProfile
from app.models.user import User

# Import API routers.
from app.routers.transactions import router as transaction_router
from app.routers.dashboard import router as dashboard_router

from app.routers import ai
from app.routers import coach
from app.routers import business_profile
from app.routers import reports
from app.routers import auth
from app.routers import schemes


@asynccontextmanager
async def lifespan(app: FastAPI):
    check_database_connection()
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="SakhiBiz AI",
    description="Your AI Co-Founder. Your Business. Your Growth.",
    version="1.0.0",
    lifespan=lifespan,
)


# Read allowed frontend addresses from environment variables.
frontend_origins = os.getenv(
    "FRONTEND_ORIGINS",
    "http://localhost:5174,"
    "http://127.0.0.1:5174,"
    "http://localhost:5173,"
    "http://127.0.0.1:5173",
)

allowed_origins = [
    origin.strip().rstrip("/")
    for origin in frontend_origins.split(",")
    if origin.strip()
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers.
app.include_router(transaction_router)
app.include_router(dashboard_router)
app.include_router(ai.router)
app.include_router(coach.router)
app.include_router(business_profile.router)
app.include_router(reports.router)
app.include_router(auth.router)
app.include_router(schemes.router)


@app.get("/")
def home():
    return {
        "application": "SakhiBiz AI",
        "message": "Your AI Co-Founder. Your Business. Your Growth.",
        "status": "running",
    }


@app.get("/api/health")
def health_check():
    check_database_connection()

    return {
        "application": "SakhiBiz AI",
        "backend": "connected",
        "database": "connected",
        "status": "healthy",
    }