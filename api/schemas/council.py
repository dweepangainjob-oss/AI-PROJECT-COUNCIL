from pydantic import BaseModel
from typing import Optional

class ChatRequest(BaseModel):
    message: str
    agent: str = "master_planner"

class MultiChatRequest(BaseModel):
    message: str
    agents: Optional[list[str]] = None
    strategy: str = "consensus"

class PlanRequest(BaseModel):
    request: str
    strategy: str = "consensus"

class AgentChatRequest(BaseModel):
    message: str

class ImageRequest(BaseModel):
    prompt: str

class SecurityAuditRequest(BaseModel):
    code: str
