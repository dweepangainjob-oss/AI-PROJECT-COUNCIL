import logging
from models.deepseek_r1 import DeepSeekR1

logger = logging.getLogger("agents.review.performance")


class PerformanceReviewer:
    def __init__(self, model: DeepSeekR1):
        self.model = model

    async def review(self, subject: str) -> str:
        prompt = (
            f"Review performance of:\n\n{subject}\n\n"
            "Analyze: time complexity, memory usage, I/O patterns, caching, bottlenecks."
        )
        return await self.model.generate(self.model.model_key, prompt)
