import os
from typing import Dict, List


class ModuleBuilder:
    def create_module(self, path: str, name: str, content: str) -> bool:
        filepath = os.path.join(path, name)
        try:
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            with open(filepath, "w", encoding="utf-8") as f:
                f.write(content)
            return True
        except OSError:
            return False

    def create_package(self, path: str, name: str, submodules: List[dict]) -> bool:
        pkg_path = os.path.join(path, name)
        try:
            os.makedirs(pkg_path, exist_ok=True)
            init_lines: List[str] = []
            for sub in submodules:
                sub_name = sub.get("name", "")
                sub_content = sub.get("content", "")
                sub_path = os.path.join(pkg_path, sub_name)
                with open(sub_path, "w", encoding="utf-8") as f:
                    f.write(sub_content)
                mod_name = sub_name.replace(".py", "")
                if sub_name.endswith(".py"):
                    init_lines.append(f"from .{mod_name} import *")
            init_content = "\n".join(init_lines)
            if init_content:
                init_content += "\n"
            init_path = os.path.join(pkg_path, "__init__.py")
            with open(init_path, "w", encoding="utf-8") as f:
                f.write(init_content)
            return True
        except OSError:
            return False

    def scaffold_from_structure(self, structure: dict) -> bool:
        try:
            self._scaffold_recursive(structure, os.getcwd())
            return True
        except OSError:
            return False

    def _scaffold_recursive(self, node: dict, current_path: str) -> None:
        for name, value in node.items():
            item_path = os.path.join(current_path, name)
            if isinstance(value, dict):
                if not value:
                    os.makedirs(item_path, exist_ok=True)
                else:
                    has_only_strings = all(
                        isinstance(v, str) for v in value.values()
                    )
                    all_files = all(
                        "." in k or not isinstance(v, dict)
                        for k, v in value.items()
                    )
                    if has_only_strings and all_files:
                        os.makedirs(current_path, exist_ok=True)
                        for fname, fcontent in value.items():
                            fpath = os.path.join(current_path, fname)
                            with open(fpath, "w", encoding="utf-8") as f:
                                f.write(fcontent)
                    else:
                        os.makedirs(item_path, exist_ok=True)
                        self._scaffold_recursive(value, item_path)
            elif isinstance(value, str):
                os.makedirs(current_path, exist_ok=True)
                with open(item_path, "w", encoding="utf-8") as f:
                    f.write(value)
