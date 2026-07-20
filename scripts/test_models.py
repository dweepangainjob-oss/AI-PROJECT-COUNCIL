"""
Enhanced test_models CLI with per-model log files and automatic redirect canonicalization.
Usage examples:
  python scripts\test_models.py --hf --hf-model phi_4 --log-dir logs
  python scripts\test_models.py --hf --all-hf --limit 20 --log-dir logs --apply-redirects

If --apply-redirects is used, config.yaml will be backed up to config.yaml.bak (only once) and model_id values replaced with canonical redirected ids.
"""
import asyncio
import argparse
import os
import sys
import time
import json
from pathlib import Path
import yaml
import httpx

sys.path.insert(0, os.getcwd())
from models.ollama_client import OllamaClient
from models.huggingface_client import HuggingFaceClient

# Helper to mask Authorization header values
def _mask_headers(h: dict) -> dict:
    if not h:
        return {}
    out = dict(h)
    for k in list(out.keys()):
        if k.lower() == 'authorization':
            out[k] = 'Bearer ****'
    return out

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

async def hf_metadata_check(hf: HuggingFaceClient, model_key: str, timeout: float = 15.0, proxies=None):
    cfg = hf.get_model_config(model_key)
    model_id = cfg.get('model_id') if isinstance(cfg, dict) else str(cfg)
    url = f"https://huggingface.co/api/models/{model_id}"
    kwargs = {"timeout": timeout}
    if proxies:
        kwargs['proxies'] = proxies
    try:
        async with httpx.AsyncClient(trust_env=hf.trust_env, **kwargs) as client:
            r = await client.get(url, follow_redirects=False)
            return r.status_code, r.headers.get('location'), r.text[:400], dict(r.headers)
    except Exception as e:
        return None, None, str(e), {}

# extract canonical model id from redirect location
def _extract_canonical_model_id(location: str) -> str | None:
    if not location:
        return None
    try:
        # If location contains '/api/models/', grab trailing path
        if '/api/models/' in location:
            return location.split('/api/models/')[-1].lstrip('/')
        # if it's a full huggingface.co model URL
        parts = location.split('huggingface.co/')
        if len(parts) > 1:
            return parts[-1].lstrip('/')
        # fallback: last two path segments
        segs = location.strip('/').split('/')
        if len(segs) >= 2:
            return '/'.join(segs[-2:])
        return location.strip('/')
    except Exception:
        return None

