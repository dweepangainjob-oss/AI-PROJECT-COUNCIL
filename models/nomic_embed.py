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
            # ollama SDK >= 0.4: use client.embed() not client.embeddings()
            response = client.embed(model=self.model_name, input=text)
            # response.embeddings is a list of lists; take the first
            embeddings = getattr(response, "embeddings", None)
            if embeddings and isinstance(embeddings, list):
                return embeddings[0] if isinstance(embeddings[0], list) else embeddings
            if isinstance(response, dict):
                return response.get("embeddings", [[]])[0] or [0.0] * self.embedding_dim
            return [0.0] * self.embedding_dim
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
