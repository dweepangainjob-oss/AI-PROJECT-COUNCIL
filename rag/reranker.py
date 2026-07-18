from typing import List, Tuple


class Reranker:
    def __init__(self, top_k: int = 3):
        self.top_k = top_k

    def rerank(self, query: str, results: List[Tuple[str, float]]) -> List[Tuple[str, float]]:
        query_terms = set(query.lower().split())
        scored = []
        for chunk, score in results:
            chunk_terms = set(chunk.lower().split())
            overlap = len(query_terms & chunk_terms)
            combined = score + 0.1 * overlap
            scored.append((chunk, combined))
        scored.sort(key=lambda x: x[1], reverse=True)
        return scored[:self.top_k]
