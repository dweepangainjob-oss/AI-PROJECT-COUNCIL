# AI Council v3

A full-stack **multi-agent AI orchestration system** led by a **Chief Agent (Qwen3 8B Instruct)** that delegates to 11 specialized agents across coding, reasoning, design, vision, security, and more — all running locally via **Ollama** and **HuggingFace Inference API**.

## Architecture

### 1. System Architecture

```mermaid
flowchart TB
    subgraph UI["Frontend"]
        React["React SPA<br/>Port 3000"]
        CLI["Python CLI"]
        Streamlit["Streamlit UI<br/>Port 8501"]
    end

    subgraph API["API Gateway"]
        Express["Express Proxy<br/>:3000 → :8000"]
        FastAPI["FastAPI Backend<br/>Port 8000"]
    end

    subgraph Core["Council Orchestration"]
        Chief["Chief Agent<br/>Qwen3 8B Instruct"]
        Router["CouncilRouter"]
        Merger["ResponseMerger"]
        TaskMgr["TaskManager"]
        Workflow["WorkflowEngine"]
    end

    subgraph Agents["Specialized Agents"]
        Coding["Coding Council<br/>Qwen3-Coder"]
        Reasoning["Reasoning<br/>DeepSeek-R1"]
        Design["Design<br/>Gemma 3"]
        Doc["Documentation<br/>Llama 3.1"]
        Vision["Vision<br/>Qwen2.5-VL + Florence-2"]
        RAG["RAG/Search<br/>BGE-M3 + Nomic Embed"]
        Security["Security<br/>CodeLlama"]
        OCR["OCR<br/>GOT-OCR2"]
        Speech["Speech<br/>Whisper + Kokoro"]
        ImgGen["Image Gen<br/>FLUX.1 + SDXL"]
        DB["Database<br/>SQLCoder"]
    end

    subgraph Models["Model Clients"]
        Ollama["Ollama Client<br/>(110+ local models)"]
        HF["HuggingFace Client<br/>(50+ cloud models)"]
    end

    subgraph Storage["Data Layer"]
        Chroma["ChromaDB"]
        Memory["Memory<br/>(conversation + long-term + project)"]
        RAGPipe["RAG Pipeline"]
    end

    React --> Express
    Streamlit --> FastAPI
    CLI --> FastAPI

    Express --> FastAPI
    FastAPI --> Core

    Chief --> Router
    Router --> Agents
    Core --> Merger
    Core --> TaskMgr
    Core --> Workflow

    Coding --> Ollama
    Coding --> HF
    Reasoning --> Ollama
    Design --> Ollama
    Doc --> Ollama
    Vision --> Ollama
    Vision --> HF
    RAG --> Ollama
    RAG --> HF
    Security --> Ollama
    OCR --> Ollama
    OCR --> HF
    Speech --> HF
    ImgGen --> HF
    DB --> Ollama

    Agents --> Storage
    Storage --> Chroma
    Storage --> RAGPipe
    Storage --> Memory
```

### 2. Workflow Architecture

```mermaid
flowchart LR
    REQ["User Request"] --> CHIEF["Chief Agent<br/>Qwen3 8B Instruct<br/>Analyzes + Decomposes"]

    CHIEF --> SUB["Sub-task Delegation"]

    SUB --> C1["Coding<br/>Qwen3-Coder"]
    SUB --> C2["Reasoning<br/>DeepSeek-R1"]
    SUB --> C3["Design<br/>Gemma 3"]
    SUB --> C4["Documentation<br/>Llama 3.1"]
    SUB --> C5["Vision<br/>Qwen2.5-VL"]
    SUB --> C6["RAG<br/>BGE-M3 + Nomic"]
    SUB --> C7["Security<br/>CodeLlama"]
    SUB --> C8["OCR<br/>GOT-OCR2"]
    SUB --> C9["Speech<br/>Whisper + Kokoro"]
    SUB --> C10["Image Gen<br/>FLUX.1"]
    SUB --> C11["Database<br/>SQLCoder"]

    C1 --> COLLECT
    C2 --> COLLECT
    C3 --> COLLECT
    C4 --> COLLECT
    C5 --> COLLECT
    C6 --> COLLECT
    C7 --> COLLECT
    C8 --> COLLECT
    C9 --> COLLECT
    C10 --> COLLECT
    C11 --> COLLECT

    COLLECT --> MERGE["ResponseMerger<br/>(consensus / weighted / best_of / synthesize)"]
    MERGE --> OUT["Final Output"]
```

### 3. Data Flow Architecture

```mermaid
flowchart TB
    subgraph In["Data Ingestion"]
        TEXT["Text Request"]
        IMG["Image / Document"]
        AUDIO["Audio File"]
        CODE["Code Snippet"]
    end

    subgraph Proc["Processing Pipeline"]
        ROUTE["CouncilRouter<br/>(route by type)"]
        PROMPT["PromptManager<br/>(template rendering)"]
        LLM["LLM Inference<br/>(Ollama → fallback chain → HF)"]
        SPECIAL["Specialized Inference<br/>(Vision / Voice / Image / OCR / Embedding)"]
    end

    subgraph Aug["Augmentation"]
        RAG_R["RAG Retrieval<br/>(embed → cosine search → rerank)"]
        MEM["Memory Context"]
    end

    subgraph Out["Output"]
        MERGE2["ResponseMerger"]
        FINAL["Final Response"]
        FILES["Generated Files<br/>(images, audio, code)"]
        STORE["Persistent Storage"]
    end

    TEXT --> ROUTE
    IMG --> ROUTE
    AUDIO --> ROUTE
    CODE --> ROUTE

    ROUTE --> PROMPT
    PROMPT --> LLM
    PROMPT --> SPECIAL
    LLM --> RAG_R
    SPECIAL --> RAG_R
    RAG_R --> MEM
    MEM --> MERGE2
    RAG_R --> MERGE2

    MERGE2 --> FINAL
    MERGE2 --> FILES
    MERGE2 --> STORE
```

