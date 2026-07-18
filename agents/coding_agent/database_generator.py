import logging
from models.qwen3_coder import Qwen3Coder

logger = logging.getLogger("agents.coding.database")


class DatabaseGenerator:
    def __init__(self, model: Qwen3Coder):
        self.model = model

    async def generate_schema(self, spec: str, db_type: str = "sqlalchemy") -> str:
        prompt = (
            f"Generate {db_type} database schema for:\n\n{spec}\n\n"
            "Include tables, relationships, indexes, and constraints."
        )
        return await self.model.generate(self.model.model_key, prompt)

    async def generate_migration(self, from_schema: str, to_schema: str) -> str:
        prompt = (
            f"Generate a database migration from:\n\n{from_schema}\n\n"
            f"To:\n\n{to_schema}"
        )
        return await self.model.generate(self.model.model_key, prompt)
