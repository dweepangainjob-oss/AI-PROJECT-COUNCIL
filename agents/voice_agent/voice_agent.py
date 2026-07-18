from models.voice_model import VoiceModel
from prompts import PromptManager


class VoiceAgent:
    def __init__(self, model: VoiceModel, prompts: PromptManager):
        self.model = model
        self.prompts = prompts

    async def transcribe(self, audio_path: str) -> str:
        return await self.model.transcribe_file(audio_path)

    async def speak(self, text: str) -> str:
        path = await self.model.text_to_speech(text)
        return path or "TTS failed"
