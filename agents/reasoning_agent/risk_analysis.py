import logging
from models.deepseek_r1 import DeepSeekR1

logger = logging.getLogger("agents.reasoning.risk")


class RiskAnalysis:
    def __init__(self, model: DeepSeekR1):
        self.model = model

    async def analyze(self, project: str, plan: str = "") -> str:
        prompt = (
            f"Analyze risks for project:\n\n{project}\n\n"
            f"Plan: {plan}\n\n"
            "Identify: technical risks, schedule risks, resource risks, mitigations."
        )
        return await self.model.generate(self.model.model_key, prompt)
