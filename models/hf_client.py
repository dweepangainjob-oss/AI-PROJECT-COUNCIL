import asyncio
import json
import logging
import os
from typing import Any, Optional
from dataclasses import dataclass, field

try:
    import httpx
except ImportError:
    httpx = None

logger = logging.getLogger("models.hf_client")


@dataclass
class HFModel:
    name: str
    model_id: str
    role: str
    is_available: bool = False


class HFClient:
    def __init__(self, config_path: str = "config.yaml", api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv("HF_API_KEY", "")
        self.base_url = "https://api-inference.huggingface.co/models"
        self.models: dict[str, HFModel] = {}
        self.timeout = 120
        self._init_models()

    def _init_models(self):
        self.models["llama_3_1_8b"] = HFModel(name="llama_3_1_8b", model_id="meta-llama/Llama-3.1-8B-Instruct", role="general")
        self.models["qwen_2_5_14b"] = HFModel(name="qwen_2_5_14b", model_id="Qwen/Qwen2.5-14B-Instruct", role="general")
        self.models["deepseek_r1"] = HFModel(name="deepseek_r1", model_id="deepseek-ai/DeepSeek-R1-Distill-Qwen-7B", role="reasoning")
        self.models["deepseek_coder"] = HFModel(name="deepseek_coder", model_id="deepseek-ai/DeepSeek-Coder-6.7B-Instruct", role="coding")
        self.models["qwen2_5_coder"] = HFModel(name="qwen2_5_coder", model_id="Qwen/Qwen2.5-Coder-7B-Instruct", role="coding")
        self.models["starcoder2"] = HFModel(name="starcoder2", model_id="bigcode/starcoder2-7b", role="coding")
        self.models["codellama"] = HFModel(name="codellama", model_id="codellama/CodeLlama-7b-Instruct-hf", role="coding")
        self.models["whisper_large_v3"] = HFModel(name="whisper_large_v3", model_id="openai/whisper-large-v3", role="speech")
        self.models["kokoro_tts"] = HFModel(name="kokoro_tts", model_id="kakao-enterprise/kokoro-tts", role="speech")
        self.models["flux_1_dev"] = HFModel(name="flux_1_dev", model_id="black-forest-labs/FLUX.1-dev", role="image_gen")
        self.models["sdxl"] = HFModel(name="sdxl", model_id="stabilityai/stable-diffusion-xl-base-1.0", role="image_gen")
        self.models["bge_m3"] = HFModel(name="bge_m3", model_id="BAAI/bge-m3", role="embedding")
        self.models["jina_embeddings"] = HFModel(name="jina_embeddings", model_id="jinaai/jina-embeddings-v2-base-en", role="embedding")

    async def check_availability(self) -> dict[str, bool]:
        status = {}
        if not self.api_key:
            logger.info("No HF_API_KEY set — HuggingFace fallback disabled")
            for name in self.models:
                self.models[name].is_available = False
                status[name] = False
            return status

        if httpx is None:
            logger.warning("httpx not installed — HuggingFace fallback disabled")
            for name in self.models:
                self.models[name].is_available = False
                status[name] = False
            return status

        for name, model in self.models.items():
            try:
                async with httpx.AsyncClient(timeout=10) as client:
                    url = f"https://huggingface.co/api/models/{model.model_id}"
                    resp = await client.get(url)
                    model.is_available = resp.status_code == 200
                    status[name] = model.is_available
            except Exception:
                model.is_available = False
                status[name] = False
        return status

    async def generate(
        self,
        model_key: str,
        prompt: str,
        system_prompt: str = "",
        temperature: Optional[float] = None,
    ) -> str:
        if httpx is None:
            raise ImportError("httpx not installed. Run: pip install httpx")
        if not self.api_key:
            raise RuntimeError("HF_API_KEY not set — cannot use HuggingFace fallback")

        model = self.models.get(model_key)
        if not model:
            raise ValueError(f"Unknown HF model '{model_key}'")

        headers = {"Authorization": f"Bearer {self.api_key}"}
        payload: dict[str, Any] = {
            "inputs": f"{system_prompt}\n\n{prompt}" if system_prompt else prompt,
            "parameters": {
                "max_new_tokens": 2048,
                "temperature": temperature or 0.7,
                "return_full_text": False,
            },
        }

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            url = f"{self.base_url}/{model.model_id}"
            resp = await client.post(url, json=payload, headers=headers)

            if resp.status_code == 503:
                logger.info(f"HF model {model.model_id} is loading (503), waiting...")
                await asyncio.sleep(5)
                resp = await client.post(url, json=payload, headers=headers)

            if resp.status_code != 200:
                raise RuntimeError(f"HF API error {resp.status_code}: {resp.text[:200]}")

            result = resp.json()
            if isinstance(result, list) and len(result) > 0:
                return result[0].get("generated_text", str(result))
            if isinstance(result, dict):
                return result.get("generated_text", str(result))
            return str(result)

    def get_model_id(self, model_key: str) -> str:
        model = self.models.get(model_key)
        return model.model_id if model else model_key