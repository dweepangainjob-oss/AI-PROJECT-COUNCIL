from models.cybersecurity_model import CybersecurityModel
from prompts import PromptManager


class CybersecurityAgent:
    def __init__(self, model: CybersecurityModel, prompts: PromptManager):
        self.model = model
        self.prompts = prompts

    async def audit(self, target: str) -> str:
        return await self.model.security_audit(target)

    async def analyze_code(self, code: str) -> str:
        return await self.model.analyze_vulnerability(code)
