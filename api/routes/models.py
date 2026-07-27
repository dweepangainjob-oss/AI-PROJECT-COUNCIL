from fastapi import APIRouter, HTTPException, Request
from api.schemas.council import ImageRequest, SecurityAuditRequest, OCRRequest, DatabaseRequest
from typing import Optional

router = APIRouter()


@router.get("/")
async def model_status(request: Request):
    status = request.app.state.status
    return {
        "ollama_available": status.get("ollama_available", []),
        "ollama_unavailable": status.get("ollama_unavailable", []),
        "hf_available": status.get("hf_available", []),
        "agents": status.get("agents", []),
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


@router.post("/ocr")
async def ocr_extract(body: OCRRequest, request: Request):
    try:
        result = await request.app.state.orchestrator.extract_ocr(body.image)
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/database")
async def database_query(body: DatabaseRequest, request: Request):
    try:
        result = await request.app.state.orchestrator.query_database(body.query)
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/general-llms")
async def list_general_llms(request: Request):
    status = request.app.state.status
    available = status.get("ollama_available", [])
    general = [m for m in available if any(
        k in m for k in ["qwen", "llama", "gemma", "mistral", "mixtral", "ministral",
                          "phi", "deepseek", "yi", "internlm", "glm", "falcon",
                          "openchat", "nous", "tinyllama", "smollm", "aya", "minicpm", "rwkv"]
    )]
    return {"general_llms": general}
