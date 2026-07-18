from models.ollama_client import OllamaClient


class Qwen3Manager(OllamaClient):
    def __init__(self, config_path: str = "config.yaml"):
        super().__init__(config_path)
        self.model_key = "qwen3"
        self.system_prompt = (
            "You are Qwen3, a versatile general-purpose assistant. "
            "You handle diverse tasks: planning, analysis, documentation, "
            "review, and general problem-solving. You are thorough and precise."
        )

    async def plan_project(self, request: str) -> str:
        prompt = (
            "Create a detailed project plan for the following request:\n\n"
            f"{request}\n\n"
            "Include: objectives, milestones, timeline, resource requirements, "
            "and success criteria."
        )
        return await self.generate(self.model_key, prompt, system_prompt=self.system_prompt)

    async def generate_docs(self, specification: str) -> str:
        prompt = (
            "Generate comprehensive documentation for the following:\n\n"
            f"{specification}\n\n"
            "Include: overview, setup guide, API reference, usage examples."
        )
        return await self.generate(self.model_key, prompt, system_prompt=self.system_prompt)

    async def review_documentation(self, docs: str) -> str:
        prompt = (
            "Review the following documentation for clarity, completeness, "
            "and correctness:\n\n{docs}\n\n"
            "List improvements and missing sections."
        )
        return await self.generate(self.model_key, prompt, system_prompt=self.system_prompt)
