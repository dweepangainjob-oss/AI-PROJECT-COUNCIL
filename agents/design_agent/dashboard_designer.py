import logging
from models.gemma3 import Gemma3

logger = logging.getLogger("agents.design.dashboard")


class DashboardDesigner:
    def __init__(self, model: Gemma3):
        self.model = model

    async def design(self, requirements: str) -> str:
        prompt = (
            f"Design a dashboard for:\n\n{requirements}\n\n"
            "Provide: layout, widgets, data visualization suggestions, color scheme."
        )
        return await self.model.generate(self.model.model_key, prompt)
