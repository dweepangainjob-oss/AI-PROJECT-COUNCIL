from models.huggingface_client import HuggingFaceClient
from pathlib import Path
from typing import Optional


class ImageGenModel:
    def __init__(self, hf_client: HuggingFaceClient):
        self.hf = hf_client
        self.output_dir = Path("outputs/images")
        self.output_dir.mkdir(parents=True, exist_ok=True)

    async def generate(
        self,
        prompt: str,
        model_key: str = "flux_1_dev",
        negative_prompt: str = "",
        width: int = 1024,
        height: int = 1024,
    ) -> Optional[str]:
        enhanced = f"{prompt}. {negative_prompt}" if negative_prompt else prompt
        image_data = await self.hf.query_image_generation(model_key, enhanced)
        if image_data:
            safe_name = "".join(c if c.isalnum() or c in " _-" else "_" for c in prompt[:50])
            out_path = self.output_dir / f"{safe_name}_{model_key}.png"
            out_path.write_bytes(image_data)
            return str(out_path)
        return None

    async def generate_sdxl(self, prompt: str, negative_prompt: str = "") -> Optional[str]:
        return await self.generate(prompt, "sdxl", negative_prompt)

    async def generate_flux(self, prompt: str) -> Optional[str]:
        return await self.generate(prompt, "flux_1_dev")
