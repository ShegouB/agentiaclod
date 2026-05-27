"""
Marketplace routes: browse and clone public agents.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.models.agent import Agent
from app.models.user import User
from app.schemas import AgentOut
from app.utils.security import get_current_user

router = APIRouter()


@router.get("/", response_model=List[AgentOut])
def list_marketplace_agents(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    limit: int = Query(20, le=100),
    offset: int = Query(0),
    db: Session = Depends(get_db),
):
    query = db.query(Agent).filter(Agent.is_public == True, Agent.is_active == True)
    if category:
        query = query.filter(Agent.category == category)
    if search:
        query = query.filter(
            Agent.name.ilike(f"%{search}%") | Agent.description.ilike(f"%{search}%")
        )
    return query.order_by(Agent.usage_count.desc()).offset(offset).limit(limit).all()


@router.get("/categories")
def list_categories(db: Session = Depends(get_db)):
    from sqlalchemy import func
    rows = (
        db.query(Agent.category, func.count(Agent.id).label("count"))
        .filter(Agent.is_public == True, Agent.is_active == True, Agent.category != None)
        .group_by(Agent.category)
        .all()
    )
    return [{"category": r.category, "count": r.count} for r in rows]


@router.post("/{agent_id}/clone", response_model=AgentOut, status_code=201)
def clone_agent(
    agent_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Clone a public marketplace agent into the user's workspace."""
    original = db.query(Agent).filter(Agent.id == agent_id, Agent.is_public == True).first()
    if not original:
        raise HTTPException(status_code=404, detail="Agent not found in marketplace")

    clone = Agent(
        owner_id=current_user.id,
        name=f"{original.name} (copy)",
        description=original.description,
        system_prompt=original.system_prompt,
        model=original.model,
        temperature=original.temperature,
        max_tokens=original.max_tokens,
        tools=original.tools,
        is_public=False,
        category=original.category,
        avatar_emoji=original.avatar_emoji,
    )
    db.add(clone)
    db.commit()
    db.refresh(clone)
    return clone
