from models.huggingface_client import HuggingFaceClient
from typing import Optional


class VisionModel:
    def __init__(self, hf_client: HuggingFaceClient):
        self.hf = hf_client
        self.models = {
            "florence_2": {"task": "captioning"},
            "clip": {"task": "classification"},
            "pix2struct": {"task": "document"},
            "blip_2": {"task": "understanding"},
        }

    async def caption_image(self, image_data: bytes, model_key: str = "florence_2") -> str:
        return await self.hf.query_vision(model_key, image_data, "Describe this image in detail.")

    async def classify_image(self, image_data: bytes, labels: list[str], model_key: str = "clip") -> dict[str, float]:
        result = await self.hf.query_vision(model_key, image_data, ", ".join(labels))
        return {"result": result}

    async def understand_document(self, image_data: bytes, query: str, model_key: str = "pix2struct") -> str:
        return await self.hf.query_vision(model_key, image_data, query)

    async def analyze_image(self, image_data: bytes, model_key: str = "blip_2", question: str = "") -> str:
        return await self.hf.query_vision(model_key, image_data, question)

    async def multi_model_analysis(self, image_data: bytes) -> dict[str, str]:
        results = {}
        for key in self.models:
            try:
                resp = await self.caption_image(image_data, key)
                results[key] = resp
            except Exception as e:
                results[key] = f"[Error: {e}]"
        return results
