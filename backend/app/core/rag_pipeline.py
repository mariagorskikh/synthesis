"""
Synapse Enterprise Agent Mesh Platform - RAG Pipeline
Document chunking, embedding, and similarity search.
"""

import json
import logging
from typing import Optional

from sqlalchemy.orm import Session
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.config import settings
from app.models.database import KnowledgeDoc
from app.core.llm_provider import embed

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Document Chunking
# ---------------------------------------------------------------------------

def chunk_document(text: str, chunk_size: Optional[int] = None, chunk_overlap: Optional[int] = None) -> list[str]:
    """
    Split a document into overlapping chunks using LangChain's text splitter.

    Args:
        text: The full document text.
        chunk_size: Size of each chunk in characters.
        chunk_overlap: Overlap between consecutive chunks.

    Returns:
        List of text chunks.
    """
    chunk_size = chunk_size or settings.CHUNK_SIZE
    chunk_overlap = chunk_overlap or settings.CHUNK_OVERLAP

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        length_function=len,
        separators=["\n\n", "\n", ". ", " ", ""],
    )

    chunks = splitter.split_text(text)
    logger.info(f"Document split into {len(chunks)} chunks (size={chunk_size}, overlap={chunk_overlap})")
    return chunks


# ---------------------------------------------------------------------------
# Embed Chunks
# ---------------------------------------------------------------------------

async def embed_chunks(chunks: list[str]) -> list[list[float]]:
    """
    Generate embedding vectors for a list of text chunks.

    Args:
        chunks: List of text strings to embed.

    Returns:
        List of embedding vectors (one per chunk).
    """
    embeddings = []
    for chunk in chunks:
        vector = await embed(chunk)
        embeddings.append(vector)
    logger.info(f"Generated embeddings for {len(chunks)} chunks")
    return embeddings


# ---------------------------------------------------------------------------
# Similarity Search
# ---------------------------------------------------------------------------

def _cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
    """Compute cosine similarity between two vectors."""
    dot_product = sum(a * b for a, b in zip(vec_a, vec_b))
    magnitude_a = sum(a * a for a in vec_a) ** 0.5
    magnitude_b = sum(b * b for b in vec_b) ** 0.5
    if magnitude_a == 0 or magnitude_b == 0:
        return 0.0
    return dot_product / (magnitude_a * magnitude_b)


async def search_similar(
    query: str,
    agent_id: str,
    db: Session,
    top_k: int = 5,
) -> list[dict]:
    """
    Search for the most similar document chunks in an agent's knowledge base.

    Args:
        query: The search query text.
        agent_id: The agent whose knowledge base to search.
        db: Database session.
        top_k: Number of top results to return.

    Returns:
        List of dicts with 'chunk_text', 'filename', 'similarity', 'chunk_index'.
    """
    # Generate query embedding
    query_embedding = await embed(query)

    # Fetch all chunks for this agent that have embeddings
    docs = (
        db.query(KnowledgeDoc)
        .filter(
            KnowledgeDoc.agent_id == agent_id,
            KnowledgeDoc.embedding.isnot(None),
            KnowledgeDoc.chunk_text.isnot(None),
        )
        .all()
    )

    if not docs:
        logger.info(f"No knowledge documents found for agent {agent_id}")
        return []

    # Compute similarity for each chunk
    scored = []
    for doc in docs:
        doc_embedding = doc.get_embedding()
        if doc_embedding is None:
            continue
        similarity = _cosine_similarity(query_embedding, doc_embedding)
        scored.append({
            "chunk_text": doc.chunk_text,
            "filename": doc.filename,
            "similarity": similarity,
            "chunk_index": doc.chunk_index,
            "doc_id": doc.id,
        })

    # Sort by similarity descending and return top_k
    scored.sort(key=lambda x: x["similarity"], reverse=True)
    results = scored[:top_k]

    logger.info(
        f"Search for agent {agent_id}: found {len(docs)} chunks, "
        f"returning top {len(results)} (best sim: {results[0]['similarity']:.4f})" if results else
        f"Search for agent {agent_id}: no results"
    )

    return results


async def build_context(
    query: str,
    agent_id: str,
    db: Session,
    top_k: int = 5,
) -> tuple[str, list[dict]]:
    """
    Build a RAG context string from the most relevant document chunks.

    Args:
        query: The user's query.
        agent_id: The agent to search.
        db: Database session.
        top_k: Number of chunks to include.

    Returns:
        Tuple of (context_string, sources_list).
    """
    results = await search_similar(query, agent_id, db, top_k)

    if not results:
        return "", []

    context_parts = []
    sources = []
    for i, r in enumerate(results):
        context_parts.append(f"[Source {i + 1}: {r['filename']}]\n{r['chunk_text']}")
        sources.append({
            "filename": r["filename"],
            "chunk_index": r["chunk_index"],
            "similarity": round(r["similarity"], 4),
        })

    context = "\n\n---\n\n".join(context_parts)
    return context, sources
