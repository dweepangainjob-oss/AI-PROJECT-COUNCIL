from models.ollama_client import OllamaClient


class Qwen3Coder(OllamaClient):
    def __init__(self, config_path: str = "config.yaml"):
        super().__init__(config_path)
        self.model_key = "qwen3_coder"
        self.system_prompt = (
            "You are Qwen3-Coder, a specialized code generation assistant. "
            "You write clean, efficient, well-structured code following best practices. "
            "You handle all major languages: Python, JavaScript, TypeScript, Rust, Go, "
            "Java, C++, and more. Always include proper error handling and type hints."
        )

    async def generate_code(
        self,
        spec: str,
        language: str = "python",
        temperature: float = 0.3,
    ) -> str:
        prompt = (
            f"Generate {language} code for the following specification:\n\n{spec}\n\n"
            "Include type hints, docstrings, and error handling where appropriate."
        )
        return await self.generate(self.model_key, prompt, system_prompt=self.system_prompt)

    async def review_code(self, code: str) -> str:
        prompt = (
            "Review the following code for bugs, inefficiencies, and style issues.\n\n"
            f"```\n{code}\n```\n\n"
            "Provide: 1) Issues found 2) Suggestions 3) Improved version if needed."
        )
        return await self.generate(self.model_key, prompt, system_prompt=self.system_prompt)

    async def generate_test(self, code: str, framework: str = "pytest") -> str:
        prompt = (
            f"Generate {framework} tests for the following code.\n\n"
            f"```\n{code}\n```\n\n"
            "Include unit tests, edge cases, and mock objects where needed."
        )
        return await self.generate(self.model_key, prompt, system_prompt=self.system_prompt)

    async def generate_api(self, spec: str, framework: str = "fastapi") -> str:
        prompt = (
            f"Generate a {framework} API based on the following specification:\n\n{spec}\n\n"
            "Include: route definitions, request/response models, validation, error handling."
        )
        return await self.generate(self.model_key, prompt, system_prompt=self.system_prompt)
