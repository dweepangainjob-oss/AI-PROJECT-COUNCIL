from enum import Enum
from typing import Any, AsyncGenerator, Optional
from dataclasses import dataclass, field
import json
import yaml
from pathlib import Path

try:
    import ollama
except ImportError:
    ollama = None


class Role(Enum):
    SYSTEM = "system"
    USER = "user"
    ASSISTANT = "assistant"
    TOOL = "tool"


@dataclass
class Message:
    role: Role
    content: str
    metadata: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, str]:
        return {"role": self.role.value, "content": self.content}


@dataclass
class OllamaModel:
    name: str
    model_id: str
    role: str
    context_length: int = 8192
    temperature: float = 0.7
    is_available: bool = False


class OllamaClient:
    def __init__(self, config_path: str = "config.yaml"):
        self.config = self._load_config(config_path)
        self.host = self.config.get("ollama", {}).get("host", "http://localhost:11434")
        self.timeout = self.config.get("ollama", {}).get("timeout", 120)
        self.models: dict[str, OllamaModel] = {}
        self._init_models()

    def _load_config(self, path: str) -> dict:
        p = Path(path)
        if p.exists():
            with open(p) as f:
                return yaml.safe_load(f) or {}
        return {}

    def _init_models(self):
        models_config = self.config.get("ollama", {}).get("models", {})
        for key, cfg in models_config.items():
            self.models[key] = OllamaModel(
                name=key,
                model_id=cfg.get("model", key),
                role=cfg.get("role", "general"),
                context_length=cfg.get("context_length", 8192),
                temperature=cfg.get("temperature", 0.7),
            )

    def _get_client(self):
        if ollama is None:
            raise ImportError("ollama package not installed. Run: pip install ollama")
        return ollama.Client(host=self.host)

    async def check_availability(self) -> dict[str, bool]:
        status = {}
        try:
            client = self._get_client()
            resp = client.list()
            # support both dict-like and ListResponse objects returned by different ollama versions
            models_list = []
            if isinstance(resp, dict):
                models_list = resp.get("models", [])
            else:
                models_list = getattr(resp, "models", []) or []

            local_models = []
            for m in models_list:
                # try common access patterns: dict-like get('model'), attribute .model, or .name
                name = None
                try:
                    if hasattr(m, "get"):
                        name = m.get("model") or m.get("name")
                except Exception:
                    name = None
                if not name:
                    name = getattr(m, "model", None) or getattr(m, "name", None)
                if not name:
                    name = str(m)
                local_models.append(name)
        except Exception:
            local_models = []

        for name, model in self.models.items():
            model.is_available = model.model_id in local_models
            status[name] = model.is_available
        return status

    async def chat(
        self,
        model_key: str,
        messages: list[Message],
        stream: bool = False,
        temperature: Optional[float] = None,
    ) -> str | AsyncGenerator[str, None]:
        if model_key not in self.models:
            available = list(self.models.keys())
            raise ValueError(f"Unknown model '{model_key}'. Available: {available}")

        model = self.models[model_key]
        if not model.is_available:
            raise RuntimeError(f"Model '{model.model_id}' is not available in Ollama")

        client = self._get_client()
        temp = temperature if temperature is not None else model.temperature

        chat_messages = [m.to_dict() for m in messages]

        if stream:
            return self._stream_chat(client, model.model_id, chat_messages, temp)
        else:
            response = client.chat(
                model=model.model_id,
                messages=chat_messages,
                options={"temperature": temp},
            )
            return response.get("message", {}).get("content", "")

    async def _stream_chat(self, client, model_id: str, messages: list[dict], temperature: float):
        stream = client.chat(
            model=model_id,
            messages=messages,
            options={"temperature": temperature},
            stream=True,
        )
        for chunk in stream:
            content = chunk.get("message", {}).get("content", "")
            if content:
                yield content

    async def generate(
        self,
        model_key: str,
        prompt: str,
        system_prompt: str = "",
        stream: bool = False,
        temperature: Optional[float] = None,
    ) -> str | AsyncGenerator[str, None]:
        messages = []
        if system_prompt:
            messages.append(Message(role=Role.SYSTEM, content=system_prompt))
        messages.append(Message(role=Role.USER, content=prompt))
        return await self.chat(model_key, messages, stream, temperature)

    async def chat_with_models(
        self,
        prompt: str,
        model_keys: list[str],
        system_prompt: str = "",
    ) -> dict[str, str]:
        responses = {}
        for key in model_keys:
            try:
                resp = await self.generate(key, prompt, system_prompt)
                if isinstance(resp, str):
                    responses[key] = resp
                else:
                    collected = ""
                    async for chunk in resp:
                        collected += chunk
                    responses[key] = collected
            except Exception as e:
                responses[key] = f"[Error: {e}]"
        return responses

    @staticmethod
    def format_messages(system: str, user: str) -> list[Message]:
        return [
            Message(role=Role.SYSTEM, content=system),
            Message(role=Role.USER, content=user),
        ]
