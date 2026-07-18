import logging
from models.gemma3 import Gemma3

logger = logging.getLogger("agents.design.ui")


class UIDesigner:
    def __init__(self, model: Gemma3):
        self.model = model

    async def design(self, requirements: str, framework: str = "react") -> str:
        return await self.model.design_ui(f"{requirements}\nFramework: {framework}")

    async def design_system(self, brand: str) -> str:
        prompt = f"Create a design system for brand: {brand}. Include colors, typography, spacing, components."
        return await self.model.generate(self.model.model_key, prompt)
