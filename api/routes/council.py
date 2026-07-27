from fastapi import APIRouter, HTTPException, Request
from api.schemas.council import ChatRequest, MultiChatRequest, PlanRequest, MergeRequest

router = APIRouter()


@router.post("/chat")
async def chat(body: ChatRequest, request: Request):
    try:
        # Build extra context dict — only pass keys that are safe to forward
        extra: dict = {}
        if body.systemPrompt:
            extra["system_prompt"] = body.systemPrompt
        if body.history:
            extra["history"] = body.history
        result = await request.app.state.orchestrator.chat(body.message, body.agent, extra or None)
        return {"text": result, "agent": body.agent, "response": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/multi-chat")
async def multi_chat(body: MultiChatRequest, request: Request):
    try:
        result = await request.app.state.orchestrator.multi_agent_chat(
            message=body.message,
            agents=body.agents,
            strategy=body.strategy,
        )
        return {"responses": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/plan")
async def plan(body: PlanRequest, request: Request):
    try:
        result = await request.app.state.orchestrator.process_request(body.request, body.strategy)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/merge")
async def merge_responses(body: MergeRequest, request: Request):
    try:
        result = await request.app.state.orchestrator.merge_agent_responses(
            request_text=body.request,
            agent_feedbacks=body.agentFeedbacks,
        )
        return {"text": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/status")
async def council_status(request: Request):
    """Live Ollama model availability and agent registry status."""
    try:
        orch = request.app.state.orchestrator
        # Re-check availability in real time
        ollama_status = await orch.ollama.check_availability()
        available = [k for k, v in ollama_status.items() if v]
        unavailable = [k for k, v in ollama_status.items() if not v]
        return {
            "ollama_available": available,
            "ollama_unavailable": unavailable,
            "agents": list(orch.router.agent_registry.keys()),
            "sessions": len(orch.history),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
