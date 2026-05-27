"""
Pydantic schemas for request/response validation.
"""
from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime


# ── Auth Schemas ──────────────────────────────────────────────
class UserRegister(BaseModel):
    email: EmailStr
    username: str
    password: str
    full_name: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: str
    email: str
    username: str
    full_name: Optional[str]
    plan: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ── Agent Schemas ─────────────────────────────────────────────
class AgentCreate(BaseModel):
    name: str
    description: Optional[str] = None
    system_prompt: str
    model: str = "claude-sonnet-4-20250514"
    temperature: str = "0.7"
    max_tokens: int = 1024
    tools: List[str] = []
    is_public: bool = False
    category: Optional[str] = None
    avatar_emoji: str = "🤖"


class AgentUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    system_prompt: Optional[str] = None
    model: Optional[str] = None
    temperature: Optional[str] = None
    max_tokens: Optional[int] = None
    tools: Optional[List[str]] = None
    is_public: Optional[bool] = None
    category: Optional[str] = None
    avatar_emoji: Optional[str] = None


class AgentOut(BaseModel):
    id: str
    owner_id: str
    name: str
    description: Optional[str]
    system_prompt: str
    model: str
    temperature: str
    max_tokens: int
    tools: List[str]
    is_public: bool
    is_active: bool
    category: Optional[str]
    avatar_emoji: str
    usage_count: int
    created_at: datetime

    class Config:
        from_attributes = True


# ── Chat Schemas ──────────────────────────────────────────────
class Message(BaseModel):
    role: str  # user | assistant
    content: str


class ChatRequest(BaseModel):
    agent_id: str
    message: str
    conversation_id: Optional[str] = None


class ChatResponse(BaseModel):
    conversation_id: str
    message: str
    usage: Optional[dict] = None


class ConversationOut(BaseModel):
    id: str
    agent_id: str
    title: Optional[str]
    messages: List[Any]
    created_at: datetime

    class Config:
        from_attributes = True
