# AI Council v2

A full-stack **multi-agent AI orchestration system** that simulates and executes a council of 8 specialized AI agents to collaboratively design, code, review, secure, and manage software projects.

## Architecture

```
User Request -> Orchestrator -> CouncilRouter -> 8 Specialized Agents
                                                     |
                                                     v
                                              ResponseMerger
                                                     |
                                                     v
                                              Final Output
```

## The Council (8 Specialized Agents)

| Agent | Role | 
|---|---|
| **Master Planner** | Strategy, architecture, task decomposition |
| **Coding Expert** | Code generation, APIs, full-stack development |
| **UI/UX Designer** | Visual design, layouts, image analysis |
| **Cybersecurity Analyst** | Vulnerability audit, threat modeling |
| **Testing QA** | Unit tests, integration, coverage |
| **RAG Specialist** | Embeddings, vector search, retrieval |
| **Voice Processor** | Speech transcription (Whisper) & TTS (Kokoro) |
| **Image Creator** | Text-to-image generation (FLUX, SDXL) |

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript 5.8, Vite 6, TailwindCSS 4, Three.js, GSAP, Lenis |
| **Node Server** | Express 4, Google GenAI SDK (Gemini) |
| **Python Backend** | FastAPI, Uvicorn, Ollama, HuggingFace Inference API |
| **Python UI** | Streamlit (alternative web UI) |
| **Vector Store** | ChromaDB (persistent with in-memory fallback) |
| **Containerization** | Docker, Docker Compose |

## Quick Start

**Prerequisites:** Node.js 18+, Python 3.10+, Ollama (optional)

### Frontend Only (Express + Vite)

```bash
npm install
# Set GEMINI_API_KEY in .env.local
npm run dev
```

### Full Stack (Python API + Frontend)

```bash
run_fullstack.bat
# FastAPI on :8000, Express on :3000
```

### Streamlit UI

```bash
run_ui.bat
# or: python -m streamlit run ui/streamlit_app.py
```

### Docker

```bash
docker-compose up
```

### CLI

```bash
python app.py                          # Interactive mode
python app.py --plan "Build a Flask todo app"
python app.py --chat --agent coding "Write a function"
python app.py --image "A futuristic city"
python app.py --audit "function foo() { ... }"
```

## Project Structure

```
├── app.py                  # Python CLI entry point
├── server.ts               # Express/TypeScript server
├── config.yaml             # Central configuration
├── src/                    # React frontend
│   ├── App.tsx             # Main application (~1800 lines)
│   └── components/         # ThreeCanvas, LottieAnimation, CommandTerminal
├── council/                # Python orchestration core
│   ├── orchestrator.py     # Central coordinator
│   ├── council_router.py   # Agent routing
│   ├── response_merger.py  # Merge strategies
│   ├── task_manager.py     # Task lifecycle
│   └── workflow_engine.py  # Multi-step workflows
├── agents/                 # Agent implementations (11 agent modules)
├── api/                    # FastAPI routes (council, agents, models)
├── models/                 # Model clients (Ollama, HuggingFace, vision, voice, etc.)
├── rag/                    # RAG pipeline (loader, chunker, retriever, reranker)
├── memory/                 # Vector store, conversation, long-term, project memory
├── tools/                  # Code executor, filesystem, GitHub, web search, etc.
├── prompts/                # Agent prompt templates (.txt)
├── project_builder/        # Project scaffolding tools
├── ui/                     # Streamlit UI
│   └── pages/              # Chat, Dashboard, Analytics, Project Memory
└── frontend/               # Duplicate frontend for standalone deployment
```
