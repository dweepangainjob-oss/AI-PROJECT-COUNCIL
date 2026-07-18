import logging
from models.gemma3 import Gemma3

logger = logging.getLogger("agents.design.mobile")


class MobileDesigner:
    def __init__(self, model: Gemma3):
        self.model = model

    async def design(self, requirements: str, platform: str = "ios") -> str:
        prompt = (
            f"Design a {platform} mobile app for:\n\n{requirements}\n\n"
            "Provide: navigation pattern, screen layouts, gesture interactions, component library."
        )
        return await self.model.generate(self.model.model_key, prompt)
