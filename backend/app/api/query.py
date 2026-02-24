"""
Synapse Enterprise Agent Mesh Platform - Query API
Single agent queries and swarm (multi-agent) queries.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.models.database import Agent, get_db, User
from app.models.schemas import (
    AgentQueryRequest,
    AgentQueryResponse,
    SwarmQueryRequest,
    SwarmQueryResponse,
)
from app.core.agent_engine import process_query
from app.core.swarm import query_swarm
from app.api.auth import get_current_user

router = APIRouter(prefix="/api/query", tags=["query"])


# ---------------------------------------------------------------------------
# Single Agent Query
# ---------------------------------------------------------------------------

@router.post("/agent", response_model=AgentQueryResponse)
async def query_agent(
    data: AgentQueryRequest,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """
    Query a single agent using RAG against that agent's knowledge base.
    The agent retrieves relevant context and generates a response using its configured LLM.
    """
    agent = db.query(Agent).filter(Agent.id == data.agent_id).first()
    if not agent:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Agent '{data.agent_id}' not found",
        )

    if agent.status != "active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Agent '{agent.name}' is not active (status: {agent.status})",
        )

    result = await process_query(
        agent=agent,
        query=data.query,
        db=db,
        top_k=data.top_k or 5,
        user_id=user.id if user else None,
    )

    return AgentQueryResponse(
        agent_id=agent.id,
        agent_name=agent.name,
        query=data.query,
        response=result["response"],
        sources=result["sources"],
        response_time_ms=result["response_time_ms"],
    )


# ---------------------------------------------------------------------------
# Swarm Query (Multi-Agent)
# ---------------------------------------------------------------------------

@router.post("/swarm", response_model=SwarmQueryResponse)
async def query_swarm_endpoint(
    data: SwarmQueryRequest,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """
    Query multiple agents simultaneously and synthesize their responses.
    If no agent_ids are specified, all active agents are consulted.
    """
    # Validate specified agent IDs exist
    if data.agent_ids:
        existing = db.query(Agent.id).filter(Agent.id.in_(data.agent_ids)).all()
        existing_ids = {a.id for a in existing}
        missing = set(data.agent_ids) - existing_ids
        if missing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Agents not found: {', '.join(missing)}",
            )

    result = await query_swarm(
        query=data.query,
        db=db,
        agent_ids=data.agent_ids,
        top_k=data.top_k or 3,
        user_id=user.id if user else None,
    )

    return SwarmQueryResponse(
        query=data.query,
        synthesized_response=result["synthesized_response"],
        individual_responses=result["individual_responses"],
        agents_consulted=result["agents_consulted"],
        total_time_ms=result["total_time_ms"],
    )
