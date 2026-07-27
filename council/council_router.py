import logging
import yaml
from pathlib import Path
from typing import Any, Optional
from models.ollama_client import OllamaClient, Message, Role
from models.hf_client import HFClient
from prompts import PromptManager

logger = logging.getLogger("council.council_router")


class CouncilRouter:
    def __init__(
        self,
        ollama: OllamaClient,
        prompts: PromptManager,
        config_path: str = "config.yaml",
        hf_client: Optional[HFClient] = None,
    ):
        self.ollama = ollama
        self.prompts = prompts
        self.hf_client = hf_client or HFClient(config_path)
        self.config = self._load_config(config_path)
        self.agent_registry: dict[str, dict[str, Any]] = {}
        self._build_agent_registry()

    def _load_config(self, path: str) -> dict:
        p = Path(path)
        if p.exists():
            with open(p) as f:
                return yaml.safe_load(f) or {}
        return {}

    def _build_agent_registry(self):
        agents_config = self.config.get("agents", {})

        for name, cfg in agents_config.items():
            agent_cfg = {
                "type": cfg.get("type", "llm"),
                "primary": cfg.get("primary", ""),
                "fallbacks": cfg.get("fallbacks", []),
                "prompt": cfg.get("prompt", ""),
                "description": cfg.get("description", ""),
            }
            self.agent_registry[name] = agent_cfg

    async def route(self, agent_type: str, prompt_data: dict[str, Any]) -> str:
        cfg = self.get_agent_config(agent_type)
        if agent_type == "chief":
            return await self._route_chief(cfg, prompt_data)
        return await self._route_llm(cfg, prompt_data)

    def get_agent_config(self, agent_type: str) -> dict:
        cfg = self.agent_registry.get(agent_type)
        if not cfg:
            available = list(self.agent_registry.keys())
            raise ValueError(f"Unknown agent '{agent_type}'. Available: {available}")
        return cfg

    def _render_prompt(self, cfg: dict, data: dict) -> str:
        template = cfg.get("prompt", "")
        request = data.get("request", data.get("message", ""))
        return self.prompts.render(template, request=request, **{k: v for k, v in data.items() if k != "request"})

    async def _route_llm(self, cfg: dict, data: dict) -> str:
        prompt_text = self._render_prompt(cfg, data)

        model_keys = []
        if cfg.get("primary"):
            model_keys.append(cfg["primary"])
        model_keys.extend(cfg.get("fallbacks", []))

        last_error = None
        for model_key in model_keys:
            if model_key in self.ollama.models:
                model = self.ollama.models[model_key]
                if model.is_available:
                    try:
                        return await self.ollama.generate(model_key, prompt_text)
                    except Exception as e:
                        last_error = e
                        logger.warning(f"Ollama {model_key} ({model.model_id}) failed: {e}")
                        continue
                else:
                    logger.info(f"Ollama {model_key} ({model.model_id}) not available locally")
            else:
                logger.info(f"Ollama model '{model_key}' not configured in config")

        hf_model_map = {
            "qwen3_coder": "deepseek_coder",
            "deepseek_r1": "deepseek_r1",
            "mistral": "llama_3_1_8b",
            "qwen3_8b": "qwen_2_5_14b",
            "gemma3": "llama_3_1_8b",
            "qwen3_6": "qwen_2_5_14b",
        }
        primary = cfg.get("primary", "")
        if primary in hf_model_map and self.hf_client:
            hf_key = hf_model_map[primary]
            hf_model = self.hf_client.models.get(hf_key)
            if hf_model and hf_model.is_available:
                try:
                    system_prompt = self.prompts.load(cfg.get("prompt", "")) or ""
                    return await self.hf_client.generate(hf_key, prompt_text, system_prompt=system_prompt)
                except Exception as e:
                    logger.warning(f"HF fallback {hf_key} failed: {e}")

        if cfg.get("primary") in self.ollama.models:
            model_id = self.ollama.models[cfg["primary"]].model_id
        else:
            model_id = cfg.get("primary", "unknown")

        error_detail = f"{last_error}" if last_error else "all models unavailable or not configured"
        msg = (
            f"Agent '{cfg.get('prompt', 'unknown')}' failed. "
            f"Tried Ollama models: {model_keys}. "
            f"Last error: {error_detail}. "
            f"Ensure Ollama is running: ollama pull {model_id}"
        )
        raise RuntimeError(msg)

    async def _route_chief(self, cfg: dict, data: dict) -> str:
        return await self._route_llm(cfg, data)
