import logging
from models.qwen3_coder import Qwen3Coder

logger = logging.getLogger("agents.coding.frontend")


class FrontendGenerator:
    def __init__(self, model: Qwen3Coder):
        self.model = model

    async def generate_component(self, spec: str, framework: str = "react") -> str:
        prompt = f"Generate a {framework} component for: {spec}"
        return await self.model.generate(self.model.model_key, prompt)

    async def generate_page(self, spec: str, framework: str = "react") -> str:
        prompt = f"Generate a {framework} page with full layout for: {spec}"
        return await self.model.generate(self.model.model_key, prompt)
