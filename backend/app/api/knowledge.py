"""
Synapse Enterprise Agent Mesh Platform - Knowledge API
Upload, list, and delete knowledge documents for agents.
"""

import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status, Query
from sqlalchemy.orm import Session

from app.models.database import Agent, KnowledgeDoc, AuditLog, get_db, User
from app.models.schemas import KnowledgeDocResponse, KnowledgeUploadResponse, SuccessResponse
from app.core.rag_pipeline import chunk_document, embed_chunks
from app.api.auth import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/knowledge", tags=["knowledge"])

ALLOWED_EXTENSIONS = {"pdf", "txt", "md", "docx"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _get_file_extension(filename: str) -> str:
    """Extract and validate file extension."""
    if "." not in filename:
        return ""
    return filename.rsplit(".", 1)[1].lower()


async def _extract_text(file: UploadFile) -> str:
    """
    Extract text content from an uploaded file.
    Supports PDF, TXT, MD, and DOCX (with graceful fallback).
    """
    content = await file.read()
    ext = _get_file_extension(file.filename or "")

    if ext in ("txt", "md"):
        return content.decode("utf-8", errors="replace")

    if ext == "pdf":
        try:
            import io
            # Try PyPDF2 / pypdf
            try:
                from pypdf import PdfReader
            except ImportError:
                from PyPDF2 import PdfReader
            reader = PdfReader(io.BytesIO(content))
            text_parts = []
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text_parts.append(page_text)
            if text_parts:
                return "\n\n".join(text_parts)
        except Exception as e:
            logger.warning(f"PDF extraction failed: {e}")
        # Fallback: decode as text
        return content.decode("utf-8", errors="replace")

    if ext == "docx":
        try:
            import io
            from docx import Document
            doc = Document(io.BytesIO(content))
            return "\n\n".join(p.text for p in doc.paragraphs if p.text.strip())
        except ImportError:
            logger.warning("python-docx not installed - falling back to raw text")
        except Exception as e:
            logger.warning(f"DOCX extraction failed: {e}")
        return content.decode("utf-8", errors="replace")

    return content.decode("utf-8", errors="replace")


# ---------------------------------------------------------------------------
# Upload knowledge
# ---------------------------------------------------------------------------

@router.post("/upload", response_model=KnowledgeUploadResponse)
async def upload_knowledge(
    agent_id: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """
    Upload a document to an agent's knowledge base.
    Accepts PDF, TXT, MD, and DOCX files.
    The document is chunked and each chunk is embedded for RAG retrieval.
    """
    # Validate agent exists
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Agent not found")

    # Validate file type
    filename = file.filename or "unnamed"
    ext = _get_file_extension(filename)
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type '.{ext}' not supported. Allowed: {', '.join(ALLOWED_EXTENSIONS)}",
        )

    # Extract text content
    text = await _extract_text(file)
    if not text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not extract any text from the uploaded file",
        )

    file_size = len(text.encode("utf-8"))

    # Chunk the document
    chunks = chunk_document(text)

    # Generate embeddings for each chunk
    embeddings = await embed_chunks(chunks)

    # Store chunks in the database
    docs_created = []
    for i, (chunk_text, embedding) in enumerate(zip(chunks, embeddings)):
        doc = KnowledgeDoc(
            agent_id=agent_id,
            filename=filename,
            file_type=ext,
            content=text if i == 0 else None,  # Store full content only on first chunk
            chunk_index=i,
            chunk_text=chunk_text,
            file_size=file_size,
        )
        doc.set_embedding(embedding)
        db.add(doc)
        docs_created.append(doc)

    # Audit log
    audit = AuditLog(
        user_id=user.id if user else None,
        agent_id=agent_id,
        action="upload_knowledge",
        resource_type="knowledge",
        details={
            "filename": filename,
            "file_type": ext,
            "chunks_created": len(chunks),
            "file_size": file_size,
        },
    )
    db.add(audit)
    db.commit()

    logger.info(
        f"Knowledge uploaded: '{filename}' -> agent '{agent.name}' "
        f"({len(chunks)} chunks, {file_size} bytes)"
    )

    return KnowledgeUploadResponse(
        message="Document uploaded and processed successfully",
        filename=filename,
        chunks_created=len(chunks),
        agent_id=agent_id,
    )


# ---------------------------------------------------------------------------
# List knowledge for an agent
# ---------------------------------------------------------------------------

@router.get("/agent/{agent_id}", response_model=list[KnowledgeDocResponse])
async def list_knowledge(
    agent_id: str,
    unique_files: bool = Query(True, description="Return only unique filenames (first chunk per file)"),
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """List knowledge documents for a specific agent."""
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Agent not found")

    query = db.query(KnowledgeDoc).filter(KnowledgeDoc.agent_id == agent_id)

    if unique_files:
        # Return only the first chunk (chunk_index=0) per file
        query = query.filter(KnowledgeDoc.chunk_index == 0)

    docs = query.order_by(KnowledgeDoc.created_at.desc()).all()
    return docs


# ---------------------------------------------------------------------------
# Delete knowledge
# ---------------------------------------------------------------------------

@router.delete("/{doc_id}", response_model=SuccessResponse)
async def delete_knowledge_by_id(
    doc_id: str,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """Delete a specific knowledge document chunk by ID."""
    doc = db.query(KnowledgeDoc).filter(KnowledgeDoc.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Knowledge document not found")

    filename = doc.filename
    agent_id = doc.agent_id

    db.delete(doc)

    audit = AuditLog(
        user_id=user.id if user else None,
        agent_id=agent_id,
        action="delete_knowledge",
        resource_type="knowledge",
        resource_id=doc_id,
        details={"filename": filename},
    )
    db.add(audit)
    db.commit()

    return SuccessResponse(message=f"Knowledge document '{filename}' (chunk) deleted")


@router.delete("/agent/{agent_id}/file/{filename}", response_model=SuccessResponse)
async def delete_knowledge_file(
    agent_id: str,
    filename: str,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    """Delete all chunks of a specific file from an agent's knowledge base."""
    docs = (
        db.query(KnowledgeDoc)
        .filter(KnowledgeDoc.agent_id == agent_id, KnowledgeDoc.filename == filename)
        .all()
    )

    if not docs:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No knowledge found for file '{filename}' on this agent",
        )

    count = len(docs)
    for doc in docs:
        db.delete(doc)

    audit = AuditLog(
        user_id=user.id if user else None,
        agent_id=agent_id,
        action="delete_knowledge_file",
        resource_type="knowledge",
        details={"filename": filename, "chunks_deleted": count},
    )
    db.add(audit)
    db.commit()

    return SuccessResponse(
        message=f"Deleted {count} chunks for file '{filename}'",
        detail=f"Agent: {agent_id}",
    )
