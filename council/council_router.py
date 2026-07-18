import logging
from typing import Any, Optional
from models.ollama_client import OllamaClient
from models.huggingface_client import HuggingFaceClient
from models.vision_model import VisionModel
from models.voice_model import VoiceModel
from models.image_gen_model import ImageGenModel
from models.cybersecurity_model import CybersecurityModel
from prompts import PromptManager

logger = logging.getLogger("council.council_router")


class CouncilRouter:
    def __init__(
        self,
        ollama: OllamaClient,
        hf: HuggingFaceClient,
        prompts: PromptManager,
    ):
        self.ollama = ollama
        self.hf = hf
        self.prompts = prompts
        self.vision = VisionModel(hf)
        self.voice = VoiceModel(hf)
        self.image_gen = ImageGenModel(hf)
        self.cybersec = CybersecurityModel(ollama, hf)

        self.agent_registry: dict[str, dict[str, Any]] = {
            # ── Planning ──
            "master_planner": {
                "type": "llm",
                "primary": "deepseek_r1",
                "fallbacks": ["llama3_1", "qwen2_5_14b"],
                "prompt": "master_planner",
                "hf_fallbacks": ["llama_3_1_8b", "qwen_2_5_14b", "deepseek_r1"],
            },
            # ── Coding ──
            "coding": {
                "type": "llm",
                "primary": "deepseek_coder",
                "fallbacks": ["qwen2_5_coder", "codellama"],
                "prompt": "coder_agent",
                "hf_fallbacks": ["deepseek_coder", "qwen2_5_coder", "starcoder2", "codellama"],
            },
            # ── UI/UX Vision ──
            "uiux": {
                "type": "vision",
                "prompt": "uiux_designer",
                "models": ["florence_2", "blip_2", "clip", "pix2struct"],
            },
            # ── Cybersecurity ──
            "cybersecurity": {
                "type": "cybersec",
                "prompt": "cybersecurity_agent",
                "primary": "white_rabbit",
                "hf_fallbacks": ["lily_cybersecurity", "titus_cybersecurity", "seneca_cybersecurity", "white_rabbit"],
            },
            # ── Testing ──
            "testing": {
                "type": "llm",
                "primary": "qwen_coder_test",
                "fallbacks": ["codellama"],
                "prompt": "testing_agent",
                "hf_fallbacks": ["qwen_coder_test", "codellama_test"],
            },
            # ── RAG / Embedding ──
            "rag": {
                "type": "embedding",
                "prompt": "rag_agent",
                "models": ["bge_m3", "jina_embeddings", "nomic_embed"],
            },
            # ── Voice ──
            "voice": {
                "type": "voice",
                "prompt": "voice_agent",
                "models": ["whisper_large_v3", "whisper_turbo"],
            },
            # ── Image Generation ──
            "images": {
                "type": "image_gen",
                "prompt": "image_agent",
                "models": ["flux_1_dev", "sdxl"],
            },
        }

    async def route(self, agent_type: str, prompt_data: dict[str, Any]) -> str:
        cfg = self.get_agent_config(agent_type)
        agent_type_cat = cfg["type"]

        if agent_type_cat == "llm":
            return await self._route_llm(cfg, prompt_data)
        elif agent_type_cat == "vision":
            return await self._route_vision(cfg, prompt_data)
        elif agent_type_cat == "cybersec":
            return await self._route_cybersec(cfg, prompt_data)
        elif agent_type_cat == "voice":
            return await self._route_voice(cfg, prompt_data)
        elif agent_type_cat == "image_gen":
            return await self._route_image(cfg, prompt_data)
        elif agent_type_cat == "embedding":
            return await self._route_rag(cfg, prompt_data)
        else:
            return f"Unknown agent type: {agent_type_cat}"

    def get_agent_config(self, agent_type: str) -> dict:
        cfg = self.agent_registry.get(agent_type)
        if not cfg:
            available = list(self.agent_registry.keys())
            raise ValueError(f"Unknown agent '{agent_type}'. Available: {available}")
        return cfg

    async def _route_llm(self, cfg: dict, data: dict) -> str:
        template = cfg["prompt"]
        prompt_text = self.prompts.render(template, **data)

        for model in [cfg["primary"]] + cfg.get("fallbacks", []):
            try:
                return await self.ollama.generate(model, prompt_text)
            except Exception as e:
                logger.warning(f"Ollama model {model} failed: {e}")
                continue

        for hf_key in cfg.get("hf_fallbacks", []):
            try:
                return await self.hf.query_text(hf_key, prompt_text)
            except Exception:
                continue
        return "[Error] All LLM models failed."

    async def _route_vision(self, cfg: dict, data: dict) -> str:
        image_data = data.get("image_data")
        prompt = data.get("request", "Describe this image.")
        if image_data:
            return await self.vision.multi_model_analysis(image_data)
        return self.prompts.render("uiux_designer", **data)

    async def _route_cybersec(self, cfg: dict, data: dict) -> str:
        code = data.get("code", data.get("request", ""))
        return await self.cybersec.analyze_vulnerability(code)

    async def _route_voice(self, cfg: dict, data: dict) -> str:
        audio = data.get("audio_data")
        if audio:
            return await self.voice.transcribe(audio)
        text = data.get("request", "")
        if text:
            path = await self.voice.text_to_speech(text)
            return f"Audio saved to: {path}"
        return "[Voice] Provide audio_data or request text."

    async def _route_image(self, cfg: dict, data: dict) -> str:
        prompt = data.get("request", "")
        if not prompt:
            return "[ImageGen] No prompt provided."
        path = await self.image_gen.generate(prompt)
        if path:
            return f"Image generated and saved to: {path}"
        return "[ImageGen] Generation failed."

    async def _route_rag(self, cfg: dict, data: dict) -> str:
        texts = data.get("texts", data.get("request", ""))
        if isinstance(texts, str):
            texts = [texts]
        for model in cfg.get("models", []):
            try:
                if model == "nomic_embed":
                    from models.nomic_embed import NomicEmbed
                    ne = NomicEmbed()
                    return str(await ne.embed_batch(texts))
                else:
                    embeddings = await self.hf.query_embeddings(model, texts)
                    return str(embeddings[:3])
            except Exception:
                continue
        return "[RAG] Embedding failed."
