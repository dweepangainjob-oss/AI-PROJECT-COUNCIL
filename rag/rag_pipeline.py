from typing import List, Dict, Callable, Optional

from .document_loader import DocumentLoader
from .chunker import Chunker
from .retriever import Retriever
from .reranker import Reranker


class RAGPipeline:
    def __init__(
        self,
        embedding_func: Callable,
        chunk_size: int = 1000,
        chunk_overlap: int = 200,
        retrieve_top_k: int = 5,
        rerank_top_k: int = 3,
    ):
        self.loader = DocumentLoader()
        self.chunker = Chunker(chunk_size=chunk_size, chunk_overlap=chunk_overlap)
        self.retriever = Retriever(embedding_func=embedding_func, top_k=retrieve_top_k)
        self.reranker = Reranker(top_k=rerank_top_k)

    def query(self, query: str, documents: List[str]) -> Dict:
        chunks = self.chunker.chunk(documents)
        retrieved = self.retriever.retrieve(query, chunks)
        reranked = self.reranker.rerank(query, retrieved)
        context = "\n\n".join(chunk for chunk, _ in reranked) if reranked else ""
        return {
            "chunks": chunks,
            "retrieved": retrieved,
            "reranked": reranked,
            "context": context,
        }
