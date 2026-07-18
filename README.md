<div align="center">

# 🧠 AI Council v2

**A full-stack multi-agent AI orchestration system**

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=flat-square&logo=python&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=101010)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)

</div>

AI Council v2 simulates and executes a council of eight specialized AI agents — planning, coding, design, security, testing, retrieval, voice, and image generation — collaborating to design, build, review, secure, and manage software projects. It ships with three interchangeable front-ends (React, Streamlit, and a CLI), a Python orchestration core with pluggable response-merge strategies, and a RAG / vector-memory layer backed by ChromaDB.

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [The Council (8 Specialized Agents)](#the-council-8-specialized-agents)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- **8-agent council** — Master Planner, Coding Expert, UI/UX Designer, Cybersecurity Analyst, Testing QA, RAG Specialist, Voice Processor, and Image Creator, each routed to task-specific models.
- **Local-first or cloud** — agents run through Ollama for local inference, with automatic fallback to HuggingFace-hosted models.
- **Three front-ends** — a React SPA (Three.js + GSAP + Lenis), a Streamlit chat / dashboard / analytics UI, and an interactive Python CLI.
- **RAG pipeline** — a ChromaDB-backed vector store with a full loader → chunker → retriever → reranker pipeline, plus conversation, long-term, and per-project memory.
- **Multi-modal** — vision analysis, Whisper transcription, Kokoro text-to-speech, and FLUX.1 / SDXL image generation.
- **Flexible response merging** — consensus, weighted, best-of, or full-synthesis strategies for combining agent outputs.
- **Docker-ready** — bring up the entire stack with a single `docker-compose up`.

## Architecture

### System Architecture

The full picture: the presentation layer, API gateway, TypeScript and Python backends, the 8-agent layer, model clients, data/storage, tools, and configuration, all wired together.

```mermaid
flowchart TB
    subgraph UI_Layer["Presentation Layer"]
        direction LR
        React["React SPA<br/>(Three.js + GSAP + Lenis)"]
        Streamlit["Streamlit UI<br/>(Chat + Dashboard + Analytics)"]
        CLI["Python CLI<br/>(Interactive Terminal)"]
    end

    subgraph API_Layer["API Gateway Layer"]
        Express["Express Server<br/>Port 3000"]
        FastAPI["FastAPI Server<br/>Port 8000"]
        Vite["Vite Dev Server"]
    end

    subgraph TS_Backend["TypeScript Backend"]
        direction TB
        Gemini["Google GenAI SDK<br/>(Gemini)"]
        Sim["Simulation Engine<br/>(Fallback mode)"]
        Merge["Response Synthesizer"]
    end

    subgraph Python_Backend["Python Backend"]
        direction TB
        Orch["Orchestrator"]
        Router["CouncilRouter"]
        Merger["ResponseMerger"]
        TaskMgr["TaskManager"]
        Workflow["WorkflowEngine"]
        ProjectBuilder["Project Builder<br/>(Architecture + Module + Dependency + Deployment + Roadmap)"]
    end

    subgraph Agents["Agent Layer"]
        MP["Master Planner<br/>(DeepSeek-R1 / Llama 3.1)"]
        CE["Coding Expert<br/>(DeepSeek-Coder / Qwen Coder)"]
        UIUX["UI/UX Designer<br/>(Florence-2 / CLIP / BLIP-2)"]
        CSA["Cybersecurity Analyst<br/>(WhiteRabbitNeo / Lily / Titus)"]
        TQA["Testing QA<br/>(Qwen Coder / CodeLlama)"]
        RAG["RAG Specialist<br/>(BGE-M3 / Nomic Embed / Jina)"]
        VP["Voice Processor<br/>(Whisper / Kokoro TTS)"]
        IC["Image Creator<br/>(FLUX.1 / SDXL)"]
    end

    subgraph Models["Model Clients"]
        Ollama["Ollama Client<br/>(Local LLMs)"]
        HF["HuggingFace Client<br/>(Cloud Inference)"]
        Vision["Vision Model"]
        Voice["Voice Model"]
        ImageGen["Image Gen Model"]
        CyberSec["Cybersecurity Model"]
    end

    subgraph Data["Data & Storage Layer"]
        Chroma["ChromaDB<br/>(Vector Store)"]
        MemConv["Conversation Memory"]
        MemLT["Long-Term Memory"]
        MemProj["Project Memory"]
        RAGPipe["RAG Pipeline<br/>(Loader + Chunker + Retriever + Reranker)"]
    end

    subgraph Tools["Tool Layer"]
        CE2["Code Executor"]
        FS["Filesystem Tool"]
        GH["GitHub Tool"]
        WS["Web Search"]
        Doc["Document Tool"]
        Term["Terminal Tool"]
    end

    subgraph Config["Configuration"]
        CFG["config.yaml<br/>(263 lines)"]
        Prompts["Prompt Templates<br/>(.txt files)"]
    end

    React --> Express
    Streamlit --> FastAPI
    CLI --> FastAPI

    Express --> Vite
    Express --> Gemini
    Express --> Sim
    Gemini --> Merge

    FastAPI --> Orch
    Orch --> Router
    Orch --> Merger
    Orch --> TaskMgr
    Orch --> Workflow
    Orch --> ProjectBuilder

    Router --> Agents

    MP --> Ollama
    MP --> HF
    CE --> Ollama
    CE --> HF
    CSA --> Ollama
    CSA --> HF
    TQA --> Ollama
    TQA --> HF

    UIUX --> Vision
    VP --> Voice
    IC --> ImageGen
    RAG --> Ollama
    RAG --> HF

    Vision --> HF
    Voice --> HF
    ImageGen --> HF
    CyberSec --> Ollama
    CyberSec --> HF

    Agents --> RAGPipe
    Agents --> Tools
    Agents --> Config

    RAGPipe --> Chroma
    Orch --> MemConv
    Orch --> MemLT
    Orch --> MemProj
    MemConv --> Chroma
    MemLT --> Chroma
    MemProj --> Chroma

    CFG -.-> Ollama
    CFG -.-> HF
    CFG -.-> Router
    CFG -.-> Tools
    Prompts -.-> Router
```

### Workflow Architecture

How a single request flows through the council: the Master Planner decomposes the task and delegates it to the seven execution agents, whose outputs are collected and merged into one synthesized result.

```mermaid
flowchart LR
    subgraph Input["User Input"]
        REQ["Request / Task Description"]
    end

    subgraph Orchestration["Orchestration Pipeline"]
        PLAN["Master Planner<br/>Decomposes task → strategy"]
        SUB["Sub-task Delegation"]
        COLLECT["Collect Agent Responses"]
        MERGE["ResponseMerger<br/>(consensus / weighted / best_of / synthesize)"]
        SYNTH["Final Synthesized Output"]
    end

    subgraph Agents2["7 Execution Agents"]
        direction TB
        A1["Coding Expert"]
        A2["UI/UX Designer"]
        A3["Cybersecurity Analyst"]
        A4["Testing QA"]
        A5["RAG Specialist"]
        A6["Voice Processor"]
        A7["Image Creator"]
    end

    REQ --> PLAN
    PLAN --> SUB
    SUB --> A1
    SUB --> A2
    SUB --> A3
    SUB --> A4
    SUB --> A5
    SUB --> A6
    SUB --> A7

    A1 --> COLLECT
    A2 --> COLLECT
    A3 --> COLLECT
    A4 --> COLLECT
    A5 --> COLLECT
    A6 --> COLLECT
    A7 --> COLLECT

    COLLECT --> MERGE
    MERGE --> SYNTH

    style PLAN fill:#4a5,color:#fff
    style MERGE fill:#48a,color:#fff
    style SYNTH fill:#84a,color:#fff
```

### Data Flow Architecture

How different input types — text, image, audio, and code — are routed, processed, augmented with RAG and memory context, merged, and finally persisted or returned as files.

```mermaid
flowchart TB
    subgraph Inbound["Data Ingestion"]
        TEXT["Text Request"]
        IMG["Image Data<br/>(Vision Analysis)"]
        AUDIO["Audio Data<br/>(Transcription)"]
        CODE["Code Snippet<br/>(Security Audit)"]
    end

    subgraph Processing["Processing Pipeline"]
        direction TB
        ROUTE["CouncilRouter<br/>→ Route by type"]
        PROMPT["PromptManager<br/>→ Render template with context"]
        LLM["LLM Processing<br/>(Ollama primary → fallback chain → HF)"]
        SPC["Specialized Processing<br/>(Vision / Voice / Image Gen / Cybersec / Embedding)"]
        RESULT["Raw Agent Results"]
    end

    subgraph Augment["Augmentation Layer"]
        RAG_Q["RAG Retrieval<br/>(query embedding → cosine search → rerank)"]
        MEM["Memory Context<br/>(conversation history + long-term)"]
    end

    subgraph Outbound["Data Output"]
        MERGE2["ResponseMerger"]
        FINAL["Final Merged Output"]
        FILES["File Outputs<br/>(images, audio, code, reports)"]
        STORE["Persistent Storage<br/>(ChromaDB vectors + JSON history)"]
    end

    TEXT --> ROUTE
    IMG --> ROUTE
    AUDIO --> ROUTE
    CODE --> ROUTE

    ROUTE --> PROMPT
    PROMPT --> LLM
    PROMPT --> SPC
    LLM --> RESULT
    SPC --> RESULT

    RESULT --> RAG_Q
    RESULT --> MEM
    RAG_Q --> MERGE2
    MEM --> MERGE2
    RESULT --> MERGE2

    MERGE2 --> FINAL
    MERGE2 --> FILES
    MERGE2 --> STORE

    style ROUTE fill:#e83,color:#fff
    style MERGE2 fill:#48a,color:#fff
    style FINAL fill:#4a5,color:#fff
```

## The Council (8 Specialized Agents)

Each agent is routed to one or more open models served through Ollama, HuggingFace, or both.

| Agent | Role | Model(s) |
|---|---|---|
| **Master Planner** | Strategy, architecture, task decomposition | DeepSeek-R1 / Llama 3.1 |
| **Coding Expert** | Code generation, APIs, full-stack development | DeepSeek-Coder / Qwen Coder |
| **UI/UX Designer** | Visual design, layouts, image analysis | Florence-2 / CLIP / BLIP-2 |
| **Cybersecurity Analyst** | Vulnerability audit, threat modeling | WhiteRabbitNeo / Lily / Titus |
| **Testing QA** | Unit tests, integration, coverage | Qwen Coder / CodeLlama |
| **RAG Specialist** | Embeddings, vector search, retrieval | BGE-M3 / Nomic Embed / Jina |
| **Voice Processor** | Speech transcription (Whisper) & TTS (Kokoro) | Whisper / Kokoro TTS |
| **Image Creator** | Text-to-image generation | FLUX.1 / SDXL |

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

### Prerequisites

| Requirement | Version | Notes |
|---|---|---|
| Node.js | 18+ | Powers the Express / Vite frontend |
| Python | 3.10+ | Powers the FastAPI backend |
| Ollama | Optional | Enables local LLM inference |

### Environment Variables

| Variable | Used By | Notes |
|---|---|---|
| `GEMINI_API_KEY` | Frontend Only mode (Express + Gemini) | Set in `.env.local` |

Additional API keys (e.g. for HuggingFace-hosted models) may be required depending on which agents you enable — check `config.yaml`.

### Frontend Only (Express + Vite)

Chat UI backed directly by Gemini — no Python backend required.

```bash
npm install
# Set GEMINI_API_KEY in .env.local
npm run dev
```

### Full Stack (Python API + Frontend)

Runs the FastAPI backend and the Express/Vite frontend together.

```bash
run_fullstack.bat
# FastAPI on :8000, Express on :3000
```

### Streamlit UI

A lightweight alternative UI with built-in chat, dashboard, and analytics pages.

```bash
run_ui.bat
# or: python -m streamlit run ui/streamlit_app.py
```

### Docker

Spin up the entire stack — frontend, backend, and vector store — in one command.

```bash
docker-compose up
```

### CLI

Drive the council directly from the terminal.

```bash
python app.py                          # Interactive mode
python app.py --plan "Build a Flask todo app"
python app.py --chat --agent coding "Write a function"
python app.py --image "A futuristic city"
python app.py --audit "function foo() { ... }"
```

## Project Structure

Key entry points: `app.py` (CLI), `server.ts` (Express server), and `config.yaml` (central configuration).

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

---

## Contributing

Contributions are welcome. Please open an issue to discuss significant changes before submitting a pull request.

## License

This project doesn't yet specify a license. If you plan to share or distribute it, consider adding one (e.g. MIT, Apache-2.0) to clarify how others may use the code.
