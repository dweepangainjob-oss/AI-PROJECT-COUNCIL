import logging
from models.qwen3_manager import Qwen3Manager

logger = logging.getLogger("agents.review.security")


class SecurityReviewer:
    def __init__(self, model: Qwen3Manager):
        self.model = model

    async def review(self, target: str) -> str:
        prompt = (
            f"Perform a security audit of:\n\n{target}\n\n"
            "Check: injection risks, auth flaws, data exposure, dependency vulns, config security."
        )
        return await self.model.generate(self.model.model_key, prompt)
