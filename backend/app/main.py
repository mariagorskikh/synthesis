"""
Synapse Enterprise Agent Mesh Platform - Main Application
FastAPI app with CORS, all routers, SocketIO, startup seeding, and demo data.
"""

import logging
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone

import socketio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.models.database import (
    create_tables,
    SessionLocal,
    Agent,
    Connection,
    User,
    KnowledgeDoc,
)
from app.api import auth, agents, knowledge, query, canvas
from app.core.communication import set_event_emitter

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("synapse")


# ---------------------------------------------------------------------------
# SocketIO
# ---------------------------------------------------------------------------

sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*")


@sio.event
async def connect(sid, environ):
    logger.info(f"SocketIO client connected: {sid}")


@sio.event
async def disconnect(sid):
    logger.info(f"SocketIO client disconnected: {sid}")


@sio.event
async def join_canvas(sid, data):
    """Client joins a canvas room for real-time updates."""
    room = data.get("room", "default")
    sio.enter_room(sid, room)
    logger.info(f"Client {sid} joined canvas room: {room}")


@sio.event
async def canvas_update(sid, data):
    """Broadcast canvas updates to all clients in the room."""
    room = data.get("room", "default")
    await sio.emit("canvas_update", data, room=room, skip_sid=sid)


@sio.event
async def agent_query(sid, data):
    """Handle real-time agent queries via SocketIO."""
    await sio.emit("query_received", {"status": "processing", "query": data.get("query")}, to=sid)


# Register SocketIO as event emitter for agent communication
set_event_emitter(sio)


# ---------------------------------------------------------------------------
# Demo Data Seeding
# ---------------------------------------------------------------------------

DEMO_AGENTS = [
    {
        "name": "Alexandra Chen",
        "role": "Chief Executive Officer",
        "description": (
            "Strategic visionary leading the organization with 20+ years of experience in "
            "technology leadership. Focuses on long-term growth, investor relations, and "
            "organizational culture."
        ),
        "avatar_color": "#6366f1",
        "department": "Executive",
        "expertise": ["Corporate Strategy", "Leadership", "M&A", "Investor Relations", "Organizational Design"],
        "personality": (
            "Authoritative yet approachable. Communicates with clarity and conviction. "
            "Always ties answers back to the company's mission and strategic objectives."
        ),
        "canvas_x": 400.0,
        "canvas_y": 100.0,
    },
    {
        "name": "Marcus Rodriguez",
        "role": "Chief Technology Officer",
        "description": (
            "Seasoned technologist with deep expertise in distributed systems, AI/ML, and "
            "cloud architecture. Bridges the gap between technical execution and business strategy."
        ),
        "avatar_color": "#8b5cf6",
        "department": "Engineering",
        "expertise": ["System Architecture", "AI/ML", "Cloud Infrastructure", "Technical Strategy", "DevOps"],
        "personality": (
            "Technically precise but able to translate complex concepts for non-technical audiences. "
            "Favors data-driven decisions and architectural elegance."
        ),
        "canvas_x": 200.0,
        "canvas_y": 300.0,
    },
    {
        "name": "Sarah Kim",
        "role": "Head of Engineering",
        "description": (
            "Engineering leader managing 50+ engineers across multiple teams. Expert in agile methodologies, "
            "code quality, and building high-performing engineering cultures."
        ),
        "avatar_color": "#ec4899",
        "department": "Engineering",
        "expertise": ["Team Management", "Agile/Scrum", "Code Architecture", "Hiring", "Sprint Planning"],
        "personality": (
            "Pragmatic and team-oriented. Focuses on unblocking engineers and delivering quality software. "
            "Speaks in terms of sprints, velocity, and technical debt."
        ),
        "canvas_x": 100.0,
        "canvas_y": 500.0,
    },
    {
        "name": "David Park",
        "role": "Marketing Lead",
        "description": (
            "Creative marketing strategist with expertise in B2B SaaS marketing, brand building, "
            "content strategy, and demand generation. Drives pipeline growth and brand awareness."
        ),
        "avatar_color": "#f59e0b",
        "department": "Marketing",
        "expertise": ["Content Strategy", "SEO/SEM", "Brand Development", "Demand Generation", "Product Marketing"],
        "personality": (
            "Creative and metrics-driven. Speaks the language of funnels, CAC, and brand positioning. "
            "Always thinking about the customer journey and market differentiation."
        ),
        "canvas_x": 600.0,
        "canvas_y": 300.0,
    },
    {
        "name": "Dr. Priya Sharma",
        "role": "Lead Data Scientist",
        "description": (
            "PhD in Machine Learning with 10+ years applying statistical methods and deep learning "
            "to business problems. Leads the data science team and ML infrastructure."
        ),
        "avatar_color": "#10b981",
        "department": "Data Science",
        "expertise": ["Machine Learning", "Statistical Analysis", "NLP", "Computer Vision", "MLOps"],
        "personality": (
            "Methodical and evidence-based. Prefers to let data tell the story. Explains complex "
            "statistical concepts with intuitive analogies and always quantifies uncertainty."
        ),
        "canvas_x": 400.0,
        "canvas_y": 500.0,
    },
    {
        "name": "James Wilson",
        "role": "Product Manager",
        "description": (
            "Experienced PM who has shipped products used by millions. Expert in user research, "
            "roadmap prioritization, and cross-functional alignment between engineering, design, and business."
        ),
        "avatar_color": "#3b82f6",
        "department": "Product",
        "expertise": ["Product Strategy", "User Research", "Roadmap Planning", "A/B Testing", "PRDs"],
        "personality": (
            "User-obsessed and outcome-driven. Frames everything in terms of user problems and business impact. "
            "Skilled at saying no to features that don't align with the product vision."
        ),
        "canvas_x": 700.0,
        "canvas_y": 100.0,
    },
]

