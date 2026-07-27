import asyncio
import json
import logging
from typing import Any, Optional
from datetime import datetime

from models.ollama_client import OllamaClient
from models.hf_client import HFClient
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
        prompts: PromptManager,
        hf_client: HFClient | None = None,
    ):
        self.ollama = ollama
        self.prompts = prompts
        self.hf_client = hf_client or HFClient()
        self.router = CouncilRouter(ollama, prompts, hf_client=self.hf_client)
        self.task_manager = TaskManager()
        self.merger = ResponseMerger()
        self.workflow_engine = WorkflowEngine(self.router)
        self.session_id: Optional[str] = None
        self.history: list[dict] = []

    async def initialize(self) -> dict:
        ollama_status = await self.ollama.check_availability()
        available = [k for k, v in ollama_status.items() if v]
        unavailable = [k for k, v in ollama_status.items() if not v]
        logger.info(f"Ollama available: {len(available)} models")
        logger.info(f"Ollama unavailable: {len(unavailable)} models")

        hf_status = await self.hf_client.check_availability()
        hf_available = [k for k, v in hf_status.items() if v]
        logger.info(f"HF available: {len(hf_available)} models")

        return {
            "ollama_available": available,
            "ollama_unavailable": unavailable,
            "hf_available": hf_available,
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
            chief_plan = await self.router.route("chief", {"request": request})
            result["plan"] = chief_plan

            agent_types = [k for k in self.router.agent_registry.keys() if k != "chief"]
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

    async def chat(self, message: str, agent: str = "chief", extra: dict | None = None) -> str:
        prompt_data = {"request": message}
        if extra:
            prompt_data.update(extra)
        return await self.router.route(agent, prompt_data)

    async def multi_agent_chat(
        self,
        message: str,
        agents: Optional[list[str]] = None,
        strategy: str = "consensus",
    ) -> dict[str, str]:
        if agents is None:
            agents = [k for k in self.router.agent_registry.keys() if k != "chief"]

        responses = {}
        for agent in agents:
            try:
                responses[agent] = await self.router.route(agent, {"request": message})
            except Exception as e:
                responses[agent] = f"[Error: {e}]"

        merged = await self.merger.merge(responses, strategy)
        responses["_merged"] = merged
        return responses

    async def merge_agent_responses(self, request_text: str, agent_feedbacks: list) -> str:
        responses = {}
        for fb in agent_feedbacks:
            if isinstance(fb, dict):
                agent_name = fb.get("agentName", "unknown")
                instruction = fb.get("instruction", "")
            else:
                agent_name = getattr(fb, "agentName", "unknown")
                instruction = getattr(fb, "instruction", "")
            try:
                agent_key = agent_name.lower().replace(" ", "_")
                resp = await self.chat(instruction, agent_key)
                responses[agent_name] = resp
            except Exception as e:
                responses[agent_name] = f"[{agent_name} error: {e}]"
        merged = await self.merger.merge(responses, "synthesize", {"request": request_text})
        return merged

    async def security_audit(self, code: str) -> str:
        return await self.router.route("security", {"request": code})

    async def query_database(self, query: str) -> str:
        return await self.router.route("database", {"request": query})

    async def generate_image(self, prompt: str) -> str:
        """Route to the image_gen agent which formulates a refined prompt and generation instructions."""
        return await self.router.route("image_gen", {"request": prompt})

    async def extract_ocr(self, image: bytes | str) -> str:
        """Route to the OCR agent for text extraction from images/documents."""
        request = "Extract all text from the provided image/document."
        if isinstance(image, str) and len(image) < 500:
            request = f"Extract all text from: {image}"
        return await self.router.route("ocr", {"request": request})

    def get_history(self) -> list[dict]:
        return self.history

    def status_summary(self) -> dict:
        return {
            "sessions": len(self.history),
            "task_summary": self.task_manager.summary(),
            "agents": list(self.router.agent_registry.keys()),
        }
