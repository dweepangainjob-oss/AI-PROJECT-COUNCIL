import logging
from models.deepseek_r1 import DeepSeekR1

logger = logging.getLogger("agents.reasoning.architecture")


class ArchitectureAgent:
    def __init__(self, model: DeepSeekR1):
        self.model = model

    async def design(self, requirements: str, constraints: str = "") -> str:
        return await self.model.analyze_architecture(
            f"{requirements}\nConstraints: {constraints}"
        )

    async def review_architecture(self, architecture: str) -> str:
        prompt = f"Review the following architecture for issues:\n\n{architecture}"
        return await self.model.generate(self.model.model_key, prompt)