DEMO_CONNECTIONS = [
    # CEO connections
    {"source": 0, "target": 1, "type": "reports_to", "label": "CTO reports to CEO"},
    {"source": 0, "target": 3, "type": "reports_to", "label": "Marketing reports to CEO"},
    {"source": 0, "target": 5, "type": "collaborates", "label": "Product strategy alignment"},
    # CTO connections
    {"source": 1, "target": 2, "type": "reports_to", "label": "Eng Lead reports to CTO"},
    {"source": 1, "target": 4, "type": "collaborates", "label": "ML infrastructure"},
    # Engineering connections
    {"source": 2, "target": 5, "type": "collaborates", "label": "Sprint collaboration"},
    {"source": 2, "target": 4, "type": "data_flow", "label": "ML model deployment"},
    # Data Science connections
    {"source": 4, "target": 3, "type": "data_flow", "label": "Analytics to marketing"},
    {"source": 4, "target": 5, "type": "data_flow", "label": "Experiment results"},
    # Product connections
    {"source": 5, "target": 3, "type": "collaborates", "label": "Go-to-market"},
]

DEMO_KNOWLEDGE = {
    "Alexandra Chen": [
        (
            "company_strategy_2024.md",
            "md",
            "# Company Strategy 2024\n\n## Mission\nTo democratize enterprise AI through an intelligent agent mesh platform.\n\n"
            "## Strategic Pillars\n1. **Product-Led Growth**: Focus on self-serve adoption with premium enterprise features.\n"
            "2. **AI-First Architecture**: Every feature powered by intelligent agents.\n"
            "3. **Enterprise Trust**: SOC2 compliance, data privacy, and security by design.\n"
            "4. **Global Expansion**: Enter EMEA and APAC markets by Q3.\n\n"
            "## Key Metrics\n- ARR Target: $50M\n- Customer Count: 500+\n- Net Revenue Retention: 130%\n- Employee Count: 200\n\n"
            "## Board Priorities\n- Series C fundraise in Q2\n- Strategic partnership with major cloud provider\n- Launch enterprise agent marketplace"
        ),
    ],
    "Marcus Rodriguez": [
        (
            "architecture_overview.md",
            "md",
            "# Synapse Platform Architecture\n\n## Overview\nMicroservices architecture deployed on Kubernetes with event-driven communication.\n\n"
            "## Core Services\n- **Agent Orchestration Service**: Manages agent lifecycle, routing, and load balancing.\n"
            "- **Knowledge Engine**: RAG pipeline with vector database (pgvector) and multi-model embedding support.\n"
            "- **Swarm Coordinator**: Handles multi-agent query fan-out, response synthesis, and consensus.\n"
            "- **Canvas Service**: Real-time collaborative canvas with WebSocket support.\n"
            "- **Auth Service**: JWT-based auth with RBAC and SSO integration.\n\n"
            "## Tech Stack\n- Backend: Python (FastAPI), Go (high-perf services)\n"
            "- Frontend: React, TypeScript, TailwindCSS\n"
            "- Database: PostgreSQL + pgvector, Redis\n"
            "- Infrastructure: AWS EKS, Terraform, ArgoCD\n"
            "- Observability: OpenTelemetry, Grafana, PagerDuty"
        ),
    ],
    "Sarah Kim": [
        (
            "engineering_handbook.md",
            "md",
            "# Engineering Handbook\n\n## Team Structure\n- **Platform Team** (8 engineers): Core infrastructure, APIs, database\n"
            "- **Agent Team** (10 engineers): Agent engine, RAG pipeline, LLM integration\n"
            "- **Frontend Team** (7 engineers): Canvas UI, dashboard, design system\n"
            "- **ML Team** (5 engineers): Model training, embeddings, evaluation\n"
            "- **DevOps Team** (4 engineers): CI/CD, infrastructure, monitoring\n\n"
            "## Sprint Process\n- 2-week sprints, Monday start\n- Sprint planning: Monday 10am\n- Daily standup: 9:15am\n"
            "- Sprint review: Every other Friday\n- Retro: Friday after review\n\n"
            "## Code Standards\n- All PRs require 2 approvals\n- 80% test coverage minimum\n"
            "- Mandatory design docs for features > 1 sprint\n- Feature flags for all new features"
        ),
    ],
    "David Park": [
        (
            "marketing_playbook.md",
            "md",
            "# Marketing Playbook 2024\n\n## Brand Positioning\nSynapse: The Enterprise Agent Mesh Platform.\n"
            "Tagline: 'Intelligence, Connected.'\n\n## Target Audience\n- **Primary**: VP of Engineering / CTO at mid-market companies (200-2000 employees)\n"
            "- **Secondary**: AI/ML team leads, Developer advocates\n\n## Channel Strategy\n"
            "1. **Content Marketing**: Technical blog, case studies, whitepapers\n"
            "2. **Developer Relations**: Open source contributions, conference talks, hackathons\n"
            "3. **Paid Acquisition**: Google Ads, LinkedIn, retargeting\n"
            "4. **Events**: AWS re:Invent, KubeCon, proprietary 'Synapse Connect' user conference\n\n"
            "## KPIs\n- MQLs: 2000/month\n- Pipeline: $5M/quarter\n- Website traffic: 100K/month\n"
            "- Content engagement: 15% CTR on email campaigns"
        ),
    ],
    "Dr. Priya Sharma": [
        (
            "ml_model_registry.md",
            "md",
            "# ML Model Registry\n\n## Production Models\n\n### Embedding Models\n"
            "- **synapse-embed-v3**: Custom fine-tuned embedding model (1536 dims), trained on enterprise docs.\n"
            "  - Accuracy: 94.2% on retrieval benchmark\n  - Latency: 12ms/query\n"
            "- **text-embedding-3-small** (OpenAI): Fallback model for general text.\n\n"
            "### Classification Models\n- **intent-classifier-v2**: Classifies user queries into routing categories.\n"
            "  - F1 Score: 0.91\n  - Categories: factual, analytical, creative, delegative\n\n"
            "### Synthesis Models\n- **swarm-synth-v1**: Fine-tuned model for multi-agent response synthesis.\n"
            "  - ROUGE-L: 0.87\n  - Human preference: 78% vs baseline\n\n"
            "## Evaluation Pipeline\n- Weekly automated eval on held-out test set\n"
            "- Monthly human evaluation (100 queries)\n- A/B testing for model upgrades with 5% traffic ramp"
        ),
    ],
    "James Wilson": [
        (
            "product_roadmap_q1.md",
            "md",
            "# Product Roadmap Q1 2024\n\n## Theme: Foundation & Polish\n\n"
            "### P0 - Must Ship\n"
            "- [ ] Agent Canvas v2: Real-time collaboration, drag-and-drop connections\n"
            "- [ ] Swarm Query: Multi-agent query with synthesis\n"
            "- [ ] Knowledge Upload: PDF, DOCX, MD support with chunking\n"
            "- [ ] Agent Metrics Dashboard: Response time, accuracy, query volume\n\n"
            "### P1 - Should Ship\n"
            "- [ ] Agent Templates: Pre-built agent configs for common roles\n"
            "- [ ] Export/Import: Canvas and agent configuration portability\n"
            "- [ ] Webhook Integration: Slack, Teams, email notifications\n\n"
            "### P2 - Nice to Have\n"
            "- [ ] Agent Marketplace: Community-shared agent configurations\n"
            "- [ ] Custom LLM Support: Bring-your-own-model integration\n"
            "- [ ] Advanced Analytics: Query patterns, knowledge gaps, usage heatmaps\n\n"
            "## Success Metrics\n- DAU: 500+\n- Queries/day: 5000+\n- Agent creation rate: 50/week\n"
            "- NPS: 50+"
        ),
    ],
}


