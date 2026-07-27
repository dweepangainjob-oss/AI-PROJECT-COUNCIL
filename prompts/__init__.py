from pathlib import Path
from typing import Optional


class _SafeDict(dict):
    """Return empty string for missing template keys instead of raising KeyError."""

    def __missing__(self, key: str) -> str:
        return ""


class PromptManager:
    def __init__(self, prompts_dir: str = "prompts"):
        self.prompts_dir = Path(prompts_dir)
        self.cache: dict[str, str] = {}

    def load(self, name: str) -> Optional[str]:
        if name in self.cache:
            return self.cache[name]

        path = self.prompts_dir / f"{name}.txt"
        if path.exists():
            content = path.read_text(encoding="utf-8")
            self.cache[name] = content
            return content
        return None

    def render(self, name: str, **kwargs) -> str:
        template = self.load(name)
        if template is None:
            return f"Prompt template '{name}' not found."
        # Use format_map with a safe dict so extra or missing keys never crash
        return template.format_map(_SafeDict(**kwargs))
