from typing import List, Tuple, Callable
import numpy as np


class Retriever:
    def __init__(self, embedding_func: Callable, top_k: int = 5):
        self.embedding_func = embedding_func
        self.top_k = top_k

    def retrieve(self, query: str, chunks: List[str]) -> List[Tuple[str, float]]:
        if not chunks:
            return []

        query_emb = np.array(self.embedding_func(query))
        chunk_embs = np.array([self.embedding_func(c) for c in chunks])

        query_norm = query_emb / (np.linalg.norm(query_emb) + 1e-10)
        chunk_norms = chunk_embs / (np.linalg.norm(chunk_embs, axis=1, keepdims=True) + 1e-10)

        scores = np.dot(chunk_norms, query_norm)

        top_indices = np.argsort(scores)[::-1][:self.top_k]
        results = [(chunks[i], float(scores[i])) for i in top_indices]
        return results
