<p align="center">
  <img src="https://img.shields.io/badge/status-active-success.svg" alt="Status" />
  <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License" />
  <img src="https://img.shields.io/badge/python-3.11+-blue.svg" alt="Python" />
  <img src="https://img.shields.io/badge/node-18+-green.svg" alt="Node.js" />
  <img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome" />
</p>

<h1 align="center">SYNAPSE</h1>

<p align="center">
  <strong>Your org's intelligence, connected.</strong>
  <br />
  An open-source enterprise platform where every employee creates a personal AI agent.
  <br />
  These agents form a visual, queryable knowledge mesh of your entire organization.
  <br />
  <br />
  <a href="#quick-start">Quick Start</a> &middot;
  <a href="#features">Features</a> &middot;
  <a href="#architecture">Architecture</a> &middot;
  <a href="#contributing">Contributing</a>
</p>

<br />

<p align="center">
  <img src="https://user-images.githubusercontent.com/placeholder/synapse-screenshot.png" alt="Synapse Dashboard" width="800" />
</p>

---

## The Problem

Enterprise knowledge is siloed. Engineering knows things marketing doesn't. The CEO's strategic context never reaches individual contributors. When someone has a question that spans multiple departments, they spend hours tracking down the right person, scheduling meetings, and waiting for answers.

## The Solution

**Synapse** gives every employee a personal AI agent trained on their domain knowledge. These agents connect into a visual mesh that mirrors your org chart, and anyone can query one agent, a team, or the entire organization simultaneously.

Ask your CTO's agent about system architecture. Ask your marketing lead about pipeline metrics. Or ask *everyone* at once and get a synthesized answer that combines insights from every corner of your company.

---

## Features

| Feature | Description |
|---|---|
| **Personal AI Agents** | Every employee creates their own agent powered by their domain knowledge, documents, and expertise |
| **Visual Agent Canvas** | Drag-and-drop React Flow workspace where agents form a living organizational mesh |
| **Swarm Intelligence** | Query your entire org at once. Individual agents respond, then a synthesizer combines all insights |
| **Agent-to-Agent Communication** | Agents share knowledge autonomously through a real-time messaging backbone |
| **RAG Knowledge Base** | Upload PDFs, docs, markdown. Documents are chunked, embedded, and retrieved for contextual answers |
| **Multi-Provider LLM** | OpenAI, Anthropic, Google, or local models via LiteLLM. No vendor lock-in |
| **Real-Time Canvas** | WebSocket-powered live updates. See agent activity, queries, and knowledge flow in real time |
| **Enterprise Ready** | RBAC, audit logs, API key management. Built for production from day one |

---

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- npm or yarn

### 1. Clone

```bash
git clone https://github.com/mariagorskikh/synthesis.git
cd synthesis
```

### 2. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # Edit with your API keys (optional)
uvicorn app.main:socket_app --port 8000 --reload
```

The backend runs with **zero config** out of the box. SQLite database and mock LLM responses work automatically. Add API keys when you're ready for real AI.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**

You'll see the landing page. Click "Launch Synapse" to enter the dashboard with 6 pre-loaded demo agents, connections, and knowledge documents.

---

## Configuration

### API Keys (Optional)

Configure LLM providers in the Settings page or via environment variables:

```env
# backend/.env
OPENAI_API_KEY=sk-...          # GPT-4o, GPT-4o-mini
ANTHROPIC_API_KEY=sk-ant-...   # Claude Sonnet, Opus
GOOGLE_API_KEY=...             # Gemini Pro
```

Without API keys, Synapse uses realistic mock responses. This is perfect for demos and development.

### Database

| Environment | Database | Setup |
|---|---|---|
| Development | SQLite | Zero config, automatic |
| Production | PostgreSQL + pgvector | Real vector search for embeddings |

```env
DATABASE_URL=postgresql://user:pass@localhost:5432/synapse
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                            │
│   Next.js 15  ·  React Flow  ·  Tailwind CSS  ·  Zustand   │
│   Socket.IO Client  ·  TanStack Query  ·  Recharts         │
└─────────────────────┬───────────────────────────────────────┘
                      │ REST + WebSocket
