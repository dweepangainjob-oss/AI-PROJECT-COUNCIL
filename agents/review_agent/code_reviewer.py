import logging
from models.qwen3_manager import Qwen3Manager

logger = logging.getLogger("agents.review.code")


class CodeReviewer:
    def __init__(self, model: Qwen3Manager):
        self.model = model

    async def review(self, code: str) -> str:
        prompt = (
            f"Review the following code:\n\n```\n{code}\n```\n\n"
            "Check: correctness, security, performance, style, error handling."
        )
        return await self.model.generate(self.model.model_key, prompt)

    async def review_with_checks(self, code: str, checks: list[str]) -> str:
        check_list = "\n".join(f"- [ ] {c}" for c in checks)
        prompt = (
            f"Review the following code:\n\n```\n{code}\n```\n\nChecklist:\n{check_list}"
        )
        return await self.model.generate(self.model.model_key, prompt)
