"""
Synapse Enterprise Agent Mesh Platform - Agent Engine
Processes queries for individual agents using RAG retrieval + LLM generation.
"""

import time
import logging

from sqlalchemy.orm import Session

from app.models.database import Agent, AuditLog
from app.core.rag_pipeline import build_context
from app.core.llm_provider import complete

logger = logging.getLogger(__name__)


async def process_query(
    agent: Agent,
    query: str,
    db: Session,
    top_k: int = 5,
    user_id: str | None = None,
) -> dict:
    """
    Process a query against a single agent's knowledge base.

    Steps:
    1. Retrieve relevant context from the agent's knowledge via RAG.
    2. Build a prompt with the agent's personality and context.
    3. Call the LLM for generation.
    4. Update agent metrics.
    5. Log the query in the audit log.

    Args:
        agent: The Agent ORM object.
        query: The user's question.
        db: Database session.
        top_k: Number of context chunks to retrieve.
        user_id: Optional user ID for audit logging.

    Returns:
        Dict with 'response', 'sources', 'response_time_ms'.
    """
    start_time = time.time()

    # Step 1: RAG retrieval
    context, sources = await build_context(query, agent.id, db, top_k)

    # Step 2: Build prompt
    system_prompt = _build_system_prompt(agent, context)
    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": query},
    ]

    # Step 3: LLM generation
    response_text = await complete(
        messages=messages,
        provider=agent.llm_provider,
        model=agent.llm_model,
        context=context,
    )

    # Step 4: Update agent metrics
    elapsed_ms = (time.time() - start_time) * 1000
    _update_agent_metrics(agent, elapsed_ms, db)

    # Step 5: Audit log
    audit_entry = AuditLog(
        user_id=user_id,
        agent_id=agent.id,
        action="query",
        resource_type="agent",
        resource_id=agent.id,
        details={
            "query": query[:500],
            "sources_count": len(sources),
            "response_time_ms": round(elapsed_ms, 2),
        },
    )
    db.add(audit_entry)
    db.commit()

    logger.info(
        f"Agent '{agent.name}' processed query in {elapsed_ms:.1f}ms "
        f"({len(sources)} sources retrieved)"
    )

    return {
        "response": response_text,
        "sources": sources,
        "response_time_ms": round(elapsed_ms, 2),
    }


def _build_system_prompt(agent: Agent, context: str) -> str:
    """Build the system prompt incorporating agent personality and RAG context."""
    parts = []

    # Agent identity
    parts.append(f"You are {agent.name}, a {agent.role}.")

    if agent.description:
        parts.append(f"About you: {agent.description}")

    if agent.department:
        parts.append(f"Department: {agent.department}")

    if agent.expertise:
        expertise_str = ", ".join(agent.expertise) if isinstance(agent.expertise, list) else str(agent.expertise)
        parts.append(f"Areas of expertise: {expertise_str}")

    if agent.personality:
        parts.append(f"Communication style: {agent.personality}")

    parts.append(
        "You are part of the Synapse Enterprise Agent Mesh, an AI-powered organizational intelligence platform. "
        "Answer questions based on your knowledge base and expertise. "
        "Be concise, professional, and helpful. Cite sources when available."
    )

    # RAG context
    if context:
        parts.append(
            "\n--- RELEVANT DOCUMENTS FROM YOUR KNOWLEDGE BASE ---\n"
            f"{context}\n"
            "--- END OF DOCUMENTS ---\n"
            "Use the above documents to inform your response. Reference specific sources when applicable."
        )
    else:
        parts.append(
            "Note: No specific documents were found in your knowledge base for this query. "
            "Answer based on your general expertise and role description."
        )

    return "\n\n".join(parts)


def _update_agent_metrics(agent: Agent, elapsed_ms: float, db: Session) -> None:
    """Update an agent's performance metrics after handling a query."""
    prev_total = agent.queries_handled * agent.avg_response_time
    agent.queries_handled += 1
    agent.avg_response_time = round(
        (prev_total + elapsed_ms) / agent.queries_handled, 2
    )
    db.add(agent)
    # Commit happens in the caller