┌─────────────────────┴───────────────────────────────────────┐
│                         Backend                             │
│   FastAPI  ·  SQLAlchemy  ·  Socket.IO  ·  LangChain       │
│   LiteLLM  ·  RAG Pipeline  ·  Swarm Orchestrator          │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────┴───────────────────────────────────────┐
│                        Database                             │
│   SQLite (dev) / PostgreSQL + pgvector (prod)               │
└─────────────────────────────────────────────────────────────┘
```

### Backend Modules

| Module | Purpose |
|---|---|
| `app/main.py` | FastAPI app, Socket.IO server, demo data seeding |
| `app/api/auth.py` | JWT authentication, login, register |
| `app/api/agents.py` | Agent CRUD, metrics, activity |
| `app/api/knowledge.py` | Document upload, chunking, RAG indexing |
| `app/api/query.py` | Single-agent and swarm query endpoints |
| `app/api/canvas.py` | Canvas state, agent connections |
| `app/core/agent_engine.py` | Query processing: RAG retrieval + LLM generation |
| `app/core/rag_pipeline.py` | Document chunking, embedding, similarity search |
| `app/core/swarm.py` | Multi-agent fan-out, response synthesis |
| `app/core/llm_provider.py` | LiteLLM abstraction with mock fallback |
| `app/core/communication.py` | Agent-to-agent messaging |

### Frontend Pages

| Route | Description |
|---|---|
| `/` | Landing page |
| `/dashboard` | Org mesh visualization, activity feed, metrics |
| `/canvas` | Interactive React Flow agent mesh workspace |
| `/query` | Query interface: single agent, multi-agent, or full swarm |
| `/my-agent` | Agent creation wizard |
| `/my-agent/knowledge` | Upload documents to your agent's knowledge base |
| `/agents` | Agent directory with search and filtering |
| `/agents/[id]` | Individual agent profile and chat |
| `/workflows` | Multi-agent workflow builder |
| `/admin` | Settings, API keys, users, audit log |

---

## Project Structure

```
synapse/
├── backend/                    Python FastAPI backend
│   ├── app/
│   │   ├── api/               REST API endpoints
│   │   │   ├── auth.py        JWT authentication
│   │   │   ├── agents.py      Agent CRUD + metrics
│   │   │   ├── knowledge.py   Document upload + RAG
│   │   │   ├── query.py       Single + swarm queries
│   │   │   └── canvas.py      Canvas state + connections
│   │   ├── core/              Business logic
│   │   │   ├── agent_engine.py    Query processing
│   │   │   ├── rag_pipeline.py    Chunking + embedding + search
│   │   │   ├── swarm.py          Multi-agent orchestration
│   │   │   ├── llm_provider.py   LLM abstraction (LiteLLM)
│   │   │   └── communication.py  Agent-to-agent messaging
│   │   ├── models/            Database models + schemas
│   │   ├── config.py          Environment configuration
│   │   └── main.py            App entrypoint
│   ├── requirements.txt
│   └── .env.example
├── frontend/                   Next.js 15 frontend
│   ├── src/
│   │   ├── app/               Pages (App Router)
│   │   ├── components/        React components
│   │   │   ├── canvas/        React Flow canvas components
│   │   │   ├── agent/         Agent card, wizard, uploader
│   │   │   ├── query/         Chat interface, swarm results
│   │   │   ├── dashboard/     Org graph, activity feed
│   │   │   └── ui/            Shared UI primitives
│   │   ├── lib/               API client, Zustand store, utils
│   │   └── types/             TypeScript type definitions
│   ├── package.json
│   └── tailwind.config.ts
├── .gitignore
├── LICENSE                     MIT
└── README.md
```

---

## How Swarm Queries Work

1. **User submits a query** (e.g., "What are the biggest risks to our Q2 roadmap?")
2. **Fan-out**: The query is dispatched to all selected agents concurrently
3. **RAG retrieval**: Each agent searches its own knowledge base for relevant context
4. **Individual response**: Each agent generates a response informed by its domain expertise
5. **Synthesis**: A dedicated synthesizer combines all individual responses into one coherent answer, highlighting consensus and noting disagreements
6. **Result**: The user sees both the synthesized answer and each agent's individual perspective

---

## API Reference

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Get current user profile |

### Agents

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/agents/` | List all agents |
| POST | `/api/agents/` | Create a new agent |
| GET | `/api/agents/{id}` | Get agent details |
| PUT | `/api/agents/{id}` | Update an agent |
| DELETE | `/api/agents/{id}` | Delete an agent |
| GET | `/api/agents/{id}/metrics` | Agent performance metrics |

### Knowledge

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/knowledge/upload` | Upload a document |
| GET | `/api/knowledge/agent/{id}` | List agent's documents |
| DELETE | `/api/knowledge/{doc_id}` | Delete a document |

### Query

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/query/agent` | Query a single agent |
| POST | `/api/query/swarm` | Query multiple agents + synthesize |

### Canvas

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/canvas/state` | Get canvas state |
| PUT | `/api/canvas/state` | Save canvas state |
| GET | `/api/canvas/connections` | List connections |
| POST | `/api/canvas/connections` | Create a connection |

Full interactive docs available at **http://localhost:8000/docs** (Swagger UI).

---

## Contributing

Contributions are welcome. Please open an issue first to discuss what you'd like to change.

1. Fork the repository
2. Create your branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run the tests
5. Commit your changes
6. Push to the branch
7. Open a Pull Request

---

## Built With

- [Next.js 15](https://nextjs.org/) - React framework
- [FastAPI](https://fastapi.tiangolo.com/) - Python API framework
- [React Flow](https://reactflow.dev/) - Interactive node graph
- [LangChain](https://www.langchain.com/) - LLM application framework
- [LiteLLM](https://github.com/BerriAI/litellm) - Multi-provider LLM abstraction
- [Zustand](https://github.com/pmndrs/zustand) - State management
- [Socket.IO](https://socket.io/) - Real-time communication
- [SQLAlchemy](https://www.sqlalchemy.org/) - Database ORM
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS

---

## License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.

---

<p align="center">
  <strong>Built by <a href="https://github.com/mariagorskikh">Project NANDA</a></strong>
  <br />
  Open source. Enterprise ready.
</p>
