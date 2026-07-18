from models.qwen3_coder import Qwen3Coder
from prompts import PromptManager


class TestingAgent:
    def __init__(self, model: Qwen3Coder, prompts: PromptManager):
        self.model = model
        self.prompts = prompts

    async def generate_tests(self, code: str, framework: str = "pytest") -> str:
        return await self.model.generate_test(code, framework)
