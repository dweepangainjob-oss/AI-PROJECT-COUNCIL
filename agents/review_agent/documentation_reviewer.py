import logging
from models.qwen3_manager import Qwen3Manager

logger = logging.getLogger("agents.review.documentation")


class DocumentationReviewer:
    def __init__(self, model: Qwen3Manager):
        self.model = model

    async def review(self, docs: str) -> str:
        return await self.model.review_documentation(docs)

    async def generate(self, project: str, content: str) -> str:
        prompt = (
            f"Generate documentation for project '{project}':\n\n{content}\n\n"
            "Include: README, API docs, architecture guide, deployment guide."
        )
        return await self.model.generate(self.model.model_key, prompt)
