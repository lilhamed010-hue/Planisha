"""
Simple HuggingFace Inference client using `requests`.

Provides:
- ask_ai(prompt, max_tokens=256): returns generated string

Behavior:
- Reads API key from `HF_API_KEY` or `HUGGINGFACE_API_KEY` environment variable
- Calls the Inference API endpoint for model `phi-3-mini` by default
- Handles rate limits (429) and transient server errors with exponential backoff
- Basic parsing of responses (JSON or plain text)

Usage (PowerShell):
$env:HF_API_KEY="<your_key>"
python .\hf_client.py

"""

from __future__ import annotations

import os
import time
import logging
from typing import Optional

import requests


logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)


DEFAULT_MODEL = "phi-3-mini"
HF_ENV_VARS = ("HF_API_KEY", "HUGGINGFACE_API_KEY")


def _get_api_key() -> str:
    for name in HF_ENV_VARS:
        val = os.environ.get(name)
        if val:
            return val
    raise RuntimeError(
        "HuggingFace API key not found. Set environment variable HF_API_KEY or HUGGINGFACE_API_KEY"
    )


def _parse_response(resp: requests.Response) -> str:
    content_type = resp.headers.get("Content-Type", "")
    # JSON responses
    if "application/json" in content_type:
        try:
            j = resp.json()
        except Exception:
            return resp.text or ""

        # HF text-generation usually returns a list of dicts with 'generated_text'
        if isinstance(j, list) and j:
            first = j[0]
            if isinstance(first, dict):
                # common keys
                for k in ("generated_text", "text", "output"):
                    if k in first and isinstance(first[k], str):
                        return first[k]
                # fallback: join values
                return str(first)
            return str(first)

        if isinstance(j, dict):
            # Some endpoints return {'generated_text': '...'}
            for k in ("generated_text", "text", "output"):
                if k in j and isinstance(j[k], str):
                    return j[k]
            # If an 'error' key exists, surface it
            if "error" in j:
                raise RuntimeError(f"Inference error: {j.get('error')}")
            # fallback: return string representation
            return str(j)

        return str(j)

    # Plain text or other
    return resp.text or ""


def ask_ai(
    prompt: str,
    max_tokens: int = 256,
    model: str = DEFAULT_MODEL,
    timeout: int = 30,
    max_retries: int = 5,
    backoff_factor: float = 1.5,
) -> str:
    """Send `prompt` to HuggingFace Inference API and return the generated text.

    Parameters
    - prompt: user prompt string
    - max_tokens: approximate max new tokens to request
    - model: model id (default: 'phi-3-mini')
    - timeout: request timeout seconds
    - max_retries: number of attempts on 429/5xx or network errors
    - backoff_factor: multiplier for exponential backoff sleep

    Raises RuntimeError on unrecoverable errors (auth, client error) and returns
    the model output string on success.
    """

    api_key = _get_api_key()
    url = f"https://api-inference.huggingface.co/models/{model}"

    headers = {"Authorization": f"Bearer {api_key}"}

    payload = {
        "inputs": prompt,
        "parameters": {"max_new_tokens": int(max_tokens)},
    }

    attempt = 0
    while attempt < max_retries:
        attempt += 1
        try:
            resp = requests.post(url, headers=headers, json=payload, timeout=timeout)
        except requests.RequestException as exc:
            # Network-level errors: backoff and retry
            wait = backoff_factor ** attempt
            logger.warning(
                "Network error on attempt %d/%d: %s — retrying in %.1fs",
                attempt,
                max_retries,
                exc,
                wait,
            )
            time.sleep(wait)
            continue

        status = resp.status_code
        if status == 200:
            try:
                return _parse_response(resp)
            except Exception as exc:
                # If parsing fails, don't immediately retry unless it's a server error
                logger.error("Failed to parse HF response: %s", exc)
                raise

        # Rate limited
        if status == 429:
            # Respect Retry-After header if provided
            retry_after = resp.headers.get("Retry-After")
            if retry_after:
                try:
                    wait = float(retry_after)
                except Exception:
                    wait = backoff_factor ** attempt
            else:
                wait = backoff_factor ** attempt

            logger.warning(
                "Rate limited (429) on attempt %d/%d — sleeping %.1fs and retrying",
                attempt,
                max_retries,
                wait,
            )
            time.sleep(wait)
            continue

        # Server errors, transient
        if 500 <= status < 600:
            wait = backoff_factor ** attempt
            logger.warning(
                "Server error %d on attempt %d/%d — sleeping %.1fs and retrying",
                status,
                attempt,
                max_retries,
                wait,
            )
            time.sleep(wait)
            continue

        # Unauthorized / Forbidden — don't retry
        if status in (401, 403):
            raise RuntimeError(
                f"Authentication failed (HTTP {status}). Check your HF API key and permissions."
            )

        # Other client errors — surface message
        text = resp.text.strip()
        msg = f"Inference request failed with status {status}: {text}"
        # Try to extract JSON error message
        try:
            j = resp.json()
            if isinstance(j, dict) and "error" in j:
                msg = f"Inference error ({status}): {j.get('error')}"
        except Exception:
            pass

        # For other 4xx errors (not rate limit), raise
        raise RuntimeError(msg)

    # If we exit loop, we exhausted retries
    raise RuntimeError(f"Failed after {max_retries} attempts due to rate limits or network errors")


if __name__ == "__main__":
    # Simple interactive example to sanity-check the client.
    try:
        sample = (
            "درود! لطفاً یک خلاصه کوتاه (به فارسی) دربارهٔ مدیریت زمان با تکنیک پومودورو بنویسید."
        )
        print("Using model:", DEFAULT_MODEL)
        print("Prompt:\n", sample)
        out = ask_ai(sample, max_tokens=128)
        print("\n--- OUTPUT ---\n")
        print(out)
    except Exception as e:
        print("Error:", e)
        raise
