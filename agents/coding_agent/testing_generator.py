import logging
from models.qwen3_coder import Qwen3Coder

logger = logging.getLogger("agents.coding.testing")


class TestingGenerator:
    def __init__(self, model: Qwen3Coder):
        self.model = model

    async def generate_tests(self, code: str, framework: str = "pytest") -> str:
        return await self.model.generate_test(code, framework)

    async def generate_unit_tests(self, functions: list[dict]) -> str:
        spec = "\n".join(f"- {f['name']}({f.get('params', '')}) -> {f.get('returns', '')}" for f in functions)
        prompt = f"Generate unit tests for:\n{spec}"
        return await self.model.generate(self.model.model_key, prompt)
