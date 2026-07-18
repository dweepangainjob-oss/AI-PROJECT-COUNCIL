import logging
from pathlib import Path
from typing import Optional

logger = logging.getLogger("tools.filesystem")


class FilesystemTool:
    def __init__(self, base_path: str = "."):
        self.base = Path(base_path).resolve()

    def _resolve(self, path: str) -> Path:
        p = Path(path)
        if not p.is_absolute():
            p = self.base / p
        return p.resolve()

    def read_file(self, path: str) -> Optional[str]:
        p = self._resolve(path)
        if p.exists() and p.is_file():
            return p.read_text(encoding="utf-8")
        return None

    def write_file(self, path: str, content: str) -> bool:
        p = self._resolve(path)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(content, encoding="utf-8")
        return True

    def list_directory(self, path: str = ".") -> list[str]:
        p = self._resolve(path)
        if p.exists() and p.is_dir():
            return [str(x.relative_to(self.base)) for x in p.iterdir()]
        return []

    def exists(self, path: str) -> bool:
        return self._resolve(path).exists()

    def mkdir(self, path: str) -> bool:
        p = self._resolve(path)
        p.mkdir(parents=True, exist_ok=True)
        return True
