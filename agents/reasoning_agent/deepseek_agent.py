import logging
from models.deepseek_r1 import DeepSeekR1

logger = logging.getLogger("agents.reasoning.deepseek")


class DeepSeekAgent:
    def __init__(self, model: DeepSeekR1):
        self.model = model

    async def reason(self, problem: str) -> str:
        return await self.model.reason(problem)

    async def analyze_architecture(self, requirements: str) -> str:
        return await self.model.analyze_architecture(requirements)

    async def evaluate_risk(self, plan: str) -> str:
        return await self.model.evaluate_risk(plan)
