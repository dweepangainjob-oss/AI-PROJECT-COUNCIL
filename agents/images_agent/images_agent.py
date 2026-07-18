from models.image_gen_model import ImageGenModel
from prompts import PromptManager


class ImagesAgent:
    def __init__(self, model: ImageGenModel, prompts: PromptManager):
        self.model = model
        self.prompts = prompts

    async def generate(self, prompt: str, model_key: str = "flux_1_dev") -> str:
        path = await self.model.generate(prompt, model_key)
        return path or "Image generation failed"
