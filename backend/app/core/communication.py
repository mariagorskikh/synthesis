"""
Synapse Enterprise Agent Mesh Platform - Agent Communication
Agent-to-agent messaging with database persistence and event publishing.
"""

import logging
from datetime import datetime, timezone
from typing import Optional

from sqlalchemy.orm import Session

from app.models.database import Message, Agent, AuditLog

logger = logging.getLogger(__name__)

# In-memory event bus for SocketIO integration (set from main.py)
_event_emitter = None


def set_event_emitter(emitter):
    """Set the SocketIO event emitter for real-time message broadcasting."""
    global _event_emitter
    _event_emitter = emitter


async def send_message(
    sender_id: str,
    receiver_id: str,
    content: str,
    db: Session,
    message_type: str = "text",
    metadata: Optional[dict] = None,
) -> Message:
    """
    Send a message from one agent to another.

    Args:
        sender_id: ID of the sending agent.
        receiver_id: ID of the receiving agent.
        content: Message content.
        db: Database session.
        message_type: Type of message (text, query, response, delegation).
        metadata: Optional metadata dict.

    Returns:
        The created Message object.
    """
    # Validate agents exist
    sender = db.query(Agent).filter(Agent.id == sender_id).first()
    receiver = db.query(Agent).filter(Agent.id == receiver_id).first()

    if not sender:
        raise ValueError(f"Sender agent {sender_id} not found")
    if not receiver:
        raise ValueError(f"Receiver agent {receiver_id} not found")

    # Create message
    message = Message(
        sender_id=sender_id,
        receiver_id=receiver_id,
        content=content,
        message_type=message_type,
        metadata_json=metadata,
    )
    db.add(message)

    # Audit log
    audit = AuditLog(
        agent_id=sender_id,
        action="send_message",
        resource_type="message",
        resource_id=message.id,
        details={
            "receiver_id": receiver_id,
            "message_type": message_type,
            "content_length": len(content),
        },
    )
    db.add(audit)
    db.commit()
    db.refresh(message)

    logger.info(
        f"Message sent: {sender.name} -> {receiver.name} "
        f"(type={message_type}, len={len(content)})"
    )

    # Publish real-time event if SocketIO is available
    if _event_emitter:
        try:
            await _event_emitter.emit("agent_message", {
                "id": message.id,
                "sender_id": sender_id,
                "sender_name": sender.name,
                "receiver_id": receiver_id,
                "receiver_name": receiver.name,
                "content": content[:200],
                "message_type": message_type,
                "timestamp": message.created_at.isoformat(),
            })
        except Exception as e:
            logger.warning(f"Failed to emit SocketIO event: {e}")

    return message


def get_message_history(
    agent_id: str,
    db: Session,
    other_agent_id: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
) -> list[Message]:
    """
    Get message history for an agent.

    Args:
        agent_id: The agent whose messages to retrieve.
        db: Database session.
        other_agent_id: If provided, filter to conversation with this agent.
        limit: Maximum number of messages.
        offset: Pagination offset.

    Returns:
        List of Message objects ordered by creation time descending.
    """
    query = db.query(Message).filter(
        (Message.sender_id == agent_id) | (Message.receiver_id == agent_id)
    )

    if other_agent_id:
        query = query.filter(
            ((Message.sender_id == agent_id) & (Message.receiver_id == other_agent_id))
            | ((Message.sender_id == other_agent_id) & (Message.receiver_id == agent_id))
        )

    messages = (
        query.order_by(Message.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return messages


def mark_messages_read(agent_id: str, sender_id: str, db: Session) -> int:
    """
    Mark all messages from a sender to this agent as read.

    Returns:
        Number of messages marked as read.
    """
    count = (
        db.query(Message)
        .filter(
            Message.receiver_id == agent_id,
            Message.sender_id == sender_id,
            Message.is_read == False,
        )
        .update({"is_read": True})
    )
    db.commit()
    return count
