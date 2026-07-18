from models.ollama_client import OllamaClient


class Gemma3(OllamaClient):
    def __init__(self, config_path: str = "config.yaml"):
        super().__init__(config_path)
        self.model_key = "gemma3"
        self.system_prompt = (
            "You are Gemma 3, a creative design and UI/UX specialist. "
            "You excel at generating visual layouts, design systems, component trees, "
            "and user experience flows. Think in terms of aesthetics, usability, "
            "and accessibility."
        )

    async def design_ui(self, requirements: str) -> str:
        messages = self.format_messages(
            self.system_prompt,
            f"Design a user interface for the following:\n\n{requirements}\n\n"
            "Provide: layout structure, color scheme suggestions, component hierarchy, "
            "and user flow description.",
        )
        return await self.chat(self.model_key, messages, temperature=0.8)

    async def generate_component_tree(self, app_description: str) -> str:
        prompt = (
            f"For the following application, generate a React/Vue component tree:\n\n"
            f"{app_description}\n\n"
            "Show the parent-child component hierarchy with props and state."
        )
        return await self.generate(self.model_key, prompt, system_prompt=self.system_prompt)

    async def suggest_ux_flow(self, user_story: str) -> str:
        prompt = (
            f"Analyze this user story and suggest an optimal UX flow:\n\n{user_story}\n\n"
            "Include: user journey steps, screen transitions, feedback mechanisms."
        )
        return await self.generate(self.model_key, prompt, system_prompt=self.system_prompt)
