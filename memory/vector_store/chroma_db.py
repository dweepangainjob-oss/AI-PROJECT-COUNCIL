import typing as t
import warnings


class ChromaDB:
    def __init__(self, path: str = "memory/vector_store"):
        self.path = path
        self._client = None
        self._collections: dict[str, object] = {}
        self._initialized = False

    def _init_client(self) -> None:
        if self._initialized:
            return
        self._initialized = True
        try:
            import chromadb
            self._client = chromadb.PersistentClient(path=self.path)
        except ImportError:
            warnings.warn("chromadb not installed. Using in-memory fallback.")
            self._client = None

    def create_collection(self, name: str) -> None:
        self._init_client()
        if self._client is not None:
            try:
                self._client.create_collection(name)
                return
            except Exception:
                pass
        self._collections.setdefault(name, {"ids": [], "documents": [], "metadatas": []})

    def add_documents(
        self,
        collection: str,
        ids: t.List[str],
        documents: t.List[str],
        metadatas: t.Optional[t.List[dict]] = None,
    ) -> None:
        if collection not in self._collections:
            self.create_collection(collection)
        if metadatas is None:
            metadatas = [{} for _ in documents]
        self._init_client()
        if self._client is not None:
            try:
                col = self._client.get_or_create_collection(collection)
                col.add(ids=ids, documents=documents, metadatas=metadatas)
                return
            except Exception:
                pass
        store = self._collections[collection]
        store["ids"].extend(ids)
        store["documents"].extend(documents)
        store["metadatas"].extend(metadatas)

    def query(
        self,
        collection: str,
        query_text: str,
        n_results: int = 5,
    ) -> t.List[dict]:
        self._init_client()
        if self._client is not None:
            try:
                col = self._client.get_or_create_collection(collection)
                results = col.query(query_texts=[query_text], n_results=n_results)
                output = []
                for i in range(len(results["ids"][0])):
                    output.append({
                        "id": results["ids"][0][i],
                        "document": results["documents"][0][i],
                        "metadata": results["metadatas"][0][i] if results.get("metadatas") else {},
                        "distance": results["distances"][0][i] if results.get("distances") else 0.0,
                    })
                return output
            except Exception:
                pass
        store = self._collections.get(collection)
        if not store:
            return []
        query_lower = query_text.lower()
        scored = []
        for i, doc in enumerate(store["documents"]):
            score = sum(1 for word in query_lower.split() if word in doc.lower())
            scored.append((score, i))
        scored.sort(key=lambda x: -x[0])
        output = []
        for score, idx in scored[:n_results]:
            output.append({
                "id": store["ids"][idx],
                "document": store["documents"][idx],
                "metadata": store["metadatas"][idx],
                "distance": 1.0 / (score + 1),
            })
        return output

    def delete_collection(self, name: str) -> None:
        self._init_client()
        if self._client is not None:
            try:
                self._client.delete_collection(name)
                return
            except Exception:
                pass
        self._collections.pop(name, None)
