from models.huggingface_client import HuggingFaceClient
from models.ollama_client import OllamaClient


class CybersecurityModel:
    def __init__(self, ollama: OllamaClient, hf: HuggingFaceClient):
        self.ollama = ollama
        self.hf = hf
        self.system_prompt = (
            "You are a cybersecurity expert. Analyze code, infrastructure, and systems "
            "for vulnerabilities, threats, and security best practices. "
            "You specialize in penetration testing, threat modeling, and secure code review."
        )

    async def analyze_vulnerability(self, code: str) -> str:
        prompt = (
            f"Analyze the following code for security vulnerabilities:\n\n```\n{code}\n```\n\n"
            "Identify: injection flaws, auth issues, data exposure, crypto weaknesses, "
            "logic flaws. Rate severity and suggest fixes."
        )
        messages = OllamaClient.format_messages(self.system_prompt, prompt)
        try:
            return await self.ollama.chat("white_rabbit", messages)
        except Exception:
            return await self.hf.query_text("white_rabbit", prompt)

    async def threat_model(self, architecture: str) -> str:
        prompt = (
            f"Create a threat model for the following architecture:\n\n{architecture}\n\n"
            "Use STRIDE methodology. Identify threats, attack vectors, and mitigations."
        )
        messages = OllamaClient.format_messages(self.system_prompt, prompt)
        try:
            return await self.ollama.chat("white_rabbit", messages)
        except Exception:
            return await self.hf.query_text("white_rabbit", prompt)

    async def security_audit(self, target: str, context: str = "") -> str:
        prompt = (
            f"Perform a comprehensive security audit of:\n{target}\n\n"
            f"Context: {context}\n\n"
            "Check: access control, encryption, input validation, session management, "
            "dependency risks, configuration security."
        )
        messages = OllamaClient.format_messages(self.system_prompt, prompt)
        try:
            return await self.ollama.chat("white_rabbit", messages)
        except Exception:
            return await self.hf.query_text("white_rabbit", prompt)
