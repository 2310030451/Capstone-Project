import json
import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types
from json_repair import repair_json

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

_client = None


def get_gemini_client():
    global _client

    if _client is None:
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise RuntimeError(
                "GEMINI_API_KEY is missing from backend/.env"
            )

        _client = genai.Client(api_key=api_key)

    return _client


def generate_text(prompt):
    model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

    response = get_gemini_client().models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.2
        )
    )

    if not response.text:
        raise RuntimeError("Gemini returned an empty response.")

    return response.text.strip()


def generate_json(prompt):
    model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

    response = get_gemini_client().models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.2,
            response_mime_type="application/json"
        )
    )

    if not response.text:
        raise RuntimeError("Gemini returned an empty response.")

    raw = response.text.strip()

    if raw.startswith("```"):
        raw = raw.split("\n", 1)[-1]
        if raw.endswith("```"):
            raw = raw[:-3].strip()

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        try:
            repaired = repair_json(raw)
            return json.loads(repaired)
        except Exception as exc:
            raise RuntimeError(
                f"Gemini returned invalid JSON and repair failed: {exc}"
            ) from exc
