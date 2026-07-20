# Robust Hugging Face client with proxy, redirect handling, retries and debug logging
import os
import json
import yaml
import base64
import logging
from pathlib import Path
from typing import Any, Optional
import httpx

# Configure module logger from environment
logger = logging.getLogger("models.huggingface_client")
_hf_debug = os.environ.get("HF_DEBUG") or os.environ.get("HF_CLIENT_DEBUG")
if _hf_debug and _hf_debug.strip() not in ("", "0", "false", "False"):
    logging.basicConfig()
    logger.setLevel(logging.DEBUG)
else:
    logger.setLevel(logging.INFO)

# Whether to dump request/response bodies when debugging
HF_DUMP_BODY = os.environ.get("HF_DUMP_BODY", "0") not in ("0", "", None, "False", "false")


def _mask_headers(headers: dict[str, str]) -> dict:
    if not headers:
        return headers
    h = dict(headers)
    if "Authorization" in h:
        h["Authorization"] = "Bearer ****"
    return h


class HuggingFaceClient:
    def __init__(self, config_path: str = "config.yaml"):
        self.config = self._load_config(config_path)
        hf_config = self.config.get("huggingface", {}) if isinstance(self.config, dict) else {}
        self.api_url = hf_config.get("api_url", "https://api-inference.huggingface.co/models")
        raw_token = hf_config.get("token", "") or os.environ.get("HF_TOKEN", "")
        self._token = self._resolve_token(raw_token)
        self.models = hf_config.get("models", {}) or {}
        # Use environment proxies if present; httpx will pick them up when trust_env=True
        self.trust_env = True
        # Optional explicit proxies from config (takes precedence if set)
        self.proxies = hf_config.get("proxies") or None
        logger.debug("HuggingFaceClient init: api_url=%s token_set=%s proxies=%s", self.api_url, bool(self._token), bool(self.proxies))

    def _resolve_token(self, token: str) -> str:
        # Support ${HF_TOKEN:-} style placeholders and direct tokens
        if not token:
            return os.environ.get("HF_TOKEN", "")
        if token == "${HF_TOKEN:-}":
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
            headers["Authorization"] = f"Bearer {self._token}"
        return headers

    async def _post_with_retries(self, url: str, json_payload: Any, timeout: float = 300.0) -> httpx.Response:
        import asyncio
        max_attempts = 3
        backoff = 1.0
        last_exc = None
        for attempt in range(1, max_attempts + 1):
            try:
                kwargs = {"timeout": timeout, "trust_env": self.trust_env}
                if self.proxies:
                    kwargs["proxies"] = self.proxies
                async with httpx.AsyncClient(**kwargs) as client:
                    safe_headers = _mask_headers(self._headers())
                    if HF_DUMP_BODY:
                        logger.debug("[HF DEBUG] Request to %s attempt=%d headers=%s body=%s", url, attempt, safe_headers, json.dumps(json_payload) if isinstance(json_payload, (dict, list)) else str(json_payload))
                    else:
                        logger.debug("[HF] Request to %s attempt=%d headers=%s", url, attempt, safe_headers)
                    response = await client.post(url, json=json_payload, headers=self._headers(), follow_redirects=False)
                    r_headers = dict(response.headers)
                    safe_r_headers = _mask_headers(r_headers)
                    if HF_DUMP_BODY:
                        logger.debug("[HF DEBUG] Response status=%s headers=%s body=%s", response.status_code, safe_r_headers, response.text[:1000])
                    else:
                        logger.debug("[HF] Response status=%s headers=%s", response.status_code, safe_r_headers)
                # handle redirects manually (some HF endpoints may 307 -> canonical model)
                if 300 <= response.status_code < 400 and response.headers.get("location"):
                    location = response.headers.get("location")
                    logger.info("HF redirect from %s to %s", url, location)
                    # follow once to redirected URL
                    url = location
                    # call again immediately (no increment of attempt)
                    continue
                return response
            except httpx.RequestError as e:
                last_exc = e
                logger.warning("HF request attempt %d failed: %s", attempt, e)
            if attempt < max_attempts:
                await asyncio.sleep(backoff)
                backoff *= 2
        raise RuntimeError(f"HF request failed after {max_attempts} attempts: {last_exc}")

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
        response = await self._post_with_retries(url, payload, timeout=kwargs.get("timeout", 300.0))
        if response.status_code == 200:
            data = response.json()
            # support both HF chat completions shape and generic shape
            # Chat completions: {'choices': [{'message': {'content': '...'}}]}
            try:
                return data.get("choices", [{}])[0].get("message", {}).get("content", "")
            except Exception:
                return str(data)
        if response.status_code == 503:
            return f"[HF] Model {model_id} is loading. Please try again."
        if response.status_code == 401:
            return f"[HF] Unauthorized. Check HF token and access for model {model_id}. HTTP {response.status_code}"
        text = response.text
        return f"[HF Error {response.status_code}] {text[:200]}"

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
        response = await self._post_with_retries(url, payload, timeout=kwargs.get("timeout", 300.0))
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list) and len(data) > 0:
                return data[0].get("generated_text", str(data[0]))
            return str(data)
        if response.status_code == 503:
            return f"[HF] Model {model_id} is loading. Please try again."
        if response.status_code == 401:
            return f"[HF] Unauthorized. Check HF token and access for model {model_id}. HTTP {response.status_code}"
        text = response.text
        return f"[HF Error {response.status_code}] {text[:200]}"

    # Additional helpers (vision/embeddings) can use the same _post_with_retries pattern
    async def query_embeddings(self, model_key: str, texts: list[str]) -> list[list[float]]:
        cfg = self.get_model_config(model_key)
        model_id = cfg["model_id"]
        url = f"{self.api_url}/{model_id}"
        payload = {"inputs": texts}
        response = await self._post_with_retries(url, payload, timeout=120.0)
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list) and len(data) > 0 and isinstance(data[0], list):
                return data
            if isinstance(data, dict) and "embeddings" in data:
                return data["embeddings"]
        return [[0.0]] * len(texts)

    async def query_vision(self, model_key: str, image_data: bytes, prompt: str = "") -> str:
        cfg = self.get_model_config(model_key)
        model_id = cfg["model_id"]
        url = f"{self.api_url}/{model_id}"
        b64 = base64.b64encode(image_data).decode("utf-8")
        payload = {"inputs": {"image": b64, "prompt": prompt}}
        response = await self._post_with_retries(url, payload, timeout=300.0)
        if response.status_code == 200:
            return response.text
        return f"[HF Vision Error {response.status_code}]"
