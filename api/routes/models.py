from fastapi import APIRouter, HTTPException, Request

from api.schemas.council import ImageRequest, SecurityAuditRequest

router = APIRouter()

@router.get("/")
async def model_status(request: Request):
    status = request.app.state.status
    return {
        "ollama_available": status.get("ollama_available", []),
        "ollama_unavailable": status.get("ollama_unavailable", []),
        "hf_models": status.get("hf_models", []),
    }

@router.post("/generate-image")
async def generate_image(body: ImageRequest, request: Request):
    try:
        result = await request.app.state.orchestrator.generate_image(body.prompt)
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/security-audit")
async def security_audit(body: SecurityAuditRequest, request: Request):
    try:
        result = await request.app.state.orchestrator.security_audit(body.code)
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
