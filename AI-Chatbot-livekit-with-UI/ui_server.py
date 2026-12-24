import json
import os
import uuid
from pathlib import Path

import aiohttp
from aiohttp import web
from dotenv import load_dotenv
from livekit.api import AccessToken, VideoGrants

from prompt_store import (
    DEFAULT_INSTRUCTIONS,
    load_instructions,
    save_instructions,
)

load_dotenv(override=True)

UI_DIR = Path(__file__).with_name("ui")
VALID_FEELINGS = {
    "calm",
    "warm",
    "curious",
    "unsure",
    "delighted",
    "startled",
    "angry",
    "deflated",
    "docile",
    "disdainful",
    "neutral",
}
VALID_GESTURES = {"soft-nod", "hard-nod", "tilt", "glance", "shake", "lean-in"}


def _livekit_credentials() -> tuple[str, str, str, bool]:
    url = os.getenv("LIVEKIT_URL", "").strip()
    key = os.getenv("LIVEKIT_API_KEY", "").strip()
    secret = os.getenv("LIVEKIT_API_SECRET", "").strip()
    is_placeholder = (
        not url
        or not key
        or not secret
        or "your-project" in url
        or key == "your_api_key"
        or secret == "your_api_secret"
    )
    return url, key, secret, not is_placeholder


async def handle_index(_request: web.Request) -> web.FileResponse:
    return web.FileResponse(
        UI_DIR / "index.html",
        headers={"Cache-Control": "no-store"},
    )


async def handle_get_instructions(_request: web.Request) -> web.Response:
    return web.json_response(
        {
            "instructions": load_instructions(),
            "defaultInstructions": DEFAULT_INSTRUCTIONS,
        }
    )


def _mask_key(key: str) -> str:
    if not key:
        return "Not set"
    if len(key) <= 8:
        return "••••"
    return f"{key[:4]}••••{key[-4:]}"


def _update_env_file(updates: dict[str, str]) -> None:
    env_path = Path(__file__).with_name(".env")
    lines: list[str] = []
    if env_path.exists():
        lines = env_path.read_text(encoding="utf-8").splitlines()
    remaining = dict(updates)
    new_lines: list[str] = []
    for line in lines:
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in line:
            new_lines.append(line)
            continue
        k, _ = line.split("=", 1)
        k_clean = k.strip()
        if k_clean in remaining:
            new_lines.append(f"{k_clean}={remaining.pop(k_clean)}")
        else:
            new_lines.append(line)
    for k_clean, v in remaining.items():
        new_lines.append(f"{k_clean}={v}")
    env_path.write_text("\n".join(new_lines) + "\n", encoding="utf-8")


async def handle_status(_request: web.Request) -> web.Response:
    _, _, _, voice_ready = _livekit_credentials()
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
    return web.json_response(
        {
            "configured": voice_ready or bool(gemini_key),
            "voiceConfigured": voice_ready,
            "chatConfigured": bool(gemini_key),
            "geminiKeyMasked": _mask_key(gemini_key),
            "model": model,
            "engine": "Zatics Labs Voice Engine",
        }
    )


async def handle_save_gemini_key(request: web.Request) -> web.Response:
    try:
        payload = await request.json()
    except Exception:
        return web.json_response({"error": "Invalid JSON body"}, status=400)

    api_key = str(payload.get("apiKey") or "").strip()
    model = str(payload.get("model") or "").strip()
    if not api_key:
        return web.json_response({"error": "apiKey must be non-empty"}, status=400)

    updates = {"GEMINI_API_KEY": api_key}
    os.environ["GEMINI_API_KEY"] = api_key
    if model:
        updates["GEMINI_MODEL"] = model
        os.environ["GEMINI_MODEL"] = model
    else:
        model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()

    _update_env_file(updates)
    return web.json_response(
        {
            "ok": True,
            "geminiKeyMasked": _mask_key(api_key),
            "model": model,
        }
    )


async def handle_save_instructions(request: web.Request) -> web.Response:
    try:
        payload = await request.json()
    except Exception:
        return web.json_response({"error": "Invalid JSON body"}, status=400)

    instructions = payload.get("instructions")
    if not isinstance(instructions, str) or not instructions.strip():
        return web.json_response(
            {"error": "instructions must be a non-empty string"}, status=400
        )

    saved = save_instructions(instructions)
    return web.json_response({"ok": True, "instructions": saved})


