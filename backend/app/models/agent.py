from sqlalchemy import Column, String, Boolean, DateTime, Text, JSON, ForeignKey, Integer
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from app.database import Base


class Agent(Base):
    __tablename__ = "agents"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    owner_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    system_prompt = Column(Text, nullable=False)
    model = Column(String, default="claude-sonnet-4-20250514")
    temperature = Column(String, default="0.7")
    max_tokens = Column(Integer, default=1024)
    tools = Column(JSON, default=list)       # List of enabled tool names
    is_public = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    category = Column(String, nullable=True)  # customer_support | research | coding | etc.
    avatar_emoji = Column(String, default="🤖")
    usage_count = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    owner = relationship("User", back_populates="agents")
    conversations = relationship("Conversation", back_populates="agent", cascade="all, delete-orphan")
