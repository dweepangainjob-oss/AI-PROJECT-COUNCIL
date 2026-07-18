import logging
from typing import Optional
from models.qwen3_coder import Qwen3Coder
from prompts import PromptManager

logger = logging.getLogger("agents.coding.coder")


class CoderAgent:
    def __init__(self, model: Qwen3Coder, prompt_manager: PromptManager):
        self.model = model
        self.prompts = prompt_manager

    async def generate_code(
        self,
        requirements: str,
        language: str = "python",
        framework: str = "",
    ) -> str:
        return await self.model.generate_code(requirements, language)

    async def generate_api(
        self,
        spec: str,
        framework: str = "fastapi",
    ) -> str:
        return await self.model.generate_api(spec, framework)

    async def generate_test(self, code: str, framework: str = "pytest") -> str:
        return await self.model.generate_test(code, framework)

    async def review_code(self, code: str) -> str:
        return await self.model.review_code(code)
