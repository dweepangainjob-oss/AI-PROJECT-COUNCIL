import logging
from typing import Any
from prompts import PromptManager

logger = logging.getLogger("agents.chief.task_allocator")


class TaskAllocator:
    def __init__(self, prompt_manager: PromptManager):
        self.prompts = prompt_manager
        self.agent_capabilities = {
            "coding": "code generation, API dev, backend, frontend, tests, database",
            "design": "UI/UX design, layouts, component trees, user flows, wireframes",
            "reasoning": "architecture analysis, algorithm design, optimization, risk analysis",
            "review": "code review, doc review, security audit, performance review",
        }

    def allocate(self, plan: str) -> list[dict[str, Any]]:
        tasks = [
            {
                "id": "arch_001",
                "agent": "reasoning",
                "description": "Design system architecture",
                "depends_on": [],
            },
            {
                "id": "code_001",
                "agent": "coding",
                "description": "Implement core modules",
                "depends_on": ["arch_001"],
            },
            {
                "id": "design_001",
                "agent": "design",
                "description": "Design user interface",
                "depends_on": ["arch_001"],
            },
            {
                "id": "review_001",
                "agent": "review",
                "description": "Review code and security",
                "depends_on": ["code_001", "design_001"],
            },
        ]
        return tasks
