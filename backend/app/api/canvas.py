"""
Synapse Enterprise Agent Mesh Platform - Canvas API
Canvas state management and agent connection CRUD.
"""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.models.database import Agent, Connection, CanvasState, AuditLog, get_db, User
from app.models.schemas import (
    CanvasStateResponse,
    CanvasStateSave,
    ConnectionCreate,
    ConnectionResponse,
    SuccessResponse,
)
from app.api.auth import get_current_user

router = APIRouter(prefix="/api/canvas", tags=["canvas"])


# ---------------------------------------------------------------------------
# Canvas State
# ---------------------------------------------------------------------------

@router.get("/state", response_model=CanvasStateResponse)
async def get_canvas_state(
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """
    Get the current canvas state. Returns the user's canvas or the default one.
    If no canvas state exists, creates a default one from current agent positions.
    """
    query = db.query(CanvasState)
    if user:
        state = query.filter(CanvasState.user_id == user.id).first()
    else:
        state = query.filter(CanvasState.is_default == True).first()

    if not state:
        # Build default state from current agents
        agents = db.query(Agent).all()
        connections = db.query(Connection).filter(Connection.is_active == True).all()

        state_data = {
            "nodes": [
                {
                    "id": a.id,
                    "name": a.name,
                    "role": a.role,
                    "x": a.canvas_x,
                    "y": a.canvas_y,
                    "color": a.avatar_color,
                    "status": a.status,
                }
                for a in agents
            ],
            "edges": [
                {
                    "id": c.id,
                    "source": c.source_agent_id,
                    "target": c.target_agent_id,
                    "type": c.connection_type,
                    "label": c.label,
                    "strength": c.strength,
                }
                for c in connections
            ],
            "viewport": {"x": 0, "y": 0, "zoom": 1.0},
        }

        state = CanvasState(
            user_id=user.id if user else None,
            name="Default Canvas",
            state_data=state_data,
            is_default=user is None,
        )
        db.add(state)
        db.commit()
        db.refresh(state)

    return state


@router.put("/state", response_model=CanvasStateResponse)
async def save_canvas_state(
    data: CanvasStateSave,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """Save the current canvas state (node positions, edges, viewport)."""
    query = db.query(CanvasState)
    if user:
        state = query.filter(CanvasState.user_id == user.id).first()
    else:
        state = query.filter(CanvasState.is_default == True).first()

    if state:
        state.state_data = data.state_data
        state.name = data.name or state.name
        state.updated_at = datetime.now(timezone.utc)
    else:
        state = CanvasState(
            user_id=user.id if user else None,
            name=data.name or "Default Canvas",
            state_data=data.state_data,
            is_default=user is None,
        )
        db.add(state)

    # Also update agent positions if nodes are provided
    nodes = data.state_data.get("nodes", [])
    for node in nodes:
        agent_id = node.get("id")
        if agent_id:
            agent = db.query(Agent).filter(Agent.id == agent_id).first()
            if agent:
                agent.canvas_x = node.get("x", agent.canvas_x)
                agent.canvas_y = node.get("y", agent.canvas_y)

    db.commit()
    db.refresh(state)
    return state


# ---------------------------------------------------------------------------
# Connections
# ---------------------------------------------------------------------------

@router.get("/connections", response_model=list[ConnectionResponse])
async def list_connections(
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """List all active agent-to-agent connections."""
    connections = (
        db.query(Connection)
        .filter(Connection.is_active == True)
        .order_by(Connection.created_at.desc())
        .all()
    )
    return connections


@router.post("/connections", response_model=ConnectionResponse, status_code=status.HTTP_201_CREATED)
async def create_connection(
    data: ConnectionCreate,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """Create a new connection between two agents."""
    # Validate both agents exist
    source = db.query(Agent).filter(Agent.id == data.source_agent_id).first()
    target = db.query(Agent).filter(Agent.id == data.target_agent_id).first()

    if not source:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Source agent not found")
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Target agent not found")

    if data.source_agent_id == data.target_agent_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot connect an agent to itself",
        )

    # Check for duplicate connection
    existing = (
        db.query(Connection)
        .filter(
            Connection.source_agent_id == data.source_agent_id,
            Connection.target_agent_id == data.target_agent_id,
            Connection.is_active == True,
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Connection already exists between these agents",
        )

    connection = Connection(
        source_agent_id=data.source_agent_id,
        target_agent_id=data.target_agent_id,
        connection_type=data.connection_type or "data_flow",
        label=data.label,
        strength=data.strength or 1.0,
    )
    db.add(connection)

    # Audit log
    audit = AuditLog(
        user_id=user.id if user else None,
        action="create_connection",
        resource_type="connection",
        resource_id=connection.id,
        details={
            "source": source.name,
            "target": target.name,
            "type": connection.connection_type,
        },
    )
    db.add(audit)
    db.commit()
    db.refresh(connection)

    return connection


@router.delete("/connections/{connection_id}", response_model=SuccessResponse)
async def delete_connection(
    connection_id: str,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """Delete (deactivate) a connection between agents."""
    connection = db.query(Connection).filter(Connection.id == connection_id).first()
    if not connection:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Connection not found")

    connection.is_active = False

    # Audit log
    audit = AuditLog(
        user_id=user.id if user else None,
        action="delete_connection",
        resource_type="connection",
        resource_id=connection_id,
    )
    db.add(audit)
    db.commit()

    return SuccessResponse(message="Connection deleted successfully")