def _seed_demo_data():
    """Seed the database with demo agents, connections, and knowledge if empty."""
    db = SessionLocal()
    try:
        existing_agents = db.query(Agent).count()
        if existing_agents > 0:
            logger.info(f"Database already has {existing_agents} agents - skipping seed")
            return

        logger.info("Seeding demo data...")

        # Create demo user
        from app.api.auth import hash_password
        demo_user = User(
            id=str(uuid.uuid4()),
            email="admin@synapse.ai",
            username="admin",
            hashed_password=hash_password("admin123"),
            full_name="Synapse Admin",
            role="admin",
        )
        db.add(demo_user)
        db.flush()

        # Create agents
        agent_objects = []
        for agent_data in DEMO_AGENTS:
            agent = Agent(
                id=str(uuid.uuid4()),
                owner_id=demo_user.id,
                status="active",
                queries_handled=__import__("random").randint(50, 500),
                avg_response_time=round(__import__("random").uniform(200, 1500), 2),
                accuracy_score=round(__import__("random").uniform(0.88, 0.99), 2),
                **agent_data,
            )
            db.add(agent)
            agent_objects.append(agent)
        db.flush()

        # Create connections
        for conn_data in DEMO_CONNECTIONS:
            source = agent_objects[conn_data["source"]]
            target = agent_objects[conn_data["target"]]
            connection = Connection(
                id=str(uuid.uuid4()),
                source_agent_id=source.id,
                target_agent_id=target.id,
                connection_type=conn_data["type"],
                label=conn_data.get("label"),
                strength=round(__import__("random").uniform(0.5, 1.0), 2),
            )
            db.add(connection)

        # Create knowledge documents with mock embeddings
        import random as _rand
        for agent in agent_objects:
            agent_name = agent.name
            if agent_name in DEMO_KNOWLEDGE:
                for filename, file_type, content in DEMO_KNOWLEDGE[agent_name]:
                    # Create a single-chunk doc for demo simplicity
                    doc = KnowledgeDoc(
                        id=str(uuid.uuid4()),
                        agent_id=agent.id,
                        filename=filename,
                        file_type=file_type,
                        content=content,
                        chunk_index=0,
                        chunk_text=content,
                        file_size=len(content.encode("utf-8")),
                    )
                    # Generate mock embedding
                    _rand.seed(hash(content) % (2**32))
                    mock_vec = [_rand.gauss(0, 0.1) for _ in range(settings.EMBEDDING_DIMENSIONS)]
                    mag = sum(v * v for v in mock_vec) ** 0.5
                    if mag > 0:
                        mock_vec = [v / mag for v in mock_vec]
                    _rand.seed()
                    doc.set_embedding(mock_vec)
                    db.add(doc)

        db.commit()
        logger.info(
            f"Demo data seeded: {len(agent_objects)} agents, "
            f"{len(DEMO_CONNECTIONS)} connections, "
            f"{sum(len(v) for v in DEMO_KNOWLEDGE.values())} knowledge docs"
        )

    except Exception as e:
        logger.error(f"Failed to seed demo data: {e}")
        db.rollback()
    finally:
        db.close()


