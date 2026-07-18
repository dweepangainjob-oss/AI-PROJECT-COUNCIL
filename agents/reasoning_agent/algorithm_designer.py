import logging
from models.deepseek_r1 import DeepSeekR1

logger = logging.getLogger("agents.reasoning.algorithm")


class AlgorithmDesigner:
    def __init__(self, model: DeepSeekR1):
        self.model = model

    async def design(self, problem: str, constraints: str = "") -> str:
        prompt = (
            f"Design an algorithm for:\n\n{problem}\n\n"
            f"Constraints: {constraints}\n\n"
            "Provide: approach, pseudocode, complexity analysis, edge cases."
        )
        return await self.model.generate(self.model.model_key, prompt)
