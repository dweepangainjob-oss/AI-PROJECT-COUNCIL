import yaml
from typing import Any, Dict, List


class DeploymentBuilder:
    def generate_dockerfile(self, base_image: str, workdir: str, cmd: str) -> str:
        lines = [f"FROM {base_image}"]
        if workdir:
            lines.append(f"WORKDIR {workdir}")
        lines.append("COPY . .")
        lines.append(f'CMD ["{cmd}"]')
        return "\n".join(lines) + "\n"

    def generate_docker_compose(self, services: List[dict]) -> str:
        compose: Dict[str, Any] = {
            "version": "3.8",
            "services": {},
        }
        for svc in services:
            name = svc.get("name", "service")
            service_def: Dict[str, Any] = {}
            if "image" in svc:
                service_def["image"] = svc["image"]
            if "build" in svc:
                service_def["build"] = svc["build"]
            if "ports" in svc:
                service_def["ports"] = svc["ports"]
            if "environment" in svc:
                env = svc["environment"]
                if isinstance(env, dict):
                    service_def["environment"] = env
                elif isinstance(env, list):
                    service_def["environment"] = env
            if "volumes" in svc:
                service_def["volumes"] = svc["volumes"]
            if "depends_on" in svc:
                service_def["depends_on"] = svc["depends_on"]
            compose["services"][name] = service_def
        return yaml.dump(compose, sort_keys=False, default_flow_style=False)

    def generate_github_actions(self, language: str, test_cmd: str) -> str:
        normalized = language.strip().lower()
        setup_map = {
            "python": ("python", "3.x"),
            "node": ("node", "18.x"),
            "nodejs": ("node", "18.x"),
            "javascript": ("node", "18.x"),
            "js": ("node", "18.x"),
            "rust": ("rust", "stable"),
            "rs": ("rust", "stable"),
        }
        setup_name, setup_version = setup_map.get(
            normalized, ("python", "3.x")
        )
        quoted_cmd = test_cmd.replace('"', '\\"')
        return f"""name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup {setup_name}
        uses: actions/setup-{setup_name}@v5
        with:
          {setup_name}-version: '{setup_version}'
      - name: Install dependencies
        run: |
          {"npm ci" if normalized in ("node", "nodejs", "javascript", "js") else "pip install -r requirements.txt" if normalized == "python" else "cargo build"}
      - name: Run tests
        run: {quoted_cmd}
"""