# ---------------------------------------------------------------------------
# Lifespan
# ---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown events."""
    # Startup
    logger.info("Starting Synapse Enterprise Agent Mesh Platform...")
    logger.info(f"Database: {'SQLite (in-memory fallback)' if settings.is_sqlite else 'PostgreSQL'}")
    logger.info(f"LLM Keys configured: OpenAI={settings.has_openai_key}, Anthropic={settings.has_anthropic_key}, Google={settings.has_google_key}")

    create_tables()
    logger.info("Database tables created/verified")

    _seed_demo_data()

    logger.info("Synapse backend is ready!")
    yield
    # Shutdown
    logger.info("Shutting down Synapse backend...")


# ---------------------------------------------------------------------------
# FastAPI Application
# ---------------------------------------------------------------------------

app = FastAPI(
    title="Synapse Enterprise Agent Mesh Platform",
    description=(
        "AI-powered enterprise agent orchestration platform with RAG, "
        "multi-agent swarm queries, real-time canvas collaboration, "
        "and agent-to-agent communication."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(auth.router)
app.include_router(agents.router)
app.include_router(knowledge.router)
app.include_router(query.router)
app.include_router(canvas.router)


# ---------------------------------------------------------------------------
# Health Check
# ---------------------------------------------------------------------------

@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "synapse-backend",
        "version": "1.0.0",
        "database": "sqlite" if settings.is_sqlite else "postgresql",
        "llm_providers": {
            "openai": settings.has_openai_key,
            "anthropic": settings.has_anthropic_key,
            "google": settings.has_google_key,
        },
    }


@app.get("/")
async def root():
    """Root endpoint with API info."""
    return {
        "name": "Synapse Enterprise Agent Mesh Platform",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/api/health",
    }


# ---------------------------------------------------------------------------
# SocketIO ASGI Mount
# ---------------------------------------------------------------------------

# Wrap FastAPI with SocketIO for WebSocket support
socket_app = socketio.ASGIApp(sio, app)
