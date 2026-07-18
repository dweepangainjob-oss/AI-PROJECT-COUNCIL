import logging
from typing import Any
from prompts import PromptManager

logger = logging.getLogger("agents.chief.synthesizer")


class FinalSynthesizer:
    def __init__(self, prompt_manager: PromptManager):
        self.prompts = prompt_manager

    async def synthesize(self, agent_outputs: dict[str, str]) -> str:
        return self.prompts.render("final_synthesizer", agent_outputs=str(agent_outputs))
