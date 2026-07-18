import logging
import subprocess
from typing import Optional

logger = logging.getLogger("tools.terminal")


class TerminalTool:
    def __init__(self, timeout: int = 60):
        self.timeout = timeout

    async def run(self, command: str, workdir: Optional[str] = None) -> dict:
        try:
            result = subprocess.run(
                command,
                shell=True,
                capture_output=True,
                text=True,
                timeout=self.timeout,
                cwd=workdir,
            )
            return {
                "stdout": result.stdout,
                "stderr": result.stderr,
                "returncode": result.returncode,
                "success": result.returncode == 0,
            }
        except subprocess.TimeoutExpired:
            return {"stdout": "", "stderr": "Command timed out", "returncode": -1, "success": False}
        except Exception as e:
            return {"stdout": "", "stderr": str(e), "returncode": -1, "success": False}
