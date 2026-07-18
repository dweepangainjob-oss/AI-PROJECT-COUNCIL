import logging
from models.qwen3_coder import Qwen3Coder

logger = logging.getLogger("agents.coding.bugfixer")


class BugFixer:
    def __init__(self, model: Qwen3Coder):
        self.model = model

    async def fix_bug(self, code: str, error: str) -> str:
        prompt = (
            f"The following code has a bug:\n\n```\n{code}\n```\n\n"
            f"Error: {error}\n\n"
            "Fix the bug and return the corrected code."
        )
        return await self.model.generate(self.model.model_key, prompt)

    async def analyze_bug(self, code: str, behavior: str) -> str:
        prompt = (
            f"Code:\n```\n{code}\n```\n\n"
            f"Problem: {behavior}\n\n"
            "Identify the root cause and suggest a fix."
        )
        return await self.model.generate(self.model.model_key, prompt)
