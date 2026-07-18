import asyncio
import json
import logging
from typing import Any, Optional
from datetime import datetime

from models.ollama_client import OllamaClient
from models.huggingface_client import HuggingFaceClient
from prompts import PromptManager
from council.task_manager import TaskManager, TaskStatus, TaskPriority
from council.council_router import CouncilRouter
from council.response_merger import ResponseMerger
from council.workflow_engine import WorkflowEngine

logger = logging.getLogger("council.orchestrator")


class Orchestrator:
    def __init__(
        self,
        ollama: OllamaClient,
        hf: HuggingFaceClient,
        prompts: PromptManager,
    ):
        self.ollama = ollama
        self.hf = hf
        self.prompts = prompts
        self.router = CouncilRouter(ollama, hf, prompts)
        self.task_manager = TaskManager()
        self.merger = ResponseMerger()
        self.workflow_engine = WorkflowEngine(self.router)
        self.session_id: Optional[str] = None
        self.history: list[dict] = []

    async def initialize(self) -> dict:
        status = await self.ollama.check_availability()
        available = [k for k, v in status.items() if v]
        unavailable = [k for k, v in status.items() if not v]
        logger.info(f"Ollama available: {available}")
        logger.info(f"Ollama unavailable: {unavailable}")

        hf_models = list(self.hf.models.keys())
        logger.info(f"HF models configured: {hf_models}")

        return {
            "ollama_available": available,
            "ollama_unavailable": unavailable,
            "hf_models": hf_models,
            "agents": list(self.router.agent_registry.keys()),
        }

    async def process_request(self, request: str, strategy: str = "consensus") -> dict:
        session = datetime.now().isoformat()
        self.session_id = session
        result = {
            "session": session,
            "request": request,
            "plan": None,
            "responses": {},
            "final_output": None,
            "status": "started",
        }

        try:
            plan = await self.router.route("master_planner", {"request": request})
            result["plan"] = plan

            agent_types = list(self.router.agent_registry.keys())
            responses = {}

            for agent in agent_types:
                try:
                    resp = await self.router.route(agent, {"request": request})
                    responses[agent] = resp
                except Exception as e:
                    responses[agent] = f"[{agent} error: {e}]"
                    logger.warning(f"Agent {agent} failed: {e}")

            result["responses"] = responses
            merged = await self.merger.merge(responses, strategy)
            result["final_output"] = merged
            result["status"] = "completed"

        except Exception as e:
            logger.error(f"Failed: {e}", exc_info=True)
            result["status"] = "failed"
            result["error"] = str(e)

        self.history.append(result)
        return result

    async def chat(self, message: str, agent: str = "master_planner") -> str:
        return await self.router.route(agent, {"request": message})

    async def multi_agent_chat(
        self,
        message: str,
        agents: Optional[list[str]] = None,
        strategy: str = "consensus",
    ) -> dict[str, str]:
        if agents is None:
            agents = list(self.router.agent_registry.keys())

        responses = {}
        for agent in agents:
            try:
                responses[agent] = await self.router.route(agent, {"request": message})
            except Exception as e:
                responses[agent] = f"[Error: {e}]"

        merged = await self.merger.merge(responses, strategy)
        responses["_merged"] = merged
        return responses

    async def generate_image(self, prompt: str) -> str:
        return await self.router.route("images", {"request": prompt})

    async def transcribe_audio(self, audio_data: bytes) -> str:
        return await self.router.route("voice", {"audio_data": audio_data})

    async def security_audit(self, code: str) -> str:
        return await self.router.route("cybersecurity", {"code": code})

    async def analyze_image(self, image_data: bytes) -> str:
        return await self.router.route("uiux", {"image_data": image_data})

    def get_history(self) -> list[dict]:
        return self.history

    def status_summary(self) -> dict:
        return {
            "sessions": len(self.history),
            "task_summary": self.task_manager.summary(),
            "agents": list(self.router.agent_registry.keys()),
        }
