from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from api.routes.council import router as council_router
from api.routes.agents import router as agents_router
from api.routes.models import router as models_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    from council.orchestrator import Orchestrator
    from models.ollama_client import OllamaClient
    from models.huggingface_client import HuggingFaceClient
    from prompts import PromptManager
    orch = Orchestrator(OllamaClient(), HuggingFaceClient(), PromptManager())
    status = await orch.initialize()
    app.state.orchestrator = orch
    app.state.status = status
    print(f"Councile initialized: {len(status['agents'])} agents, {len(status['hf_models'])} HF models")
    yield

app = FastAPI(title="AI Council API", version="2.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(council_router, prefix="/api/council", tags=["Council"])
app.include_router(agents_router, prefix="/api/agents", tags=["Agents"])
app.include_router(models_router, prefix="/api/models", tags=["Models"])

@app.get("/api/health")
async def health():
    return {"status": "ok", "version": "2.0.0"}

@app.get("/models")
@app.get("/v1/models")
async def openai_models(request: Request):
    status = request.app.state.status
    ollama_models = status.get("ollama_available", []) + status.get("ollama_unavailable", [])
    hf_models = status.get("hf_models", [])

    data = [
        {"id": m, "object": "model", "created": 0, "owned_by": "ollama"}
        for m in ollama_models
    ] + [
        {"id": m, "object": "model", "created": 0, "owned_by": "huggingface"}
        for m in hf_models
    ]
    return {"object": "list", "data": data}
