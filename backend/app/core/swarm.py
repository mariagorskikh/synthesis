"""
Synapse Enterprise Agent Mesh Platform - Swarm Query Orchestration
Fan-out queries to multiple agents, collect responses, synthesize a unified answer.
"""

import asyncio
import time
import logging
from typing import Optional

from sqlalchemy.orm import Session

from app.models.database import Agent, SwarmQuery
from app.core.agent_engine import process_query
from app.core.llm_provider import complete, get_mock_synthesis
from app.config import settings

logger = logging.getLogger(__name__)


async def query_swarm(
    query: str,
    db: Session,
    agent_ids: Optional[list[str]] = None,
    top_k: int = 3,
    user_id: Optional[str] = None,
) -> dict:
    """
    Execute a swarm query across multiple agents and synthesize results.

    Steps:
    1. Select target agents (all active if none specified).
    2. Fan out the query to each agent concurrently.
    3. Collect individual responses.
    4. Synthesize a unified response using an LLM.
    5. Log the swarm query.

    Args:
        query: The user's question.
        db: Database session.
        agent_ids: Specific agent IDs to query. None = all active agents.
        top_k: Number of knowledge chunks per agent.
        user_id: Optional user ID for logging.

    Returns:
        Dict with 'synthesized_response', 'individual_responses',
        'agents_consulted', 'total_time_ms'.
    """
    start_time = time.time()

    # Step 1: Select agents
    if agent_ids:
        agents = db.query(Agent).filter(Agent.id.in_(agent_ids), Agent.status == "active").all()
    else:
        agents = db.query(Agent).filter(Agent.status == "active").all()

    if not agents:
        return {
            "synthesized_response": "No active agents available to process this query.",
            "individual_responses": {},
            "agents_consulted": 0,
            "total_time_ms": 0.0,
        }

    logger.info(f"Swarm query dispatched to {len(agents)} agents: {[a.name for a in agents]}")

    # Step 2: Fan out queries concurrently
    tasks = []
    for agent in agents:
        tasks.append(_query_single_agent(agent, query, db, top_k, user_id))

    results = await asyncio.gather(*tasks, return_exceptions=True)

    # Step 3: Collect individual responses
    individual_responses = {}
    successful_responses = []

    for agent, result in zip(agents, results):
        if isinstance(result, Exception):
            logger.error(f"Agent '{agent.name}' failed: {result}")
            individual_responses[agent.id] = {
                "agent_name": agent.name,
                "role": agent.role,
                "response": f"Error: {str(result)}",
                "sources": [],
                "response_time_ms": 0.0,
                "status": "error",
            }
        else:
            individual_responses[agent.id] = {
                "agent_name": agent.name,
                "role": agent.role,
                "response": result["response"],
                "sources": result["sources"],
                "response_time_ms": result["response_time_ms"],
                "status": "success",
            }
            successful_responses.append({
                "agent_name": agent.name,
                "role": agent.role,
                "response": result["response"],
            })

    # Step 4: Synthesize unified response
    synthesized = await _synthesize_responses(query, successful_responses)

    total_time_ms = (time.time() - start_time) * 1000

    # Step 5: Log swarm query
    swarm_log = SwarmQuery(
        user_id=user_id,
        query_text=query,
        agent_ids=[a.id for a in agents],
        individual_responses={
            aid: {
                "agent_name": r["agent_name"],
                "status": r["status"],
                "response_preview": r["response"][:200],
            }
            for aid, r in individual_responses.items()
        },
        synthesized_response=synthesized,
        total_time_ms=round(total_time_ms, 2),
    )
    db.add(swarm_log)
    db.commit()

    logger.info(
        f"Swarm query completed in {total_time_ms:.1f}ms "
        f"({len(successful_responses)}/{len(agents)} agents responded successfully)"
    )

    return {
        "synthesized_response": synthesized,
        "individual_responses": individual_responses,
        "agents_consulted": len(agents),
        "total_time_ms": round(total_time_ms, 2),
    }


async def _query_single_agent(
    agent: Agent,
    query: str,
    db: Session,
    top_k: int,
    user_id: Optional[str],
) -> dict:
    """Query a single agent (used for concurrent fan-out)."""
    return await process_query(agent, query, db, top_k, user_id)


async def _synthesize_responses(query: str, responses: list[dict]) -> str:
    """
    Synthesize individual agent responses into a unified answer.

    Args:
        query: The original query.
        responses: List of dicts with 'agent_name', 'role', 'response'.

    Returns:
        Synthesized response string.
    """
    if not responses:
        return "No agents were able to provide a response to this query."

    if len(responses) == 1:
        return responses[0]["response"]

    # Build synthesis prompt
    response_summaries = []
    for r in responses:
        response_summaries.append(
            f"**{r['agent_name']}** ({r['role']}):\n{r['response']}"
        )

    all_responses = "\n\n---\n\n".join(response_summaries)

    messages = [
        {
            "role": "system",
            "content": (
                "You are the Synapse Swarm Synthesizer. Your job is to combine insights "
                "from multiple AI agents into a single, coherent, comprehensive response. "
                "Highlight areas of agreement, note any conflicting perspectives, and provide "
                "a clear, actionable summary. Attribute insights to specific agents when relevant."
            ),
        },
        {
            "role": "user",
            "content": (
                f"Original Question: {query}\n\n"
                f"Individual Agent Responses:\n\n{all_responses}\n\n"
                "Please synthesize these responses into a unified, comprehensive answer."
            ),
        },
    ]

    try:
        synthesized = await complete(messages=messages)
        return synthesized
    except Exception as e:
        logger.error(f"Synthesis LLM call failed: {e}")
        # Fallback: return a formatted concatenation
        return await get_mock_synthesis()
