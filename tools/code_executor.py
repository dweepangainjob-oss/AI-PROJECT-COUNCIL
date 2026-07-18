import logging
import subprocess
import tempfile
from pathlib import Path
from typing import Optional

logger = logging.getLogger("tools.code_executor")


class CodeExecutor:
    def __init__(self, allowed_dirs: Optional[list[str]] = None, timeout: int = 30):
        self.allowed_dirs = allowed_dirs or ["outputs"]
        self.timeout = timeout

    async def execute_python(self, code: str, workdir: Optional[str] = None) -> dict:
        with tempfile.NamedTemporaryFile(
            mode="w", suffix=".py", delete=False, encoding="utf-8"
        ) as f:
            f.write(code)
            f.flush()
            filepath = f.name

        try:
            result = subprocess.run(
                ["python", filepath],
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
            return {"stdout": "", "stderr": "Execution timed out", "returncode": -1, "success": False}
        except Exception as e:
            return {"stdout": "", "stderr": str(e), "returncode": -1, "success": False}
        finally:
            Path(filepath).unlink(missing_ok=True)

    async def execute_command(self, command: list[str], workdir: Optional[str] = None) -> dict:
        try:
            result = subprocess.run(
                command,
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

    def validate_path(self, path: str) -> bool:
        if not self.allowed_dirs:
            return True
        p = Path(path).resolve()
        for d in self.allowed_dirs:
            if Path(d).resolve() in p.parents or p == Path(d).resolve():
                return True
        return False
