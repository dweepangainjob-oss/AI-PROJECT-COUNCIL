from models.ollama_client import OllamaClient


class NomicEmbed(OllamaClient):
    def __init__(self, config_path: str = "config.yaml"):
        super().__init__(config_path)
        self.model_name = "nomic-embed-text"
        self.embedding_dim = 768

    async def embed(self, text: str) -> list[float]:
        if not text.strip():
            return [0.0] * self.embedding_dim
        try:
            client = self._get_client()
            response = client.embeddings(model=self.model_name, prompt=text)
            return response.get("embedding", [0.0] * self.embedding_dim)
        except Exception as e:
            raise RuntimeError(f"Embedding failed: {e}")

    async def embed_batch(self, texts: list[str]) -> list[list[float]]:
        results = []
        for t in texts:
            emb = await self.embed(t)
            results.append(emb)
        return results

    def cosine_similarity(self, a: list[float], b: list[float]) -> float:
        dot = sum(x * y for x, y in zip(a, b))
        norm_a = sum(x * x for x in a) ** 0.5
        norm_b = sum(x * x for x in b) ** 0.5
        if norm_a == 0 or norm_b == 0:
            return 0.0
        return dot / (norm_a * norm_b)
