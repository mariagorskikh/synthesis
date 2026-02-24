"""
Synapse Enterprise Agent Mesh Platform - Agents API
Full CRUD for agents plus metrics and activity endpoints.
"""

from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.models.database import Agent, KnowledgeDoc, AuditLog, get_db, User
from app.models.schemas import (
    AgentCreate,
    AgentUpdate,
    AgentResponse,
    AgentMetrics,
    AgentActivity,
    SuccessResponse,
)
from app.api.auth import get_current_user

router = APIRouter(prefix="/api/agents", tags=["agents"])


# ---------------------------------------------------------------------------
# List all agents
# ---------------------------------------------------------------------------

@router.get("/", response_model=list[AgentResponse])
async def list_agents(
    status_filter: Optional[str] = Query(None, alias="status"),
    department: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """List all agents with optional filtering."""
    query = db.query(Agent)

    if status_filter:
        query = query.filter(Agent.status == status_filter)
    if department:
        query = query.filter(Agent.department == department)
    if search:
        query = query.filter(
            Agent.name.ilike(f"%{search}%")
            | Agent.role.ilike(f"%{search}%")
            | Agent.description.ilike(f"%{search}%")
        )

    agents = query.order_by(Agent.created_at.desc()).all()
    return agents


# ---------------------------------------------------------------------------
# Get single agent
# ---------------------------------------------------------------------------

@router.get("/{agent_id}", response_model=AgentResponse)
async def get_agent(
    agent_id: str,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """Get a single agent by ID."""
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Agent not found")
    return agent


# ---------------------------------------------------------------------------
# Create agent
# ---------------------------------------------------------------------------

@router.post("/", response_model=AgentResponse, status_code=status.HTTP_201_CREATED)
async def create_agent(
    data: AgentCreate,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """Create a new agent."""
    agent = Agent(
        name=data.name,
        role=data.role,
        description=data.description,
        avatar_color=data.avatar_color,
        department=data.department,
        expertise=data.expertise or [],
        personality=data.personality,
        llm_provider=data.llm_provider or "openai",
        llm_model=data.llm_model or "gpt-4o-mini",
        canvas_x=data.canvas_x or 0.0,
        canvas_y=data.canvas_y or 0.0,
        owner_id=user.id if user else None,
    )
    db.add(agent)

    # Audit log
    audit = AuditLog(
        user_id=user.id if user else None,
        agent_id=agent.id,
        action="create_agent",
        resource_type="agent",
        resource_id=agent.id,
        details={"name": agent.name, "role": agent.role},
    )
    db.add(audit)
    db.commit()
    db.refresh(agent)
    return agent


# ---------------------------------------------------------------------------
# Update agent
# ---------------------------------------------------------------------------

@router.put("/{agent_id}", response_model=AgentResponse)
async def update_agent(
    agent_id: str,
    data: AgentUpdate,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """Update an existing agent."""
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Agent not found")

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(agent, field, value)

    agent.updated_at = datetime.now(timezone.utc)

    # Audit log
    audit = AuditLog(
        user_id=user.id if user else None,
        agent_id=agent.id,
        action="update_agent",
        resource_type="agent",
        resource_id=agent.id,
        details={"updated_fields": list(update_data.keys())},
    )
    db.add(audit)
    db.commit()
    db.refresh(agent)
    return agent


# ---------------------------------------------------------------------------
# Delete agent
# ---------------------------------------------------------------------------

@router.delete("/{agent_id}", response_model=SuccessResponse)
async def delete_agent(
    agent_id: str,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """Delete an agent and all associated data."""
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Agent not found")

    agent_name = agent.name

    # Audit log before deletion
    audit = AuditLog(
        user_id=user.id if user else None,
        action="delete_agent",
        resource_type="agent",
        resource_id=agent_id,
        details={"name": agent_name},
    )
    db.add(audit)

    db.delete(agent)
    db.commit()

    return SuccessResponse(message=f"Agent '{agent_name}' deleted successfully")


# ---------------------------------------------------------------------------
# Get current user's agents
# ---------------------------------------------------------------------------

@router.get("/my/agents", response_model=list[AgentResponse])
async def get_my_agents(
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """Get all agents owned by the current user."""
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
        )
    agents = db.query(Agent).filter(Agent.owner_id == user.id).order_by(Agent.created_at.desc()).all()
    return agents


# ---------------------------------------------------------------------------
# Agent metrics
# ---------------------------------------------------------------------------

@router.get("/{agent_id}/metrics", response_model=AgentMetrics)
async def get_agent_metrics(
    agent_id: str,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """Get performance metrics for a specific agent."""
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Agent not found")

    # Count knowledge documents (unique filenames)
    doc_count = (
        db.query(KnowledgeDoc.filename)
        .filter(KnowledgeDoc.agent_id == agent_id)
        .distinct()
        .count()
    )

    return AgentMetrics(
        agent_id=agent.id,
        name=agent.name,
        queries_handled=agent.queries_handled,
        avg_response_time=agent.avg_response_time,
        accuracy_score=agent.accuracy_score,
        knowledge_doc_count=doc_count,
        status=agent.status,
    )


# ---------------------------------------------------------------------------
# Agent activity (recent audit log entries)
# ---------------------------------------------------------------------------

@router.get("/{agent_id}/activity", response_model=list[AgentActivity])
async def get_agent_activity(
    agent_id: str,
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """Get recent activity log for a specific agent."""
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Agent not found")

    logs = (
        db.query(AuditLog)
        .filter(AuditLog.agent_id == agent_id)
        .order_by(AuditLog.created_at.desc())
        .limit(limit)
        .all()
    )

    activities = []
    for log in logs:
        detail = ""
        if log.details:
            if isinstance(log.details, dict):
                detail = ", ".join(f"{k}: {v}" for k, v in log.details.items())
            else:
                detail = str(log.details)

        activities.append(
            AgentActivity(
                agent_id=agent.id,
                agent_name=agent.name,
                action=log.action,
                detail=detail,
                timestamp=log.created_at,
            )
        )

    return activities
