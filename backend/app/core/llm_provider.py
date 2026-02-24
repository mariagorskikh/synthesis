"""
Synapse Enterprise Agent Mesh Platform - LLM Provider Abstraction
LiteLLM-based abstraction with graceful fallback to mock responses.
"""

import random
import logging
from typing import Optional

from app.config import settings

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Mock response generation for demo mode
# ---------------------------------------------------------------------------

MOCK_RESPONSES = [
    "Based on my analysis of the available data, I can provide the following insights: "
    "The key trends indicate a positive trajectory in the areas you've asked about. "
    "I recommend focusing on the strategic priorities outlined in our recent planning documents, "
    "while maintaining flexibility to adapt to emerging market conditions.",

    "After reviewing the relevant documentation and knowledge base, here's my assessment: "
    "The current approach aligns well with our organizational objectives. However, I'd suggest "
    "we consider additional data points from Q3 reports and cross-reference with the competitive "
    "analysis to strengthen our position.",

    "Great question. Drawing from the information in my knowledge base, I can share that "
    "the most effective strategy involves a multi-pronged approach: first, ensuring alignment "
    "across all stakeholder groups; second, leveraging our existing technical infrastructure; "
    "and third, establishing clear metrics for success measurement.",

    "From my perspective and the data available to me, this is a nuanced topic that requires "
    "careful consideration. The evidence suggests that a balanced approach, combining both "
    "quantitative metrics and qualitative assessments, would yield the best outcomes for "
    "our team and organization.",

    "I've analyzed this query against my knowledge base and can offer the following synthesis: "
    "The intersection of these factors creates both opportunities and challenges. My recommendation "
    "is to prioritize the highest-impact initiatives while building a foundation for longer-term "
    "strategic investments.",
]

MOCK_SYNTHESIS = (
    "Synthesizing insights from all consulted agents, here is a unified perspective:\n\n"
    "The collective analysis reveals several key themes. First, there is strong alignment across "
    "departments on the strategic direction. Second, each specialist brings unique domain expertise "
    "that enriches our understanding. Third, the data consistently supports a proactive approach.\n\n"
    "**Key Recommendations:**\n"
    "1. Align cross-functional teams around shared OKRs\n"
    "2. Leverage each agent's domain expertise for deeper analysis\n"
    "3. Establish regular sync points to maintain strategic coherence\n"
    "4. Monitor leading indicators identified by the data science team\n\n"
    "This synthesized view represents the combined intelligence of the agent mesh, "
    "providing a more comprehensive perspective than any single agent could offer alone."
)


def _get_mock_response(messages: list[dict], context: str = "") -> str:
    """Generate a contextual mock response when no API keys are available."""
    user_msg = ""
    for m in reversed(messages):
        if m.get("role") == "user":
            user_msg = m.get("content", "")
            break

    base = random.choice(MOCK_RESPONSES)

    if context:
        base = (
            f"Based on the relevant documents in my knowledge base, here's what I found:\n\n"
            f"Context from documents:\n{context[:500]}...\n\n"
            f"My analysis: {base}"
        )

    return base


def _get_mock_embedding(text: str) -> list[float]:
    """Generate a deterministic-ish mock embedding vector."""
    random.seed(hash(text) % (2**32))
    vector = [random.gauss(0, 0.1) for _ in range(settings.EMBEDDING_DIMENSIONS)]
    # Normalize
    magnitude = sum(v * v for v in vector) ** 0.5
    if magnitude > 0:
        vector = [v / magnitude for v in vector]
    random.seed()  # Reset seed
    return vector


# ---------------------------------------------------------------------------
# LLM Completion
# ---------------------------------------------------------------------------

async def complete(
    messages: list[dict],
    provider: Optional[str] = None,
    model: Optional[str] = None,
    temperature: float = 0.7,
    max_tokens: int = 1024,
    context: str = "",
) -> str:
    """
    Call an LLM for completion using LiteLLM.
    Falls back to mock responses when API keys aren't configured.

    Args:
        messages: List of message dicts with 'role' and 'content'.
        provider: LLM provider (openai, anthropic, google). Defaults to config.
        model: Model name. Defaults to config.
        temperature: Sampling temperature.
        max_tokens: Maximum tokens in response.
        context: Optional RAG context for mock mode.

    Returns:
        The assistant's response text.
    """
    provider = provider or settings.DEFAULT_LLM_PROVIDER
    model = model or settings.DEFAULT_LLM_MODEL

    # Check if we have a valid API key for the requested provider
    can_call = False
    if provider == "openai" and settings.has_openai_key:
        can_call = True
    elif provider == "anthropic" and settings.has_anthropic_key:
        can_call = True
    elif provider == "google" and settings.has_google_key:
        can_call = True

    if not can_call:
        logger.info(f"No API key for provider '{provider}' - using mock response")
        return _get_mock_response(messages, context)

    try:
        import litellm

        # LiteLLM model string format
        if provider == "openai":
            litellm_model = model
        elif provider == "anthropic":
            litellm_model = f"anthropic/{model}"
        elif provider == "google":
            litellm_model = f"gemini/{model}"
        else:
            litellm_model = f"{provider}/{model}"

        response = await litellm.acompletion(
            model=litellm_model,
            messages=messages,
            temperature=temperature,
            max_tokens=max_tokens,
        )
        return response.choices[0].message.content

    except Exception as e:
        logger.warning(f"LLM call failed ({provider}/{model}): {e}. Falling back to mock.")
        return _get_mock_response(messages, context)


# ---------------------------------------------------------------------------
# Embedding
# ---------------------------------------------------------------------------

async def embed(text: str) -> list[float]:
    """
    Generate an embedding vector for the given text.
    Falls back to mock embeddings when API keys aren't configured.

    Args:
        text: The text to embed.

    Returns:
        A list of floats representing the embedding vector.
    """
    if not settings.has_openai_key:
        logger.info("No OpenAI API key - using mock embedding")
        return _get_mock_embedding(text)

    try:
        import litellm

        response = await litellm.aembedding(
            model=settings.DEFAULT_EMBEDDING_MODEL,
            input=[text],
        )
        return response.data[0]["embedding"]

    except Exception as e:
        logger.warning(f"Embedding call failed: {e}. Falling back to mock.")
        return _get_mock_embedding(text)


async def get_mock_synthesis() -> str:
    """Return a mock synthesis response for swarm queries."""
    return MOCK_SYNTHESIS
