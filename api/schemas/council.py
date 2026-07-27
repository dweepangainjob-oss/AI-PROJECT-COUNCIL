from pydantic import BaseModel, model_validator
from typing import Optional


class ChatRequest(BaseModel):
    model_config = {"populate_by_name": True}

    message: str = ""
    agent: str = "chief"
    request: Optional[str] = None
    agentId: Optional[str] = None
    systemPrompt: Optional[str] = None
    history: Optional[list] = None

    @model_validator(mode="before")
    @classmethod
    def map_fields(cls, data):
        if isinstance(data, dict):
            if "request" in data and "message" not in data:
                data["message"] = data.pop("request")
            if "agentId" in data and "agent" not in data:
                data["agent"] = data.pop("agentId")
        return data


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


class OCRRequest(BaseModel):
    image: bytes


class DatabaseRequest(BaseModel):
    query: str


class MergeAgentFeedback(BaseModel):
    agentName: str
    taskTitle: str
    instruction: str


class MergeRequest(BaseModel):
    request: str
    agentFeedbacks: list[MergeAgentFeedback]
