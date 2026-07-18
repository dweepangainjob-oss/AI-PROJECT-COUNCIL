import logging
from models.gemma3 import Gemma3

logger = logging.getLogger("agents.design.gemma")


class GemmaAgent:
    def __init__(self, model: Gemma3):
        self.model = model

    async def design_ui(self, requirements: str) -> str:
        return await self.model.design_ui(requirements)

    async def generate_component_tree(self, app_description: str) -> str:
        return await self.model.generate_component_tree(app_description)

    async def suggest_ux_flow(self, user_story: str) -> str:
        return await self.model.suggest_ux_flow(user_story)
