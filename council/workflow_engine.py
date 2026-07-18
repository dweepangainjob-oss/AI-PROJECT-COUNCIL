import asyncio
import logging
from enum import Enum
from dataclasses import dataclass, field
from typing import Any, Optional

logger = logging.getLogger("council.workflow_engine")


class WorkflowStatus(Enum):
    CREATED = "created"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


@dataclass
class WorkflowStep:
    id: str
    agent_type: str
    prompt_data: dict[str, Any]
    depends_on: list[str] = field(default_factory=list)
    result: Optional[str] = None
    status: WorkflowStatus = WorkflowStatus.CREATED
    error: Optional[str] = None


@dataclass
class Workflow:
    id: str
    name: str
    steps: list[WorkflowStep] = field(default_factory=list)
    status: WorkflowStatus = WorkflowStatus.CREATED
    context: dict[str, Any] = field(default_factory=dict)


class WorkflowEngine:
    def __init__(self, router):
        self.router = router
        self.workflows: dict[str, Workflow] = {}
        self._results: dict[str, str] = {}

    def create_workflow(self, name: str, context: Optional[dict] = None) -> Workflow:
        import uuid
        wf = Workflow(
            id=f"wf_{uuid.uuid4().hex[:8]}",
            name=name,
            context=context or {},
        )
        self.workflows[wf.id] = wf
        return wf

    def add_step(
        self,
        workflow_id: str,
        step_id: str,
        agent_type: str,
        prompt_data: dict,
        depends_on: Optional[list[str]] = None,
    ) -> WorkflowStep:
        wf = self.workflows.get(workflow_id)
        if not wf:
            raise ValueError(f"Workflow '{workflow_id}' not found")

        step = WorkflowStep(
            id=step_id,
            agent_type=agent_type,
            prompt_data=prompt_data,
            depends_on=depends_on or [],
        )
        wf.steps.append(step)
        return step

    async def execute(self, workflow_id: str) -> dict[str, str]:
        wf = self.workflows.get(workflow_id)
        if not wf:
            raise ValueError(f"Workflow '{workflow_id}' not found")

        wf.status = WorkflowStatus.RUNNING
        results: dict[str, str] = {}

        async def run_step(step: WorkflowStep) -> str:
            try:
                logger.info(f"Executing step '{step.id}' with agent '{step.agent_type}'")
                step.status = WorkflowStatus.RUNNING
                result = await self.router.route(step.agent_type, step.prompt_data)
                step.result = result
                step.status = WorkflowStatus.COMPLETED
                results[step.id] = result
                return result
            except Exception as e:
                step.status = WorkflowStatus.FAILED
                step.error = str(e)
                logger.error(f"Step '{step.id}' failed: {e}")
                raise

        completed: set[str] = set()
        while len(completed) < len(wf.steps):
            ready = [
                s for s in wf.steps
                if s.id not in completed
                and s.status != WorkflowStatus.FAILED
                and all(dep in completed for dep in s.depends_on)
            ]

            if not ready:
                blocked = [s.id for s in wf.steps if s.id not in completed]
                wf.status = WorkflowStatus.FAILED
                raise RuntimeError(f"Workflow deadlocked. Blocked steps: {blocked}")

            tasks = [run_step(step) for step in ready]
            await asyncio.gather(*tasks)
            for step in ready:
                completed.add(step.id)

        wf.status = WorkflowStatus.COMPLETED
        self._results = results
        return results
