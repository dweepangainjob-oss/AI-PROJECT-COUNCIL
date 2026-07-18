import logging
from models.deepseek_r1 import DeepSeekR1

logger = logging.getLogger("agents.reasoning.optimization")


class OptimizationAgent:
    def __init__(self, model: DeepSeekR1):
        self.model = model

    async def optimize(self, code: str, focus: str = "performance") -> str:
        prompt = (
            f"Optimize the following code for {focus}:\n\n```\n{code}\n```\n\n"
            "Provide: analysis, optimizations, optimized code."
        )
        return await self.model.generate(self.model.model_key, prompt)
