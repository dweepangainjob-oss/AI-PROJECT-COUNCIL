import typing as t
from .nomic_embed import NomicEmbed


class EmbeddingPipeline:
    def __init__(self):
        self._backend = NomicEmbed()
        self._fallback_active = False
        self._tested = False

    def _ensure_backend(self) -> None:
        if self._tested:
            return
        self._tested = True
        result = self._backend.embed("test")
        if result is None:
            self._fallback_active = True

    def embed(self, text: str) -> t.List[float]:
        self._ensure_backend()
        if self._fallback_active:
            return self._fallback_embed(text)
        result = self._backend.embed(text)
        if result is None:
            return self._fallback_embed(text)
        return result

    def embed_batch(self, texts: t.List[str]) -> t.List[t.List[float]]:
        self._ensure_backend()
        if self._fallback_active:
            return [self._fallback_embed(t) for t in texts]
        results = self._backend.embed_batch(texts)
        return [
            r if r is not None else self._fallback_embed(t)
            for r, t in zip(results, texts)
        ]

    @staticmethod
    def _fallback_embed(text: str) -> t.List[float]:
        import hashlib
        h = hashlib.sha256(text.encode("utf-8")).digest()
        scale = 1.0 / 255.0
        return [b * scale for b in h]
