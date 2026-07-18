from fastapi import APIRouter, HTTPException, Request

from api.schemas.council import ChatRequest, MultiChatRequest, PlanRequest

router = APIRouter()

@router.post("/chat")
async def chat(body: ChatRequest, request: Request):
    try:
        result = await request.app.state.orchestrator.chat(body.message, body.agent)
        return {"response": result}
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
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/plan")
async def plan(body: PlanRequest, request: Request):
    try:
        result = await request.app.state.orchestrator.process_request(body.request, body.strategy)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
