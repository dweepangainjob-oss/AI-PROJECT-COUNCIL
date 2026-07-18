import json
import logging
from typing import Any

logger = logging.getLogger("council.response_merger")


class ResponseMerger:
    strategies = ["consensus", "weighted", "best_of", "synthesize"]

    async def merge(
        self,
        responses: dict[str, str],
        strategy: str = "consensus",
        context: dict[str, Any] | None = None,
    ) -> str:
        if strategy == "consensus":
            return await self._consensus_merge(responses)
        elif strategy == "weighted":
            weights = (context or {}).get("weights", {})
            return await self._weighted_merge(responses, weights)
        elif strategy == "best_of":
            return await self._best_of_merge(responses, context or {})
        elif strategy == "synthesize":
            return await self._synthesize(responses)
        else:
            raise ValueError(f"Unknown strategy '{strategy}'. Use: {self.strategies}")

    async def _consensus_merge(self, responses: dict[str, str]) -> str:
        if not responses:
            return ""

        unique = list(set(responses.values()))
        if len(unique) == 1:
            return unique[0]

        sections = []
        for agent, response in responses.items():
            sections.append(f"--- {agent} ---\n{response}")
        return "\n\n".join(sections)

    async def _weighted_merge(self, responses: dict[str, str], weights: dict[str, float]) -> str:
        if not responses:
            return ""

        weighted = sorted(
            responses.items(),
            key=lambda x: weights.get(x[0], 1.0),
            reverse=True,
        )
        sections = []
        for agent, response in weighted:
            sections.append(f"--- {agent} (weight: {weights.get(agent, 1.0)}) ---\n{response}")
        return "\n\n".join(sections)

    async def _best_of_merge(self, responses: dict[str, str], context: dict) -> str:
        if not responses:
            return ""

        preferred = context.get("preferred_agent")
        if preferred and preferred in responses:
            return responses[preferred]

        return list(responses.values())[0]

    async def _synthesize(self, responses: dict[str, str]) -> str:
        if not responses:
            return ""

        lines = []
        for agent, response in responses.items():
            lines.append(f"## {agent.capitalize()} Response\n\n{response}")
        return "\n\n".join(lines)

    def find_agreement(self, responses: dict[str, str], min_agreement: float = 0.6) -> list[str]:
        if not responses:
            return []

        counts: dict[str, int] = {}
        for resp in responses.values():
            counts[resp] = counts.get(resp, 0) + 1

        total = len(responses)
        agreed = [resp for resp, count in counts.items() if count / total >= min_agreement]
        return agreed
