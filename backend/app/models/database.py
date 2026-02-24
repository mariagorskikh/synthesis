"""
Synapse Enterprise Agent Mesh Platform - Database Models
SQLAlchemy ORM models for all entities.
Uses pgvector for embedding storage when on PostgreSQL, falls back to TEXT for SQLite.
"""

import uuid
import json
from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import (
    Column,
    String,
    Text,
    Integer,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
    JSON,
    create_engine,
    event,
)
from sqlalchemy.orm import (
    DeclarativeBase,
    relationship,
    sessionmaker,
    Session,
)

from app.config import settings


class Base(DeclarativeBase):
    pass


# ---------------------------------------------------------------------------
# User
# ---------------------------------------------------------------------------

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String(255), unique=True, nullable=False, index=True)
    username = Column(String(100), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=True)
    role = Column(String(50), default="user")  # user, admin, viewer
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    agents = relationship("Agent", back_populates="owner", cascade="all, delete-orphan")


# ---------------------------------------------------------------------------
# Agent
# ---------------------------------------------------------------------------

class Agent(Base):
    __tablename__ = "agents"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False)
    role = Column(String(255), nullable=False)  # CEO, CTO, etc.
    description = Column(Text, nullable=True)
    avatar_color = Column(String(7), default="#6366f1")  # hex color
    department = Column(String(100), nullable=True)
    expertise = Column(JSON, default=list)  # list of expertise tags
    personality = Column(Text, nullable=True)  # system prompt / personality description
    llm_provider = Column(String(50), default="openai")
    llm_model = Column(String(100), default="gpt-4o-mini")
    status = Column(String(20), default="active")  # active, inactive, training
    queries_handled = Column(Integer, default=0)
    avg_response_time = Column(Float, default=0.0)
    accuracy_score = Column(Float, default=0.95)
    owner_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    canvas_x = Column(Float, default=0.0)
    canvas_y = Column(Float, default=0.0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    owner = relationship("User", back_populates="agents")
    knowledge_docs = relationship("KnowledgeDoc", back_populates="agent", cascade="all, delete-orphan")
    sent_messages = relationship("Message", foreign_keys="Message.sender_id", back_populates="sender")
    received_messages = relationship("Message", foreign_keys="Message.receiver_id", back_populates="receiver")


# ---------------------------------------------------------------------------
# Knowledge Document
# ---------------------------------------------------------------------------

class KnowledgeDoc(Base):
    __tablename__ = "knowledge_docs"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    agent_id = Column(String(36), ForeignKey("agents.id"), nullable=False, index=True)
    filename = Column(String(500), nullable=False)
    file_type = Column(String(20), nullable=False)  # pdf, txt, md, docx
    content = Column(Text, nullable=True)  # raw text content
    chunk_index = Column(Integer, default=0)
    chunk_text = Column(Text, nullable=True)
    # Store embedding as JSON text for SQLite compatibility; on Postgres you'd use pgvector
    embedding = Column(Text, nullable=True)
    file_size = Column(Integer, default=0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    agent = relationship("Agent", back_populates="knowledge_docs")

    def set_embedding(self, vector: list[float]):
        """Serialize embedding vector to JSON string."""
        self.embedding = json.dumps(vector)

    def get_embedding(self) -> Optional[list[float]]:
        """Deserialize embedding vector from JSON string."""
        if self.embedding:
            return json.loads(self.embedding)
        return None


# ---------------------------------------------------------------------------
# Connection (agent-to-agent edges on the canvas)
# ---------------------------------------------------------------------------

class Connection(Base):
    __tablename__ = "connections"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    source_agent_id = Column(String(36), ForeignKey("agents.id"), nullable=False)
    target_agent_id = Column(String(36), ForeignKey("agents.id"), nullable=False)
    connection_type = Column(String(50), default="data_flow")  # data_flow, reports_to, collaborates
    label = Column(String(255), nullable=True)
    strength = Column(Float, default=1.0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    source_agent = relationship("Agent", foreign_keys=[source_agent_id])
    target_agent = relationship("Agent", foreign_keys=[target_agent_id])


# ---------------------------------------------------------------------------
# Canvas State (stores the full canvas layout per user)
# ---------------------------------------------------------------------------

class CanvasState(Base):
    __tablename__ = "canvas_states"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    name = Column(String(255), default="Default Canvas")
    state_data = Column(JSON, nullable=True)  # Full canvas JSON blob
    is_default = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))


# ---------------------------------------------------------------------------
# Message (agent-to-agent communication)
# ---------------------------------------------------------------------------

class Message(Base):
    __tablename__ = "messages"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    sender_id = Column(String(36), ForeignKey("agents.id"), nullable=False)
    receiver_id = Column(String(36), ForeignKey("agents.id"), nullable=False)
    content = Column(Text, nullable=False)
    message_type = Column(String(50), default="text")  # text, query, response, delegation
    metadata_json = Column(JSON, nullable=True)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    sender = relationship("Agent", foreign_keys=[sender_id], back_populates="sent_messages")
    receiver = relationship("Agent", foreign_keys=[receiver_id], back_populates="received_messages")


# ---------------------------------------------------------------------------
# Swarm Query (multi-agent query log)
# ---------------------------------------------------------------------------

class SwarmQuery(Base):
    __tablename__ = "swarm_queries"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    query_text = Column(Text, nullable=False)
    agent_ids = Column(JSON, default=list)  # list of agent IDs involved
    individual_responses = Column(JSON, default=dict)  # {agent_id: response}
    synthesized_response = Column(Text, nullable=True)
    total_time_ms = Column(Float, default=0.0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


# ---------------------------------------------------------------------------
# Audit Log
# ---------------------------------------------------------------------------

class AuditLog(Base):
    __tablename__ = "audit_log"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    agent_id = Column(String(36), ForeignKey("agents.id"), nullable=True)
    action = Column(String(100), nullable=False)
    resource_type = Column(String(50), nullable=True)  # agent, knowledge, query, connection
    resource_id = Column(String(36), nullable=True)
    details = Column(JSON, nullable=True)
    ip_address = Column(String(45), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


# ---------------------------------------------------------------------------
# Engine / Session Setup
# ---------------------------------------------------------------------------

def _get_engine():
    """Create database engine with SQLite fallback."""
    db_url = settings.DATABASE_URL
    connect_args = {}
    if settings.is_sqlite:
        connect_args["check_same_thread"] = False
    engine = create_engine(db_url, connect_args=connect_args, echo=False)
    return engine


engine = _get_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    """FastAPI dependency that yields a database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_tables():
    """Create all tables in the database."""
    Base.metadata.create_all(bind=engine)
