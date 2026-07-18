import json
import os


class ProjectMemory:
    def __init__(self, project_name: str):
        self.project_name = project_name
        self._state: dict = {}
        self._progress: list[dict] = []
        self._metadata: dict[str, object] = {}
        self._load_from_disk()

    def save_state(self, state: dict) -> None:
        self._state = state
        self._save_to_disk()

    def load_state(self) -> dict:
        return self._state

    def update_progress(self, step: str, status: str) -> None:
        self._progress.append({"step": step, "status": status})
        self._save_to_disk()

    def get_progress(self) -> list[dict]:
        return list(self._progress)

    def set_metadata(self, key: str, value: object) -> None:
        self._metadata[key] = value
        self._save_to_disk()

    def get_metadata(self, key: str) -> object | None:
        return self._metadata.get(key)

    def _get_storage_path(self) -> str:
        base = os.path.join(os.path.dirname(__file__), "data")
        os.makedirs(base, exist_ok=True)
        safe_name = self.project_name.replace(" ", "_").replace("/", "_").replace("\\", "_")
        return os.path.join(base, f"project_{safe_name}.json")

    def _save_to_disk(self) -> None:
        path = self._get_storage_path()
        try:
            with open(path, "w", encoding="utf-8") as f:
                json.dump({
                    "project_name": self.project_name,
                    "state": self._state,
                    "progress": self._progress,
                    "metadata": self._metadata,
                }, f, indent=2)
        except OSError:
            pass

    def _load_from_disk(self) -> None:
        path = self._get_storage_path()
        if not os.path.exists(path):
            return
        try:
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
            self._state = data.get("state", {})
            self._progress = data.get("progress", [])
            self._metadata = data.get("metadata", {})
        except (OSError, json.JSONDecodeError):
            pass
