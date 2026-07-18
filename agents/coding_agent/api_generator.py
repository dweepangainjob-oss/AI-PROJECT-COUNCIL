import logging
from models.qwen3_coder import Qwen3Coder

logger = logging.getLogger("agents.coding.api_generator")


class APIGenerator:
    def __init__(self, model: Qwen3Coder):
        self.model = model

    async def generate(self, spec: str, framework: str = "fastapi") -> str:
        return await self.model.generate_api(spec, framework)

    async def generate_crud(self, entity: str, fields: list[dict]) -> str:
        spec = f"Create a CRUD API for entity '{entity}' with fields: {fields}"
        return await self.model.generate_api(spec)
