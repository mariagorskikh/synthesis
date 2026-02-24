"""
Synapse Enterprise Agent Mesh Platform - Pydantic Schemas
Request/response models for all API endpoints.
"""

from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, EmailStr, Field


# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------

class UserRegister(BaseModel):
    email: str = Field(..., min_length=5)
    username: str = Field(..., min_length=3, max_length=100)
    password: str = Field(..., min_length=6)
    full_name: Optional[str] = None


class UserLogin(BaseModel):
    email: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[str] = None


class UserResponse(BaseModel):
    id: str
    email: str
    username: str
    full_name: Optional[str] = None
    role: str
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Agent
# ---------------------------------------------------------------------------

class AgentCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    role: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    avatar_color: Optional[str] = "#6366f1"
    department: Optional[str] = None
    expertise: Optional[list[str]] = []
    personality: Optional[str] = None
    llm_provider: Optional[str] = "openai"
    llm_model: Optional[str] = "gpt-4o-mini"
    canvas_x: Optional[float] = 0.0
    canvas_y: Optional[float] = 0.0


class AgentUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    description: Optional[str] = None
    avatar_color: Optional[str] = None
    department: Optional[str] = None
    expertise: Optional[list[str]] = None
    personality: Optional[str] = None
    llm_provider: Optional[str] = None
    llm_model: Optional[str] = None
    status: Optional[str] = None
    canvas_x: Optional[float] = None
    canvas_y: Optional[float] = None


class AgentResponse(BaseModel):
    id: str
    name: str
    role: str
    description: Optional[str] = None
    avatar_color: str
    department: Optional[str] = None
    expertise: list[str] = []
    personality: Optional[str] = None
    llm_provider: str
    llm_model: str
    status: str
    queries_handled: int
    avg_response_time: float
    accuracy_score: float
    owner_id: Optional[str] = None
    canvas_x: float
    canvas_y: float
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class AgentMetrics(BaseModel):
    agent_id: str
    name: str
    queries_handled: int
    avg_response_time: float
    accuracy_score: float
    knowledge_doc_count: int
    status: str


class AgentActivity(BaseModel):
    agent_id: str
    agent_name: str
    action: str
    detail: str
    timestamp: datetime


# ---------------------------------------------------------------------------
# Knowledge
# ---------------------------------------------------------------------------

class KnowledgeDocResponse(BaseModel):
    id: str
    agent_id: str
    filename: str
    file_type: str
    chunk_index: int
    file_size: int
    created_at: datetime

    model_config = {"from_attributes": True}


class KnowledgeUploadResponse(BaseModel):
    message: str
    filename: str
    chunks_created: int
    agent_id: str


# ---------------------------------------------------------------------------
# Query
# ---------------------------------------------------------------------------

class AgentQueryRequest(BaseModel):
    query: str = Field(..., min_length=1)
    agent_id: str
    top_k: Optional[int] = 5


class AgentQueryResponse(BaseModel):
    agent_id: str
    agent_name: str
    query: str
    response: str
    sources: list[dict[str, Any]] = []
    response_time_ms: float


class SwarmQueryRequest(BaseModel):
    query: str = Field(..., min_length=1)
    agent_ids: Optional[list[str]] = None  # None = all active agents
    top_k: Optional[int] = 3


class SwarmQueryResponse(BaseModel):
    query: str
    synthesized_response: str
    individual_responses: dict[str, Any]
    agents_consulted: int
    total_time_ms: float


# ---------------------------------------------------------------------------
# Canvas
# ---------------------------------------------------------------------------

class CanvasStateResponse(BaseModel):
    id: str
    name: str
    state_data: Optional[dict[str, Any]] = None
    is_default: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class CanvasStateSave(BaseModel):
    name: Optional[str] = "Default Canvas"
    state_data: dict[str, Any]


class ConnectionCreate(BaseModel):
    source_agent_id: str
    target_agent_id: str
    connection_type: Optional[str] = "data_flow"
    label: Optional[str] = None
    strength: Optional[float] = 1.0


class ConnectionResponse(BaseModel):
    id: str
    source_agent_id: str
    target_agent_id: str
    connection_type: str
    label: Optional[str] = None
    strength: float
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Messages
# ---------------------------------------------------------------------------

class MessageCreate(BaseModel):
    sender_id: str
    receiver_id: str
    content: str
    message_type: Optional[str] = "text"


class MessageResponse(BaseModel):
    id: str
    sender_id: str
    receiver_id: str
    content: str
    message_type: str
    is_read: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Generic
# ---------------------------------------------------------------------------

class SuccessResponse(BaseModel):
    message: str
    detail: Optional[str] = None
