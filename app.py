import sys
import asyncio
import logging
from pathlib import Path

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(name)s] %(levelname)s: %(message)s",
    handlers=[
        logging.FileHandler("logs/council.log"),
        logging.StreamHandler(sys.stdout),
    ],
)

logger = logging.getLogger("app")


class CouncilApp:
    def __init__(self):
        from models.ollama_client import OllamaClient
        from prompts import PromptManager
        from council.orchestrator import Orchestrator

        self.ollama = OllamaClient()
        # Hugging Face client intentionally disabled for this deployment
        self.hf = None
        self.prompts = PromptManager()
        self.orchestrator = Orchestrator(self.ollama, self.hf, self.prompts)
        self._ensure_dirs()

    def _ensure_dirs(self):
        for d in [
            "logs", "outputs/code", "outputs/projects", "outputs/architectures",
            "outputs/designs", "outputs/reports", "outputs/images", "outputs/audio",
            "memory/vector_store", "memory/projects", "memory/conversations",
        ]:
            Path(d).mkdir(parents=True, exist_ok=True)

    async def initialize(self):
        logger.info("Initializing AI Council v3...")
        return await self.orchestrator.initialize()

    async def process(self, request: str, strategy: str = "consensus") -> dict:
        logger.info(f"Processing: {request[:100]}...")
        return await self.orchestrator.process_request(request, strategy)

    async def chat(self, message: str, agent: str = "chief") -> str:
        return await self.orchestrator.chat(message, agent)

    async def multi_agent(self, message: str, strategy: str = "consensus") -> dict:
        return await self.orchestrator.multi_agent_chat(message, strategy=strategy)

    async def generate_image(self, prompt: str) -> str:
        return await self.orchestrator.generate_image(prompt)

    async def security_audit(self, code: str) -> str:
        return await self.orchestrator.security_audit(code)

    async def query_database(self, query: str) -> str:
        return await self.orchestrator.query_database(query)

    def run_ui(self):
        import subprocess
        ui_path = Path(__file__).parent / "ui" / "streamlit_app.py"
        logger.info("Launching Streamlit UI...")
        subprocess.run([sys.executable, "-m", "streamlit", "run", str(ui_path)])

    def interactive_cli(self):
        print("\n" + "=" * 60)
        print("  🏛️  AI COUNCIL v3 — Full-Spectrum Agent System")
        print("=" * 60)
        print("  Agents:")
        print("    chief | coding | reasoning | design | documentation")
        print("    vision | rag | security | ocr | speech | image_gen | database")
        print("  Commands:")
        print("    /plan <req>     - Full council execution via Chief Agent")
        print("    /chat <msg>     - Talk to an agent (/chat coding: write a function)")
        print("    /all <msg>      - All agents respond")
        print("    /image <prompt> - Generate an image")
        print("    /audit <code>   - Security audit")
        print("    /reason <prob>  - Deep reasoning")
        print("    /db <query>     - Database query")
        print("    /status         - System status")
        print("    /ui             - Launch web UI")
        print("    /quit           - Exit")
        print("=" * 60 + "\n")

        status = asyncio.run(self.initialize())
        print(f"  Ollama: {len(status['ollama_available'])} available")
        hf_count = len(status.get('hf_models', []))
        if hf_count:
            print(f"  HF Models: {hf_count} configured")
        else:
            print("  HF Models: disabled")
        print(f"  Agents: {status['agents']}\n")

        while True:
            try:
                cmd = input("🏛️  ").strip()
                if not cmd:
                    continue
                if cmd == "/quit":
                    break
                elif cmd == "/status":
                    print(f"  Ollama: {len(status['ollama_available'])} available")
                    hf_count = len(status.get('hf_models', []))
                    if hf_count:
                        print(f"  HF: {hf_count} models")
                    else:
                        print("  HF: disabled")
                    print(f"  Agents: {status['agents']}")
                elif cmd == "/ui":
                    self.run_ui()
                elif cmd.startswith("/plan "):
                    r = cmd[6:]
                    result = asyncio.run(self.process(r))
                    out = result.get("final_output", result.get("error", ""))
                    print(f"\n{out[:2000]}\n")
                elif cmd.startswith("/image "):
                    r = cmd[7:]
                    result = asyncio.run(self.generate_image(r))
                    print(f"\n{result}\n")
                elif cmd.startswith("/audit "):
                    r = cmd[7:]
                    result = asyncio.run(self.security_audit(r))
                    print(f"\n{result}\n")
                elif cmd.startswith("/reason "):
                    r = cmd[8:]
                    result = asyncio.run(self.chat(r, "reasoning"))
                    print(f"\n{result}\n")
                elif cmd.startswith("/db "):
                    r = cmd[4:]
                    result = asyncio.run(self.query_database(r))
                    print(f"\n{result}\n")
                elif cmd.startswith("/all "):
                    r = cmd[5:]
                    result = asyncio.run(self.multi_agent(r))
                    for agent, resp in result.items():
                        if agent != "_merged":
                            print(f"\n--- {agent} ---\n{resp[:300]}...")
                elif cmd.startswith("/chat "):
                    rest = cmd[6:]
                    if ":" in rest:
                        agent, msg = rest.split(":", 1)
                        response = asyncio.run(self.chat(msg.strip(), agent.strip()))
                    else:
                        response = asyncio.run(self.chat(rest))
                    print(f"\n{response}\n")
                else:
                    response = asyncio.run(self.chat(cmd))
                    print(f"\n{response}\n")
            except KeyboardInterrupt:
                break
            except Exception as e:
                print(f"  Error: {e}")

        print("\n  Council adjourned. Goodbye!\n")


def main():
    import argparse

    parser = argparse.ArgumentParser(description="AI Council v3 — Multi-Agent System")
    parser.add_argument("--ui", action="store_true", help="Launch Streamlit UI")
    parser.add_argument("--cli", action="store_true", help="Interactive CLI mode")
    parser.add_argument("--plan", type=str, help="Full council project plan")
    parser.add_argument("--chat", type=str, help="Chat with an agent")
    parser.add_argument("--agent", type=str, default="chief", help="Agent type")
    parser.add_argument("--image", type=str, help="Generate an image from prompt")
    parser.add_argument("--audit", type=str, help="Security audit code/text")
    parser.add_argument("--reason", type=str, help="Deep reasoning on a problem")
    parser.add_argument("--db", type=str, help="Database/SQL query")

    args = parser.parse_args()
    app = CouncilApp()

    if args.ui:
        app.run_ui()
    elif args.cli:
        app.interactive_cli()
    elif args.plan:
        result = asyncio.run(app.process(args.plan))
        print(result.get("final_output", result.get("error", "No output")))
    elif args.image:
        result = asyncio.run(app.generate_image(args.image))
        print(result)
    elif args.audit:
        result = asyncio.run(app.security_audit(args.audit))
        print(result)
    elif args.reason:
        result = asyncio.run(app.chat(args.reason, "reasoning"))
        print(result)
    elif args.db:
        result = asyncio.run(app.query_database(args.db))
        print(result)
    elif args.chat:
        response = asyncio.run(app.chat(args.chat, args.agent))
        print(response)
    else:
        app.interactive_cli()


if __name__ == "__main__":
    main()