## The Council (12 Specialized Agents)

| Agent | Model | Role |
|---|---|---|
| **Chief** | Qwen3 8B Instruct | Orchestrates the entire council, decomposes tasks, delegates |
| **Coding** | Qwen3-Coder | Code generation, APIs, full-stack development |
| **Reasoning** | DeepSeek-R1 | Deep logical analysis, chain-of-thought reasoning |
| **Design** | Gemma 3 | UI/UX design, visual concepts, layout generation |
| **Documentation** | Llama 3.1 | Technical writing, API docs, guides |
| **Vision** | Qwen2.5-VL + Florence-2 | Image analysis, object detection, visual understanding |
| **RAG/Search** | BGE-M3 + Nomic Embed | Vector embeddings, knowledge retrieval, similarity search |
| **Security** | CodeLlama | Code audit, vulnerability analysis, threat modeling |
| **OCR** | GOT-OCR2 | Text extraction from images and documents |
| **Speech** | Whisper + Kokoro | Audio transcription and text-to-speech |
| **Image Gen** | FLUX.1 + SDXL | Text-to-image generation |
| **Database** | SQLCoder | SQL queries, schema design, database optimization |

## Supported Models (110+)

### General LLMs
Qwen3, Qwen2.5, Qwen2, Llama 3.3, Llama 3.2, Llama 3.1, Llama 3, Gemma 3, Gemma 2, Gemma, Mistral 7B, Mistral Nemo, Mixtral 8x7B, Mixtral 8x22B, Ministral, Phi-4, Phi-3.5, Phi-3, DeepSeek-V3, DeepSeek-LLM, DeepSeek-R1, Yi, InternLM, GLM-4, Falcon, OpenChat, Nous-Hermes, TinyLlama, SmolLM, SmolLM2, Aya, MiniCPM, RWKV

### Coding Models
Qwen3-Coder, DeepSeek-Coder, CodeLlama, StarCoder, StarCoder2, WizardCoder, Magicoder, CodeGemma, Granite-Code, SQLCoder, OpenCoder

### Reasoning Models
DeepSeek-R1, QwQ

### Vision Models
Qwen2.5-VL, Qwen2-VL, LLaVA, MiniCPM-V, CogVLM, Florence-2, InternVL3, Janus, Molmo

### Image Generation
FLUX.1 Dev, Stable Diffusion XL, SD3, SDXL Turbo, PixArt Sigma, Kolors

### Audio / Speech
Whisper (Large-v3, Turbo, Large-v2, Medium, Small), Distil-Whisper, Kokoro-82M, Parler-TTS, MeloTTS, XTTS-v2, Piper, Bark, F5-TTS

### Embedding / Reranker
Nomic-Embed-Text, BGE (Small, Base, Large, M3), Jina Embeddings v2/v3, GTE Large, E5 Mistral, Qwen3-Reranker, BGE Reranker, Jina Reranker

### OCR / Document AI
GOT-OCR2, Nougat, TrOCR

### Translation / Safety
NLLB-200, SeamlessM4T, Llama Guard, ShieldGemma

## Quick Start

**Prerequisites:** Node.js 18+, Python 3.10+, [Ollama](https://ollama.com)

### Pull Models (Example - pull what you need)

```bash
ollama pull qwen3:8b           # Chief Agent
ollama pull qwen3-coder:8b    # Coding
ollama pull deepseek-r1:8b    # Reasoning
ollama pull gemma3:12b        # Design
ollama pull llama3.1:8b       # Documentation
ollama pull qwen2.5-vl:7b     # Vision
ollama pull nomic-embed-text   # Embeddings
ollama pull codellama:7b      # Security
ollama pull sqlcoder:7b       # Database
ollama pull bge-m3:latest     # RAG embeddings
```

### Run (Full Stack)

```bash
run_fullstack.bat
# FastAPI on :8000, Frontend on :3000
```

### Streamlit UI

```bash
python -m streamlit run ui/streamlit_app.py
# or run from CLI: python app.py --ui
```

### CLI

```bash
python app.py                              # Interactive mode
python app.py --plan "Build a Flask todo app"
python app.py --chat --agent coding "Write a function"
python app.py --image "A futuristic city"
python app.py --audit "function foo() { ... }"
python app.py --reason "Solve this system design problem"
python app.py --db "Design a schema for an e-commerce site"
```

## Project Structure

```
├── app.py                  # Python CLI entry point
├── server.ts               # Express proxy server
├── config.yaml             # Central configuration (110+ models, 12 agents)
├── src/                    # React frontend
├── council/                # Python orchestration core
│   ├── orchestrator.py     # Central coordinator
│   ├── council_router.py   # Agent routing (12 agents)
│   ├── response_merger.py  # Merge strategies
│   ├── task_manager.py     # Task lifecycle
│   └── workflow_engine.py  # Multi-step workflows
├── agents/                 # Agent implementations
├── api/                    # FastAPI routes
├── models/                 # Model clients (Ollama, HuggingFace, specialized)
├── rag/                    # RAG pipeline
├── memory/                 # Vector store and memory
├── tools/                  # Utility tools
├── prompts/                # Agent prompt templates (.txt)
├── project_builder/        # Project scaffolding
├── ui/                     # Streamlit UI
└── frontend/               # Frontend for standalone deployment
```
