import json
import yaml
import base64
import os
import logging
from pathlib import Path
from typing import Any, Optional
import httpx
from dotenv import load_dotenv

logger = logging.getLogger("models.huggingface_client")

load_dotenv()


class HuggingFaceClient:
    def __init__(self, config_path: str = "config.yaml"):
        self.config = self._load_config(config_path)
        hf_config = self.config.get("huggingface", {})
        self.api_url = hf_config.get("api_url", "https://api-inference.huggingface.co/models")
        raw_token = hf_config.get("token", "") or ""
        self._token = self._resolve_token(raw_token)
        self.models = hf_config.get("models", {})
        if not self._token:
            logger.warning("HF_TOKEN not set. Gated models will fail. Set HF_TOKEN in .env or environment variables.")

    def _resolve_token(self, token: str) -> str:
        if "${HF_TOKEN:-}" in token:
            return os.environ.get("HF_TOKEN", "")
        if token.startswith("${") and token.endswith("}"):
            env_var = token[2:-1].split(":-")[0]
            return os.environ.get(env_var, "")
        return token

    def _load_config(self, path: str) -> dict:
        p = Path(path)
        if p.exists():
            with open(p, encoding="utf-8") as f:
                return yaml.safe_load(f) or {}
        return {}

    def set_token(self, token: str):
        self._token = token

    def _headers(self) -> dict[str, str]:
        headers = {"Content-Type": "application/json"}
        if self._token:
            # Use Bearer token for Hugging Face API authorization
            headers["Authorization"] = f"Bearer {self._token}"
        return headers

    def get_model_config(self, model_key: str) -> dict:
        if model_key not in self.models:
            keys = list(self.models.keys())
            raise ValueError(f"Unknown HF model '{model_key}'. Available: {keys}")
        return self.models[model_key]

    async def query_text(self, model_key: str, prompt: str, system_prompt: str = "", **kwargs) -> str:
        cfg = self.get_model_config(model_key)
        model_id = cfg["model_id"]
        model_type = cfg.get("type", "chat")

        if model_type == "chat":
            return await self._query_chat_completion(model_id, prompt, system_prompt, **kwargs)
        else:
            return await self._query_text_generation(model_id, prompt, **kwargs)

    async def query_text_raw(self, model_key: str, prompt: str, **kwargs) -> str:
        cfg = self.get_model_config(model_key)
        model_id = cfg["model_id"]
        return await self._query_text_generation(model_id, prompt, **kwargs)

    async def _query_chat_completion(self, model_id: str, prompt: str, system_prompt: str = "", **kwargs) -> str:
        url = f"{self.api_url}/{model_id}/v1/chat/completions"

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": model_id,
            "messages": messages,
            "max_tokens": kwargs.get("max_tokens", 4096),
            "temperature": kwargs.get("temperature", 0.7),
        }

        # retries for transient failures
        import asyncio
        max_attempts = 3
        backoff = 1
        last_error = None
        for attempt in range(1, max_attempts + 1):
            try:
                async with httpx.AsyncClient(timeout=300.0) as client:
                    response = await client.post(url, json=payload, headers=self._headers())
                if response.status_code == 200:
                    data = response.json()
                    return data.get("choices", [{}])[0].get("message", {}).get("content", "")
                if response.status_code == 503:
                    return f"[HF] Model {model_id} is loading. Please try again."
                if 500 <= response.status_code < 600:
                    last_error = f"HTTP {response.status_code}"
                else:
                    text = await response.aread()
                    return f"[HF Error {response.status_code}] {text[:200]}"
            except httpx.RequestError as e:
                last_error = str(e)
            if attempt < max_attempts:
                await asyncio.sleep(backoff)
                backoff *= 2
        return f"[HF Error] failed after {max_attempts} attempts: {last_error}"

    async def _query_text_generation(self, model_id: str, prompt: str, **kwargs) -> str:
        url = f"{self.api_url}/{model_id}"

        payload = {
            "inputs": prompt,
            "parameters": {
                "max_new_tokens": kwargs.get("max_tokens", 2048),
                "temperature": kwargs.get("temperature", 0.7),
                "do_sample": True,
            },
        }

        # retries for transient failures
        import asyncio
        max_attempts = 3
        backoff = 1
        last_error = None
        for attempt in range(1, max_attempts + 1):
            try:
                async with httpx.AsyncClient(timeout=300.0) as client:
                    response = await client.post(url, json=payload, headers=self._headers())
                if response.status_code == 200:
                    data = response.json()
                    if isinstance(data, list) and len(data) > 0:
                        return data[0].get("generated_text", str(data[0]))
                    return str(data)
                if response.status_code == 503:
                    return f"[HF] Model {model_id} is loading. Please try again."
                if 500 <= response.status_code < 600:
                    last_error = f"HTTP {response.status_code}"
                else:
                    text = await response.aread()
                    return f"[HF Error {response.status_code}] {text[:200]}"
            except httpx.RequestError as e:
                last_error = str(e)
            if attempt < max_attempts:
                await asyncio.sleep(backoff)
                backoff *= 2
        return f"[HF Error] failed after {max_attempts} attempts: {last_error}"

    async def query_vision(self, model_key: str, image_data: bytes, prompt: str = "") -> str:
        cfg = self.get_model_config(model_key)
        model_id = cfg["model_id"]

        b64 = base64.b64encode(image_data).decode("utf-8")
        payload = {
            "inputs": {
                "image": b64,
                "prompt": prompt,
            }
        }

        url = f"{self.api_url}/{model_id}"
        async with httpx.AsyncClient(timeout=300.0) as client:
            response = await client.post(url, json=payload, headers=self._headers())
            if response.status_code == 200:
                return response.text
            return f"[HF Vision Error {response.status_code}]"

    async def query_voice_transcribe(self, model_key: str, audio_data: bytes) -> str:
        cfg = self.get_model_config(model_key)
        model_id = cfg["model_id"]
        url = f"{self.api_url}/{model_id}"

        async with httpx.AsyncClient(timeout=300.0) as client:
            response = await client.post(
                url,
                content=audio_data,
                headers={
                    "Authorization": self._headers().get("Authorization", ""),
                    "Content-Type": "audio/wav",
                },
            )
            if response.status_code == 200:
                return response.json().get("text", response.text)
            return f"[HF Whisper Error {response.status_code}]"

    async def query_image_generation(self, model_key: str, prompt: str) -> Optional[bytes]:
        cfg = self.get_model_config(model_key)
        model_id = cfg["model_id"]
        url = f"{self.api_url}/{model_id}"

        payload = {"inputs": prompt}

        async with httpx.AsyncClient(timeout=300.0) as client:
            response = await client.post(url, json=payload, headers=self._headers())
            if response.status_code == 200:
                return response.content
            return None

    async def query_embeddings(self, model_key: str, texts: list[str]) -> list[list[float]]:
        cfg = self.get_model_config(model_key)
        model_id = cfg["model_id"]
        url = f"{self.api_url}/{model_id}"

        payload = {"inputs": texts}

        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(url, json=payload, headers=self._headers())
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list) and len(data) > 0 and isinstance(data[0], list):
                    return data
                if isinstance(data, dict) and "embeddings" in data:
                    return data["embeddings"]
            return [[0.0]] * len(texts)

    async def get_fallback_models(self, role: str) -> list[str]:
        return [
            k for k, v in self.models.items()
            if v.get("role") == role
        ]






