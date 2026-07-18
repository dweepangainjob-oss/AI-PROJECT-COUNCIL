import logging
from models.gemma3 import Gemma3

logger = logging.getLogger("agents.design.ux")


class UXDesigner:
    def __init__(self, model: Gemma3):
        self.model = model

    async def design_flow(self, user_story: str) -> str:
        return await self.model.suggest_ux_flow(user_story)

    async def create_user_journey(self, persona: str, goal: str) -> str:
        prompt = (
            f"Create a user journey map for persona '{persona}' "
            f"with goal '{goal}'. Include touchpoints, emotions, pain points."
        )
        return await self.model.generate(self.model.model_key, prompt)
