"""
Chat routes: send messages to agents, manage conversations.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.database import get_db
from app.models.agent import Agent
from app.models.conversation import Conversation
from app.models.user import User
from app.schemas import ChatRequest, ChatResponse, ConversationOut
from app.utils.security import get_current_user
from app.services.agent_runner import AgentRunner

router = APIRouter()
runner = AgentRunner()


@router.post("/", response_model=ChatResponse)
def chat(
    data: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Get agent
    agent = db.query(Agent).filter(Agent.id == data.agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    if agent.owner_id != current_user.id and not agent.is_public:
        raise HTTPException(status_code=403, detail="Access denied")

    # Get or create conversation
    conversation = None
    if data.conversation_id:
        conversation = db.query(Conversation).filter(
            Conversation.id == data.conversation_id,
            Conversation.user_id == current_user.id,
        ).first()
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        conversation = Conversation(
            user_id=current_user.id,
            agent_id=agent.id,
            title=data.message[:60],
            messages=[],
        )
        db.add(conversation)
        db.commit()
        db.refresh(conversation)

    # Build history for the runner (last 20 messages)
    history = []
    messages = conversation.messages or []
    for msg in messages[-20:]:
        history.append({"role": msg["role"], "content": msg["content"]})

    # Run agent
    result = runner.run(
        user_message=data.message,
        system_prompt=agent.system_prompt,
        history=history,
        enabled_tools=agent.tools or [],
        model=agent.model,
        max_tokens=agent.max_tokens,
    )

    # Save messages to conversation
    now = datetime.utcnow().isoformat()
    new_messages = list(messages)
    new_messages.append({"role": "user", "content": data.message, "timestamp": now})
    new_messages.append({"role": "assistant", "content": result["response"], "timestamp": now})
    conversation.messages = new_messages

    # Increment usage count
    agent.usage_count = (agent.usage_count or 0) + 1

    db.commit()

    return ChatResponse(
        conversation_id=conversation.id,
        message=result["response"],
        usage=result.get("usage"),
    )


@router.get("/conversations", response_model=List[ConversationOut])
def list_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Conversation)
        .filter(Conversation.user_id == current_user.id, Conversation.is_active == True)
        .order_by(Conversation.updated_at.desc())
        .limit(50)
        .all()
    )


@router.get("/conversations/{conv_id}", response_model=ConversationOut)
def get_conversation(
    conv_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conv = db.query(Conversation).filter(
        Conversation.id == conv_id,
        Conversation.user_id == current_user.id,
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv


@router.delete("/conversations/{conv_id}", status_code=204)
def delete_conversation(
    conv_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conv = db.query(Conversation).filter(
        Conversation.id == conv_id,
        Conversation.user_id == current_user.id,
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    conv.is_active = False
    db.commit()