async def handle_create_token(request: web.Request) -> web.Response:
    livekit_url, api_key, api_secret, voice_ready = _livekit_credentials()
    if not voice_ready:
        return web.json_response(
            {
                "error": (
                    "Real-time voice requires valid LIVEKIT_URL, LIVEKIT_API_KEY, "
                    "and LIVEKIT_API_SECRET in .env."
                )
            },
            status=500,
        )

    payload: dict = {}
    if request.can_read_body:
        try:
            body = await request.text()
            if body.strip():
                payload = json.loads(body)
        except Exception:
            return web.json_response({"error": "Invalid JSON body"}, status=400)

    raw_instructions = payload.get("instructions")
    if isinstance(raw_instructions, str) and raw_instructions.strip():
        active_instructions = save_instructions(raw_instructions)
    else:
        active_instructions = load_instructions()

    room_name = (
        str(payload.get("roomName") or "").strip()
        or f"voice-room-{uuid.uuid4().hex[:8]}"
    )
    participant_name = str(payload.get("participantName") or "").strip() or "Speaker"
    participant_identity = f"user-{uuid.uuid4().hex[:8]}"

    token = (
        AccessToken(api_key, api_secret)
        .with_identity(participant_identity)
        .with_name(participant_name)
        .with_metadata(json.dumps({"instructions": active_instructions}))
        .with_grants(VideoGrants(room_join=True, room=room_name))
        .to_jwt()
    )

    return web.json_response(
        {
            "serverUrl": livekit_url,
            "roomName": room_name,
            "participantToken": token,
            "participantName": participant_name,
            "instructions": active_instructions,
        }
    )


async def handle_chat(request: web.Request) -> web.Response:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
    if not api_key:
        return web.json_response(
            {"error": "Missing GEMINI_API_KEY in .env"},
            status=500,
        )

    try:
        payload = await request.json()
    except Exception:
        return web.json_response({"error": "Invalid JSON body"}, status=400)

    message = str(payload.get("message") or "").strip()
    if not message:
        return web.json_response({"error": "message must be non-empty"}, status=400)

    raw_instructions = payload.get("instructions")
    if isinstance(raw_instructions, str) and raw_instructions.strip():
        instructions = save_instructions(raw_instructions)
    else:
        instructions = load_instructions()

    system_prompt = (
        f"{instructions}\n\n"
        "Respond as JSON with keys: "
        '"reply" (string, concise spoken response), '
        '"feeling" (one of: calm, warm, curious, unsure, delighted, startled, angry, deflated, docile, disdainful, neutral), '
        '"gesture" (one of: soft-nod, hard-nod, tilt, glance, shake, lean-in, none).'
    )

    contents = []
    history = payload.get("history")
    if isinstance(history, list):
        for item in history[-12:]:
            if not isinstance(item, dict):
                continue
            role = "model" if item.get("role") == "model" else "user"
            text = str(item.get("text") or "").strip()
            if text:
                contents.append({"role": role, "parts": [{"text": text}]})
    contents.append({"role": "user", "parts": [{"text": message}]})

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}"
        f":generateContent?key={api_key}"
    )
    body = {
        "systemInstruction": {"parts": [{"text": system_prompt}]},
        "contents": contents,
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": 0.7,
        },
    }

    try:
        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=body, timeout=aiohttp.ClientTimeout(total=30)) as resp:
                raw = await resp.text()
                if resp.status >= 400:
                    return web.json_response(
                        {"error": f"API error ({resp.status}): {raw}"},
                        status=resp.status,
                    )
                data = json.loads(raw)
    except Exception as exc:
        return web.json_response({"error": f"Upstream request failed: {exc}"}, status=502)

    text_out = ""
    try:
        parts = data["candidates"][0]["content"]["parts"]
        text_out = "".join(p.get("text", "") for p in parts).strip()
    except (KeyError, IndexError, TypeError):
        return web.json_response({"error": "Empty response from model"}, status=502)

    reply = text_out
    feeling = "warm"
    gesture = "soft-nod"
    try:
        parsed = json.loads(text_out)
        if isinstance(parsed, dict):
            reply = str(parsed.get("reply") or "").strip() or text_out
            cand_feeling = str(parsed.get("feeling") or "").strip().lower()
            cand_gesture = str(parsed.get("gesture") or "").strip().lower()
            if cand_feeling in VALID_FEELINGS:
                feeling = cand_feeling
            if cand_gesture in VALID_GESTURES:
                gesture = cand_gesture
            elif cand_gesture == "none":
                gesture = ""
    except json.JSONDecodeError:
        pass

    return web.json_response(
        {
            "reply": reply,
            "feeling": feeling,
            "gesture": gesture,
            "model": model,
        }
    )


def create_app() -> web.Application:
    app = web.Application()
    app.router.add_get("/", handle_index)
    app.router.add_get("/api/status", handle_status)
    app.router.add_get("/api/instructions", handle_get_instructions)
    app.router.add_post("/api/instructions", handle_save_instructions)
    app.router.add_post("/api/token", handle_create_token)
    app.router.add_post("/api/chat", handle_chat)
    app.router.add_post("/api/gemini-key", handle_save_gemini_key)
    app.router.add_static("/static/", UI_DIR, show_index=False)
    return app


if __name__ == "__main__":
    port = int(os.getenv("UI_PORT", os.getenv("PORT", "8000")))
    print(f"Zatics Labs Voice Agent running at http://localhost:{port}")
    web.run_app(create_app(), host="127.0.0.1", port=port)
