from models.huggingface_client import HuggingFaceClient
from pathlib import Path
from typing import Optional


class VoiceModel:
    def __init__(self, hf_client: HuggingFaceClient):
        self.hf = hf_client
        self.output_dir = Path("outputs/audio")
        self.output_dir.mkdir(parents=True, exist_ok=True)

    async def transcribe(self, audio_data: bytes, model_key: str = "whisper_large_v3") -> str:
        return await self.hf.query_voice_transcribe(model_key, audio_data)

    async def transcribe_file(self, filepath: str, model_key: str = "whisper_large_v3") -> str:
        path = Path(filepath)
        if not path.exists():
            return f"[Error] File not found: {filepath}"
        audio_data = path.read_bytes()
        return await self.transcribe(audio_data, model_key)

    async def text_to_speech(self, text: str, model_key: str = "kokoro_tts") -> Optional[str]:
        cfg = self.hf.get_model_config(model_key)
        model_id = cfg["model_id"]
        import httpx
        url = f"{self.hf.api_url}/{model_id}"

        async with httpx.AsyncClient(timeout=180.0) as client:
            response = await client.post(
                url,
                json={"inputs": text},
                headers=self.hf._headers(),
            )
            if response.status_code == 200:
                out_path = self.output_dir / f"tts_{hash(text)}.wav"
                out_path.write_bytes(response.content)
                return str(out_path)
            return None
