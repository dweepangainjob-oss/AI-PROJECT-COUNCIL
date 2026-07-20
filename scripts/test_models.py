import asyncio
import os
import sys
from pathlib import Path

sys.path.insert(0, os.getcwd())

from models.ollama_client import OllamaClient
from models.huggingface_client import HuggingFaceClient

async def run_ollama_test():
    print("\n=== Ollama Test ===")
    client = OllamaClient()
    status = await client.check_availability()
    print("Configured Ollama models availability:", status)
    available = [k for k, v in status.items() if v]
    if not available:
        print("No configured Ollama models are available. Check your local Ollama daemon and model IDs.")
        return
    mk = available[0]
    print(f"Running sample generate on model_key={mk} (model_id={client.models[mk].model_id})")
    out = await client.generate(mk, "Say hello in one sentence", system_prompt="You are a helpful assistant.")
    print("Ollama output:\n", out)

async def run_hf_test():
    print("\n=== Hugging Face Test ===")
    hf = HuggingFaceClient()
    # show token info (do not print token)
    print("HF token resolved:", bool(hf._token))
    if not hf.models:
        print("No Hugging Face models configured in config.yaml")
        return
    # metadata ping for first configured model
    first_key = next(iter(hf.models.keys()))
    cfg = hf.get_model_config(first_key)
    model_id = cfg.get('model_id') if isinstance(cfg, dict) else str(cfg)
    print(f"Checking metadata for {first_key} -> {model_id}")
    # perform a small chat/test inference only if token exists
    if hf._token:
        try:
            out = await hf.query_text(first_key, "Say hello in one sentence", system_prompt="You are a helpful assistant.")
            print("HF inference output:\n", out)
        except Exception as e:
            print("HF inference failed:", e)
    else:
        print("No HF token available; skipping gated inference. Metadata checks created in docs/hf_model_status.*")

async def main():
    await run_ollama_test()
    await run_hf_test()

if __name__ == '__main__':
    asyncio.run(main())
