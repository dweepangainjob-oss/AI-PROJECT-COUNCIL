import logging
from typing import Optional

logger = logging.getLogger("tools.document")


class DocumentTool:
    @staticmethod
    def extract_text(filepath: str) -> Optional[str]:
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                return f.read()
        except Exception as e:
            logger.error(f"Failed to read document {filepath}: {e}")
            return None

    @staticmethod
    def split_sections(text: str) -> dict[str, str]:
        sections = {}
        current_section = "main"
        current_lines = []

        for line in text.split("\n"):
            if line.startswith("#") or line.startswith("##"):
                if current_lines:
                    sections[current_section] = "\n".join(current_lines).strip()
                current_section = line.strip("# ").lower().replace(" ", "_")
                current_lines = []
            else:
                current_lines.append(line)

        if current_lines:
            sections[current_section] = "\n".join(current_lines).strip()

        return sections
