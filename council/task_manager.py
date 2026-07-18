import json
import logging
from enum import Enum
from dataclasses import dataclass, field
from typing import Any, Optional
from uuid import uuid4


logger = logging.getLogger("council.task_manager")


class TaskStatus(Enum):
    PENDING = "pending"
    ASSIGNED = "assigned"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"
    BLOCKED = "blocked"


class TaskPriority(Enum):
    LOW = 1
    MEDIUM = 2
    HIGH = 3
    CRITICAL = 4


@dataclass
class Task:
    id: str = field(default_factory=lambda: f"task_{uuid4().hex[:8]}")
    description: str = ""
    agent: str = ""
    priority: TaskPriority = TaskPriority.MEDIUM
    status: TaskStatus = TaskStatus.PENDING
    dependencies: list[str] = field(default_factory=list)
    input_data: dict[str, Any] = field(default_factory=dict)
    output_data: Optional[str] = None
    error: Optional[str] = None
    metadata: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "description": self.description,
            "agent": self.agent,
            "priority": self.priority.name,
            "status": self.status.value,
            "dependencies": self.dependencies,
            "error": self.error,
        }


class TaskManager:
    def __init__(self):
        self.tasks: dict[str, Task] = {}
        self.completed_count = 0
        self.failed_count = 0

    def create_task(
        self,
        description: str,
        agent: str = "",
        priority: TaskPriority = TaskPriority.MEDIUM,
        dependencies: Optional[list[str]] = None,
        input_data: Optional[dict] = None,
    ) -> Task:
        task = Task(
            description=description,
            agent=agent,
            priority=priority,
            dependencies=dependencies or [],
            input_data=input_data or {},
        )
        self.tasks[task.id] = task
        return task

    def get_task(self, task_id: str) -> Optional[Task]:
        return self.tasks.get(task_id)

    def update_status(self, task_id: str, status: TaskStatus, error: Optional[str] = None):
        task = self.get_task(task_id)
        if task:
            task.status = status
            task.error = error
            if status == TaskStatus.COMPLETED:
                self.completed_count += 1
            elif status == TaskStatus.FAILED:
                self.failed_count += 1

    def get_ready_tasks(self) -> list[Task]:
        ready = []
        for task in self.tasks.values():
            if task.status != TaskStatus.PENDING and task.status != TaskStatus.BLOCKED:
                continue
            deps_met = all(
                self.tasks.get(dep_id).status == TaskStatus.COMPLETED
                if self.tasks.get(dep_id)
                else True
                for dep_id in task.dependencies
            )
            if deps_met:
                task.status = TaskStatus.PENDING
                ready.append(task)
            else:
                task.status = TaskStatus.BLOCKED
        ready.sort(key=lambda t: t.priority.value, reverse=True)
        return ready

    def get_tasks_by_agent(self, agent: str) -> list[Task]:
        return [t for t in self.tasks.values() if t.agent == agent]

    def summary(self) -> dict:
        counts = {s.value: 0 for s in TaskStatus}
        for t in self.tasks.values():
            counts[t.status.value] = counts.get(t.status.value, 0) + 1
        return {
            "total": len(self.tasks),
            "by_status": counts,
            "completed": self.completed_count,
            "failed": self.failed_count,
        }

    def to_dict(self) -> list[dict]:
        return [t.to_dict() for t in self.tasks.values()]
