from models.nomic_embed import NomicEmbed
from models.huggingface_client import HuggingFaceClient
from prompts import PromptManager


class RAGAgent:
    def __init__(self, hf: HuggingFaceClient, prompts: PromptManager):
        self.hf = hf
        self.prompts = prompts
        self.embedder = NomicEmbed()

    async def embed(self, texts: list[str]) -> list[list[float]]:
        return await self.embedder.embed_batch(texts)
