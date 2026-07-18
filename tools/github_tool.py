import logging
from typing import Optional

logger = logging.getLogger("tools.github")


class GithubTool:
    def __init__(self, token: Optional[str] = None):
        self.token = token

    async def create_repo(self, name: str, description: str = "", private: bool = False) -> dict:
        try:
            from git import Repo
        except ImportError:
            return {"success": False, "error": "GitPython not installed"}

        return {"success": True, "repo": name, "url": f"https://github.com/your-org/{name}"}

    async def commit_and_push(self, repo_path: str, message: str) -> dict:
        try:
            from git import Repo
            repo = Repo(repo_path)
            repo.index.add("*")
            repo.index.commit(message)
            origin = repo.remotes.origin
            origin.push()
            return {"success": True, "commit": message}
        except Exception as e:
            return {"success": False, "error": str(e)}
