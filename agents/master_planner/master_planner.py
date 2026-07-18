from models.deepseek_r1 import DeepSeekR1
from prompts import PromptManager


class MasterPlannerAgent:
    def __init__(self, model: DeepSeekR1, prompts: PromptManager):
        self.model = model
        self.prompts = prompts

    async def plan(self, request: str) -> str:
        prompt = self.prompts.render("master_planner", request=request)
        return await self.model.generate(self.model.model_key, prompt)
