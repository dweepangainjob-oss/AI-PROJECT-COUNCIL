import logging
from typing import Any, Optional
from models.deepseek_r1 import DeepSeekR1
from prompts import PromptManager

logger = logging.getLogger("agents.chief")


class ChiefAgent:
    def __init__(self, model: DeepSeekR1, prompt_manager: PromptManager):
        self.model = model
        self.prompts = prompt_manager

    async def plan_project(self, request: str) -> str:
        prompt = self.prompts.render("chief_planner", request=request)
        return await self.model.generate(self.model.model_key, prompt)

    async def allocate_tasks(self, plan: str) -> str:
        prompt = self.prompts.render("task_allocator", plan=plan)
        return await self.model.generate(self.model.model_key, prompt)
