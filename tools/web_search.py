import logging
from typing import Optional

logger = logging.getLogger("tools.web_search")


class WebSearch:
    def __init__(self, enabled: bool = False):
        self.enabled = enabled

    async def search(self, query: str, num_results: int = 5) -> list[dict]:
        if not self.enabled:
            return [{"title": "Web search disabled", "url": "", "snippet": "Enable web_search in config.yaml"}]
        return [{"title": "Results unavailable", "url": "", "snippet": f"Searched for: {query}"}]

    async def fetch_url(self, url: str) -> Optional[str]:
        if not self.enabled:
            return None
        try:
            import httpx
            async with httpx.AsyncClient(timeout=30.0) as client:
                resp = await client.get(url)
                return resp.text[:5000]
        except Exception as e:
            logger.error(f"Failed to fetch {url}: {e}")
            return None