async def run_hf_test(model_key: str = None, all_models: bool = False, limit: int = None, delay: float = 0.5, log_dir: str | None = None, apply_redirects: bool = False):
    print("\n=== Hugging Face Test ===")
    hf = HuggingFaceClient()
    print("HF token resolved:", bool(hf._token))

    keys = list(hf.models.keys())
    if not keys:
        print("No Hugging Face models configured in config.yaml")
        return

    if all_models:
        targets = keys[:limit] if limit else keys
    elif model_key:
        if model_key not in hf.models:
            print(f"Model key {model_key} not found in config. Available: {keys}")
            return
        targets = [model_key]
    else:
        targets = [keys[0]]

    log_path = Path(log_dir) if log_dir else None
    if log_path:
        log_path.mkdir(parents=True, exist_ok=True)

    # load config for possible update
    cfg_path = Path('config.yaml')
    cfg = None
    if cfg_path.exists():
        cfg = yaml.safe_load(cfg_path.read_text(encoding='utf-8')) or {}

    applied_backup = False

    for k in targets:
        print('\n---')
        print('Model key:', k)
        status, location, snippet, headers = await hf_metadata_check(hf, k, proxies=hf.proxies)
        print('Metadata HTTP status:', status, 'redirect_to:', location)
        if status == 200:
            print('Metadata OK (snippet):', snippet[:200])
        elif status is None:
            print('Metadata error:', snippet)
        else:
            print('Metadata note/snippet:', snippet[:200])

        # Prepare detailed log structure
        log = {
            'model_key': k,
            'configured_model_id': (hf.models[k].get('model_id') if isinstance(hf.models[k], dict) else str(hf.models[k])) if hf.models else None,
            'metadata_status': status,
            'redirect_location': location,
            'metadata_headers': _mask_headers(headers),
            'metadata_snippet': snippet,
            'inference': None,
            'inference_error': None,
        }

        canonical = None
        if location:
            canonical = _extract_canonical_model_id(location)
            print('Suggested canonical model id:', canonical)
            log['suggested_canonical'] = canonical
            # write suggested_model_id into cfg under huggingface.models[k].suggested_model_id
            if cfg is not None:
                hg = cfg.setdefault('huggingface', {})
                models_section = hg.setdefault('models', {})
                model_entry = models_section.setdefault(k, {})
                model_entry['suggested_model_id'] = canonical
                # if apply_redirects, replace model_id with canonical and backup config once
                if apply_redirects:
                    if not applied_backup:
                        bak = cfg_path.with_suffix('.yaml.bak')
                        if not bak.exists():
                            cfg_path.rename(bak)
                            # reload from backup path into cfg (we already have cfg content)
                            print('Backed up original config.yaml to', bak.as_posix())
                        applied_backup = True
                    # update live config variable
                    model_entry['model_id'] = canonical
                    print(f"Applied redirect: set huggingface.models.{k}.model_id = {canonical}")
        # Run inference only if token present
        if hf._token:
            try:
                out = await hf.query_text(k, 'Say hello in one sentence', system_prompt='You are a helpful assistant.')
                print('HF inference output:', out)
                log['inference'] = out
            except Exception as e:
                print('HF inference failed:', e)
                log['inference_error'] = str(e)

        # Write per-model log file if requested
        if log_path:
            fname = (log_path / f"{k}.log").as_posix()
            try:
                with open(fname, 'w', encoding='utf-8') as f:
                    json.dump(log, f, indent=2, ensure_ascii=False)
                print('Wrote detailed log to', fname)
            except Exception as e:
                print('Failed to write log file:', e)

        if delay:
            time.sleep(delay)

    # After loop, if apply_redirects and cfg changed, write updated config.yaml
    if apply_redirects and cfg is not None:
        try:
            # Write updated config back to config.yaml (overwrites); original already backed up once above
            new_text = yaml.safe_dump(cfg, sort_keys=False, allow_unicode=True)
            Path('config.yaml').write_text(new_text, encoding='utf-8')
            print('Updated config.yaml with suggested/redirected model_id entries (original backed up).')
        except Exception as e:
            print('Failed to write updated config.yaml:', e)

async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--ollama', action='store_true', help='Run Ollama test')
    parser.add_argument('--hf', action='store_true', help='Run Hugging Face test')
    parser.add_argument('--hf-model', type=str, help='Single HF model key to test')
    parser.add_argument('--all-hf', action='store_true', help='Run HF check across all configured HF models (use --limit to cap)')
    parser.add_argument('--limit', type=int, default=None, help='Limit number of HF models when --all-hf is set')
    parser.add_argument('--delay', type=float, default=0.5, help='Seconds to wait between HF model checks')
    parser.add_argument('--log-dir', type=str, default=None, help='Directory to write per-model detailed logs (JSON)')
    parser.add_argument('--apply-redirects', action='store_true', help='If redirect found, write suggested_model_id and optionally replace model_id in config.yaml (backed up)')
    args = parser.parse_args()

    ran = False
    if args.ollama:
        ran = True
        await run_ollama_test()
    if args.hf:
        ran = True
        await run_hf_test(model_key=args.hf_model, all_models=args.all_hf, limit=args.limit, delay=args.delay, log_dir=args.log_dir, apply_redirects=args.apply_redirects)
    if not ran:
        # default: run both but skip heavy HF scans
        await run_ollama_test()
        await run_hf_test(log_dir=args.log_dir)

if __name__ == '__main__':
    asyncio.run(main())
