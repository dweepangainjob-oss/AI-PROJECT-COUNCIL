from models.ollama_client import OllamaClient


class DeepSeekR1(OllamaClient):
    def __init__(self, config_path: str = "config.yaml"):
        super().__init__(config_path)
        self.model_key = "deepseek_r1"
        self.system_prompt = (
            "You are DeepSeek-R1, a reasoning-specialized AI. "
            "You excel at step-by-step logical reasoning, mathematical analysis, "
            "and solving complex problems through chain-of-thought thinking. "
            "Always show your reasoning process clearly."
        )

    async def reason(
        self,
        problem: str,
        temperature: float = 0.5,
        stream: bool = False,
    ) -> str:
        messages = self.format_messages(self.system_prompt, problem)
        result = await self.chat(self.model_key, messages, stream=stream, temperature=temperature)
        if stream:
            return result
        return result if isinstance(result, str) else ""

    async def analyze_architecture(self, requirements: str) -> str:
        prompt = (
            "Analyze the following project requirements and propose a system architecture. "
            "Consider scalability, maintainability, and best practices.\n\n"
            f"Requirements:\n{requirements}"
        )
        return await self.reason(prompt, temperature=0.4)

    async def evaluate_risk(self, plan: str) -> str:
        prompt = (
            "Review the following project plan and identify potential risks, "
            "bottlenecks, and failure modes. Suggest mitigations.\n\n"
            f"Plan:\n{plan}"
        )
        return await self.reason(prompt, temperature=0.5)
