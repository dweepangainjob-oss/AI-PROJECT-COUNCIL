import json
import os


class LongTermMemory:
    def __init__(self, enabled: bool = True, summarization_threshold: int = 20):
        self.enabled = enabled
        self.summarization_threshold = summarization_threshold
        self._store: dict[str, dict] = {}
        self._key_order: list[str] = []
        self._summary: str = ""

    def remember(self, key: str, data: dict) -> None:
        if not self.enabled:
            return
        self._store[key] = data
        if key not in self._key_order:
            self._key_order.append(key)
        if len(self._store) >= self.summarization_threshold:
            self._generate_summary()

    def recall(self, key: str) -> dict | None:
        return self._store.get(key)

    def get_summary(self) -> str:
        return self._summary

    def _generate_summary(self) -> None:
        if not self._store:
            self._summary = ""
            return
        keys = list(self._store.keys())
        sample = ", ".join(keys[:10])
        total = len(self._store)
        self._summary = f"Memory contains {total} entries. Recent keys include: {sample}."

    def store(self, key: str, data: dict) -> None:
        self._store[key] = data
        if key not in self._key_order:
            self._key_order.append(key)
        self._save_to_disk()

    def load(self, key: str) -> dict | None:
        data = self._store.get(key)
        if data is None:
            self._load_from_disk()
            data = self._store.get(key)
        return data

    def _get_storage_path(self) -> str:
        base = os.path.join(os.path.dirname(__file__), "data")
        os.makedirs(base, exist_ok=True)
        return os.path.join(base, "long_term_memory.json")

    def _save_to_disk(self) -> None:
        path = self._get_storage_path()
        try:
            with open(path, "w", encoding="utf-8") as f:
                json.dump({"entries": self._store, "key_order": self._key_order}, f, indent=2)
        except OSError:
            pass

    def _load_from_disk(self) -> None:
        path = self._get_storage_path()
        if not os.path.exists(path):
            return
        try:
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
            self._store = data.get("entries", {})
            self._key_order = data.get("key_order", [])
        except (OSError, json.JSONDecodeError):
            pass
