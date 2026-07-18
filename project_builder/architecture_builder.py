import os
from typing import Dict, List


class ArchitectureBuilder:
    def generate_structure(self, project_name: str, modules: List[str]) -> dict:
        structure = {
            project_name: {
                "src": {},
                "tests": {},
                "docs": {},
                "config": {},
                "scripts": {},
            }
        }
        for module in modules:
            structure[project_name]["src"][module] = {
                "__init__.py": "",
                f"{module}.py": "",
            }
            structure[project_name]["tests"][f"test_{module}.py"] = ""
        structure[project_name]["docs"]["README.md"] = ""
        structure[project_name]["docs"]["index.md"] = ""
        structure[project_name]["config"]["settings.json"] = ""
        structure[project_name]["config"]["logging.yaml"] = ""
        return structure

    def generate_project_tree(self, structure: dict) -> str:
        lines = []

        def _walk(subtree: dict, prefix: str = "", is_last: bool = True) -> None:
            items = list(subtree.items())
            for i, (key, value) in enumerate(items):
                is_last_item = i == len(items) - 1
                connector = "└── " if is_last_item else "├── "
                lines.append(f"{prefix}{connector}{key}")
                if isinstance(value, dict) and value:
                    extension = "    " if is_last_item else "│   "
                    _walk(value, prefix + extension, is_last_item)

        _walk(structure)
        return "\n".join(lines)
