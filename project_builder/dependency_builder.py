import json
import textwrap
from typing import Dict, List


class DependencyBuilder:
    REQUIREMENTS_TEMPLATE = "{name}=={version}"
    PACKAGE_JSON_TEMPLATE = """{{
  "name": "{name}",
  "version": "0.1.0",
  "private": true,
  "dependencies": {deps}
}}"""
    CARGO_TEMPLATE = """[package]
name = "{name}"
version = "0.1.0"
edition = "2021"

[dependencies]
{deps}
"""

    def generate_requirements(self, language: str, deps: List[str]) -> str:
        normalized = language.strip().lower()
        if normalized in ("python", "py"):
            return self._generate_python(deps)
        elif normalized in ("node", "nodejs", "javascript", "js"):
            return self._generate_node(deps)
        elif normalized in ("rust", "rs"):
            return self._generate_rust(deps)
        else:
            raise ValueError(f"Unsupported language: {language}")

    def detect_language_from_deps(self, deps: List[str]) -> str:
        python_keywords = {"flask", "django", "numpy", "pandas", "requests",
                          "scipy", "sqlalchemy", "pytest", "fastapi", "click",
                          "torch", "tensorflow", "transformers"}
        node_keywords = {"express", "react", "lodash", "axios", "vue", "next",
                        "webpack", "babel", "eslint", "prettier", "typescript",
                        "angular"}
        rust_keywords = {"serde", "tokio", "actix", "axum", "clap", "regex",
                         "rand", "reqwest", "tracing", "anyhow", "thiserror"}

        dep_set = {dep.split("==")[0].split(">=")[0].split("<")[0].strip().lower()
                   for dep in deps}

        scores: Dict[str, int] = {"python": 0, "node": 0, "rust": 0}
        for dep in dep_set:
            if dep in python_keywords:
                scores["python"] += 1
            if dep in node_keywords:
                scores["node"] += 1
            if dep in rust_keywords:
                scores["rust"] += 1

        if scores["python"] >= scores["node"] and scores["python"] >= scores["rust"]:
            return "python"
        elif scores["node"] >= scores["python"] and scores["node"] >= scores["rust"]:
            return "node"
        else:
            return "rust"

    def _generate_python(self, deps: List[str]) -> str:
        lines: List[str] = []
        for dep in deps:
            if "==" in dep or ">=" in dep or "<=" in dep or "~=" in dep or "!=" in dep:
                lines.append(dep)
            else:
                lines.append(f"{dep}>=0.1.0")
        return "\n".join(lines) + "\n"

    def _generate_node(self, deps: List[str]) -> str:
        dep_dict: Dict[str, str] = {}
        for dep in deps:
            if "@" in dep:
                parts = dep.rsplit("@", 1)
                dep_dict[parts[0]] = parts[1]
            else:
                dep_dict[dep] = "^0.1.0"
        return self.PACKAGE_JSON_TEMPLATE.format(
            name="my-project",
            deps=json.dumps(dep_dict, indent=2)
        )

    def _generate_rust(self, deps: List[str]) -> str:
        dep_lines: List[str] = []
        for dep in deps:
            if " " in dep:
                dep_lines.append(dep)
            else:
                dep_lines.append(f'{dep} = "0.1.0"')
        return self.CARGO_TEMPLATE.format(
            name="my_project",
            deps="\n".join(dep_lines)
        )
