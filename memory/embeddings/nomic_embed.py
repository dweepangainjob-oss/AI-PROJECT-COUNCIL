import json
import typing as t
from urllib import request, error


class NomicEmbed:
    def __init__(self, base_url: str = "http://localhost:11434", model: str = "nomic-embed-text"):
        self.base_url = base_url.rstrip("/")
        self.model = model

    def embed(self, text: str) -> t.Optional[t.List[float]]:
        payload = json.dumps({"model": self.model, "prompt": text}).encode("utf-8")
        req = request.Request(
            f"{self.base_url}/api/embeddings",
            data=payload,
            headers={"Content-Type": "application/json"},
        )
        try:
            with request.urlopen(req, timeout=30) as resp:
                result = json.loads(resp.read().decode("utf-8"))
                return result.get("embedding")
        except (error.URLError, error.HTTPError, OSError, json.JSONDecodeError):
            return None

    def embed_batch(self, texts: t.List[str]) -> t.List[t.Optional[t.List[float]]]:
        return [self.embed(t) for t in texts]
