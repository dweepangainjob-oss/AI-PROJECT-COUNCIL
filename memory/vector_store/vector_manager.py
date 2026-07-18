import typing as t
from .chroma_db import ChromaDB


class VectorManager:
    def __init__(self, store_type: str = "chromadb"):
        self.store_type = store_type
        self._backends: dict[str, ChromaDB] = {}

    def _get_store(self, collection: str) -> ChromaDB:
        if collection not in self._backends:
            self._backends[collection] = ChromaDB()
            self._backends[collection].create_collection(collection)
        return self._backends[collection]

    def store(
        self,
        collection: str,
        documents: t.List[str],
        metadatas: t.Optional[t.List[dict]] = None,
    ) -> None:
        store = self._get_store(collection)
        ids = [f"doc_{i}" for i in range(len(documents))]
        store.add_documents(collection, ids, documents, metadatas)

    def search(
        self,
        collection: str,
        query: str,
        top_k: int = 5,
    ) -> t.List[dict]:
        store = self._get_store(collection)
        return store.query(collection, query, n_results=top_k)

    def list_collections(self) -> t.List[str]:
        return list(self._backends.keys())
