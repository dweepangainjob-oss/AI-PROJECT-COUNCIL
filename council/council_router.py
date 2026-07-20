import logging
import yaml
from pathlib import Path
from typing import Any, Optional
from models.ollama_client import OllamaClient, Message, Role
from models.vision_model import VisionModel
from models.voice_model import VoiceModel
from models.image_gen_model import ImageGenModel
from prompts import PromptManager

logger = logging.getLogger("council.council_router")


class CouncilRouter:
    def __init__(
        self,
        ollama: OllamaClient,
        hf,
        prompts: PromptManager,
        config_path: str = "config.yaml",
    ):
        self.ollama = ollama
        self.hf = hf  # may be None when HF usage is disabled
        self.prompts = prompts
        self.config = self._load_config(config_path)
        # Only initialize HF-backed models if an HF client was provided
        self.vision = VisionModel(hf) if hf is not None else None
        self.voice = VoiceModel(hf) if hf is not None else None
        self.image_gen = ImageGenModel(hf) if hf is not None else None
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
        council_config = self.config.get("council", {})

        for name, cfg in agents_config.items():
            agent_cfg = {
                "type": cfg.get("type", "llm"),
                "primary": cfg.get("primary", ""),
                "fallbacks": cfg.get("fallbacks", []),
                "hf_fallbacks": cfg.get("hf_fallbacks", []),
                "prompt": cfg.get("prompt", ""),
                "description": cfg.get("description", ""),
            }
            self.agent_registry[name] = agent_cfg

    async def route(self, agent_type: str, prompt_data: dict[str, Any]) -> str:
        cfg = self.get_agent_config(agent_type)
        agent_type_cat = cfg.get("type", "llm")

        if agent_type == "chief":
            return await self._route_chief(cfg, prompt_data)
        elif agent_type_cat == "vision":
            return await self._route_vision(cfg, prompt_data)
        elif agent_type_cat == "voice":
            return await self._route_voice(cfg, prompt_data)
        elif agent_type_cat == "image_gen":
            return await self._route_image(cfg, prompt_data)
        elif agent_type_cat == "embedding":
            return await self._route_rag(cfg, prompt_data)
        elif agent_type_cat == "ocr":
            return await self._route_ocr(cfg, prompt_data)
        else:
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
        request = data.get("request", "")

        model_keys = []
        if cfg.get("primary"):
            model_keys.append(cfg["primary"])
        model_keys.extend(cfg.get("fallbacks", []))

        tried_dynamic = set()

        for model_key in model_keys:
            ollama_model_id = model_key

            if model_key in self.ollama.models:
                model = self.ollama.models[model_key]
                ollama_model_id = model.model_id
                if model.is_available:
                    try:
                        return await self.ollama.generate(model_key, prompt_text)
                    except Exception as e:
                        logger.warning(f"Ollama {model_key} ({ollama_model_id}) failed: {e}")
                        continue
                else:
                    logger.info(f"Ollama {model_key} ({ollama_model_id}) not available locally")
            else:
                logger.info(f"Ollama model '{model_key}' not configured in config")

            # No Hugging Face fallbacks are used in this deployment — only Ollama models.
            # Continue to next configured Ollama fallback (if any) until exhausted.
            pass

        if cfg.get("primary") in self.ollama.models:
            model_id = self.ollama.models[cfg["primary"]].model_id
        else:
            model_id = cfg.get("primary", "unknown")

        return f"[{model_id}] Unable to process request."

        if cfg.get("primary") in self.ollama.models:
            model_id = self.ollama.models[cfg["primary"]].model_id
        else:
            model_id = cfg.get("primary", "unknown")

        return f"[{model_id}] Unable to process request."

    def _find_hf_model_match(self, ollama_model_id: str) -> Optional[str]:
        # HF matching disabled — return None to avoid dynamic HF fallbacks
        return None

    async def _route_chief(self, cfg: dict, data: dict) -> str:
        request = data.get("request", data.get("message", ""))
        prompt_text = (
            f"You are the Chief Agent of the AI Council. You lead a team of specialized agents.\n\n"
            f"User request: {request}\n\n"
            f"Decompose this request into sub-tasks and delegate to the appropriate specialists:\n"
            f"- coding: Code generation and software development\n"
            f"- reasoning: Deep logical analysis and problem-solving\n"
            f"- design: UI/UX design and visual concepts\n"
            f"- documentation: Technical writing and documentation\n"
            f"- vision: Image analysis and understanding\n"
            f"- rag: Knowledge retrieval and search\n"
            f"- security: Code audit and vulnerability analysis\n"
            f"- ocr: Document text extraction\n"
            f"- speech: Voice transcription and synthesis\n"
            f"- image_gen: Image generation\n"
            f"- database: SQL and database schema design\n\n"
            f"Format your response as:\n"
            f"## Analysis\n[Your analysis of the request]\n\n"
            f"## Delegation Plan\n[List which agents handle which parts]\n\n"
            f"## Instructions\n[Detailed instructions for each agent]"
        )

        response = await self._route_llm(cfg, {"request": prompt_text})
        if response and not response.startswith("["):
            delegated = await self._delegate_subtasks(response, request)
            return (
                f"## Chief Agent - Strategic Plan\n\n"
                f"{response}\n\n"
                f"## Delegated Subtasks\n\n{delegated}"
            )
        return response

    async def _delegate_subtasks(self, plan: str, original_request: str) -> str:
        results = []
        agents_to_run = ["coding", "reasoning", "design", "documentation", "security", "database"]

        for agent in agents_to_run:
            try:
                cfg = self.get_agent_config(agent)
                agent_prompt = self.prompts.render(cfg["prompt"], request=original_request, plan=plan)
                response = await self._route_llm(cfg, {"request": agent_prompt})
                results.append(f"### {cfg.get('description', agent)}\n{response[:500]}")
            except Exception as e:
                results.append(f"### {agent}\n[Error: {e}]")

        return "\n\n".join(results)

    async def _route_vision(self, cfg: dict, data: dict) -> str:
        image_data = data.get("image_data")
        prompt = data.get("request", "Describe this image in detail.")

        if image_data:
            if self.vision is not None:
                return await self.vision.multi_model_analysis(image_data)
            return "[Vision] Vision features are disabled (no HF client)."

        prompt_text = self._render_prompt(cfg, data)

        model_keys = [cfg.get("primary", "")] + cfg.get("fallbacks", [])
        for model_key in model_keys:
            if model_key and model_key in self.ollama.models and self.ollama.models[model_key].is_available:
                try:
                    return await self.ollama.generate(model_key, prompt_text)
                except Exception:
                    continue

        # Hugging Face fallbacks are disabled — only Ollama models are used in this deployment.
        return "[Vision] All vision models failed (HF disabled)."

    async def _route_voice(self, cfg: dict, data: dict) -> str:
        audio = data.get("audio_data")
        if audio:
            if self.voice is not None:
                return await self.voice.transcribe(audio)
            return "[Speech] Voice transcription is disabled (no HF client)."
        text = data.get("request", "")
        if text:
            if self.voice is not None:
                path = await self.voice.text_to_speech(text)
                if path:
                    return f"Audio saved to: {path}"
                return "[Speech] TTS generation failed."
            return "[Speech] TTS is disabled (no HF client)."
        return "[Speech] Provide audio_data or request text."

    async def _route_image(self, cfg: dict, data: dict) -> str:
        prompt = data.get("request", "")
        if not prompt:
            return "[ImageGen] No prompt provided."

        # Image generation via HF disabled — fall back to local options if available
        if self.image_gen is not None:
            try:
                # if image_gen supports Ollama-backed generation, attempt it (implementation-dependent)
                path = await self.image_gen.generate(prompt)
                if path:
                    return f"Image generated: {path}"
            except Exception:
                pass
        return "[ImageGen] All generation models failed (HF disabled)."

    async def _route_rag(self, cfg: dict, data: dict) -> str:
        texts = data.get("texts", data.get("request", ""))
        if isinstance(texts, str):
            texts = [texts]

        # RAG / embeddings via HF disabled — attempt local embedding providers if available
        try:
            from models.nomic_embed import NomicEmbed
            ne = NomicEmbed()
            return str(await ne.embed_batch(texts))
        except Exception:
            return "[RAG] Embedding failed (HF disabled and no local embedder available)."

    async def _route_ocr(self, cfg: dict, data: dict) -> str:
        image_data = data.get("image_data")
        request = data.get("request", "Extract all text from this image.")

        if not image_data:
            prompt_text = self._render_prompt(cfg, data)

            model_keys = [cfg.get("primary", "")] + cfg.get("fallbacks", [])
            for model_key in model_keys:
                if model_key and model_key in self.ollama.models and self.ollama.models[model_key].is_available:
                    try:
                        return await self.ollama.generate(model_key, prompt_text)
                    except Exception:
                        continue

            # OCR text extraction via HF disabled — rely on Ollama or local OCR tools if present
            return "[OCR] No image data provided. (HF disabled)"

        # For image-data OCR, HF routes are disabled; indicate failure if no local OCR is present
        return "[OCR] All OCR models failed (HF disabled)."
