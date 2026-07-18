import logging
from typing import Optional
from prompts import PromptManager

logger = logging.getLogger("agents.chief.planner")


class Planner:
    def __init__(self, prompt_manager: PromptManager):
        self.prompts = prompt_manager

    def create_plan_structure(self, request: str) -> dict:
        return {
            "overview": f"Project: {request[:100]}...",
            "phases": [
                {"name": "Architecture Design", "tasks": ["design system arch", "choose tech stack"]},
                {"name": "Core Implementation", "tasks": ["implement models", "implement APIs"]},
                {"name": "Frontend & Testing", "tasks": ["build UI", "write tests"]},
                {"name": "Deployment", "tasks": ["configure deploy", "documentation"]},
            ],
        }
