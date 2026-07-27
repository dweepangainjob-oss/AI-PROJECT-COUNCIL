from fastapi import APIRouter, HTTPException, Request
from api.schemas.council import AgentChatRequest

router = APIRouter()


@router.get("/")
async def list_agents(request: Request):
    agents = list(request.app.state.orchestrator.router.agent_registry.keys())
    configs = {}
    for name, cfg in request.app.state.orchestrator.router.agent_registry.items():
        configs[name] = {
            "type": cfg.get("type", ""),
            "primary": cfg.get("primary", cfg.get("models", [None])[0] if cfg.get("models") else ""),
            "description": cfg.get("description", ""),
        }
    return {"agents": agents, "configs": configs}


@router.get("/{agent_name}")
async def get_agent(agent_name: str, request: Request):
    registry = request.app.state.orchestrator.router.agent_registry
    if agent_name not in registry:
        raise HTTPException(status_code=404, detail=f"Agent '{agent_name}' not found")
    cfg = registry[agent_name]
    return {
        "agent": agent_name,
        "type": cfg.get("type", ""),
        "description": cfg.get("description", ""),
    }


@router.post("/{agent_name}/chat")
async def chat_with_agent(agent_name: str, body: AgentChatRequest, request: Request):
    registry = request.app.state.orchestrator.router.agent_registry
    if agent_name not in registry:
        raise HTTPException(status_code=404, detail=f"Agent '{agent_name}' not found")
    try:
        result = await request.app.state.orchestrator.chat(body.message, agent_name)
        return {"agent": agent_name, "response": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
