import asyncio
import argparse
import os
import sys
import time
from pathlib import Path

sys.path.insert(0, os.getcwd())

from models.ollama_client import OllamaClient
from models.huggingface_client import HuggingFaceClient
import httpx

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

async def hf_metadata_check(hf: HuggingFaceClient, model_key: str, timeout: float = 15.0):
    cfg = hf.get_model_config(model_key)
    model_id = cfg.get('model_id') if isinstance(cfg, dict) else str(cfg)
    url = f"https://huggingface.co/api/models/{model_id}"
    kwargs = {"timeout": timeout}
    if hf.proxies:
        kwargs["proxies"] = hf.proxies
    async with httpx.AsyncClient(trust_env=hf.trust_env, **kwargs) as client:
        try:
            r = await client.get(url, follow_redirects=False)
            return r.status_code, r.headers.get('location'), r.text[:400]
        except Exception as e:
            return None, None, str(e)

async def run_hf_test(model_key: str = None, all_models: bool = False, limit: int = None, delay: float = 0.5):
    print("\n=== Hugging Face Test ===")
    # honor HF_DUMP_BODY flag if set in env
    dump_bodies = os.environ.get('HF_DUMP_BODY', '0') not in ('0', '', None, 'False', 'false')
    if dump_bodies:
        print('[INFO] HF_DUMP_BODY is enabled: request/response bodies will be logged to debug')
    hf = HuggingFaceClient()
    print("HF token resolved:", bool(hf._token))
    keys = list(hf.models.keys())
    if not keys:
        print("No Hugging Face models configured in config.yaml")
        return
    targets = []
    if all_models:
        targets = keys[:limit] if limit else keys
    elif model_key:
        if model_key not in hf.models:
            print(f"Model key {model_key} not found in config. Available: {keys}")
            return
        targets = [model_key]
    else:
        targets = [keys[0]]

    for k in targets:
        print('\n---')
        print('Model key:', k)
        status, location, snippet = await hf_metadata_check(hf, k)
        print('Metadata HTTP status:', status, 'redirect_to:', location)
        if status == 200:
            print('Metadata OK (snippet):', snippet[:200])
        elif status is None:
            print('Metadata error:', snippet)
        else:
            print('Metadata note/snippet:', snippet[:200])
        # run inference if token present
        if hf._token:
            try:
                out = await hf.query_text(k, 'Say hello in one sentence', system_prompt='You are a helpful assistant.')
                print('HF inference output:', out)
            except Exception as e:
                print('HF inference failed:', e)
        else:
            print('Skipping inference (no HF token).')
        if delay:
            time.sleep(delay)

async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--ollama', action='store_true', help='Run Ollama test')
    parser.add_argument('--hf', action='store_true', help='Run Hugging Face test')
    parser.add_argument('--hf-model', type=str, help='Single HF model key to test')
    parser.add_argument('--all-hf', action='store_true', help='Run HF check across all configured HF models (use --limit to cap)')
    parser.add_argument('--limit', type=int, default=None, help='Limit number of HF models when --all-hf is set')
    parser.add_argument('--delay', type=float, default=0.5, help='Seconds to wait between HF model checks')
    args = parser.parse_args()

    ran = False
    if args.ollama:
        ran = True
        await run_ollama_test()
    if args.hf:
        ran = True
        await run_hf_test(model_key=args.hf_model, all_models=args.all_hf, limit=args.limit, delay=args.delay)
    if not ran:
        # default: run both but skip heavy HF scans
        await run_ollama_test()
        await run_hf_test()

if __name__ == '__main__':
    asyncio.run(main())
