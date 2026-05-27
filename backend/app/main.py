"""
AgentAI Platform - Main FastAPI Application
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware

from app.config import settings
from app.database import engine, Base
from app.api import auth, agents, chat, marketplace

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AgentAI Platform API",
    description="Build and deploy AI agents for any use case",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(agents.router, prefix="/api/agents", tags=["Agents"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(marketplace.router, prefix="/api/marketplace", tags=["Marketplace"])


@app.get("/api/health")
def health_check():
    return {"status": "ok", "version": "1.0.0"}
