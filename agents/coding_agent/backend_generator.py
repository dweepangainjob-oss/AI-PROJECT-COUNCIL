import logging
from models.qwen3_coder import Qwen3Coder

logger = logging.getLogger("agents.coding.backend")


class BackendGenerator:
    def __init__(self, model: Qwen3Coder):
        self.model = model

    async def generate(self, spec: str, framework: str = "fastapi") -> str:
        return await self.model.generate_code(spec, "python")
