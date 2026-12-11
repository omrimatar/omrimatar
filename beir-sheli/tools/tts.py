"""הקראה בעברית (Edge TTS) עם תזמון לכל מילה – בשביל כתוביות מסונכרנות.

כל שורה נשמרת במטמון (build/cache/tts) לפי הטקסט והקול, כך שהרצה חוזרת לא מקריאה שוב.
"""
import asyncio
import hashlib
import json
import os
import ssl
import subprocess

import certifi
import edge_tts
import edge_tts.communicate as _comm

# Edge TTS משתמש תמיד ב-certifi. אם בסביבה מוגדר CA אחר (למשל פרוקסי ארגוני) – נשתמש בו.
_cafile = os.environ.get("SSL_CERT_FILE") or os.environ.get("REQUESTS_CA_BUNDLE") or certifi.where()
_comm.SSL_CTX = ssl.create_default_context(cafile=_cafile)


def audio_duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    return float(out)


async def _synth(text, voice, rate, pitch, mp3_path):
    com = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    words = []
    with open(mp3_path, "wb") as f:
        async for chunk in com.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "w": chunk["text"],
                    "s": chunk["offset"] / 1e7,
                    "d": chunk["duration"] / 1e7,
                })
    return words


def synth(text, voice, cache_dir, rate="+0%", pitch="+0Hz"):
    """מחזיר (קובץ mp3, משך בשניות, רשימת מילים עם זמני התחלה)."""
    os.makedirs(cache_dir, exist_ok=True)
    key = hashlib.sha1(json.dumps([text, voice, rate, pitch], ensure_ascii=False).encode()).hexdigest()[:16]
    mp3 = os.path.join(cache_dir, key + ".mp3")
    meta = os.path.join(cache_dir, key + ".json")
    if os.path.exists(mp3) and os.path.exists(meta) and os.path.getsize(mp3) > 0:
        with open(meta, encoding="utf-8") as f:
            m = json.load(f)
        return mp3, m["dur"], m["words"]
    for attempt in range(4):
        try:
            words = asyncio.run(_synth(text, voice, rate, pitch, mp3))
            break
        except Exception as e:  # רשת – ננסה שוב
            if attempt == 3:
                raise
            print(f"  TTS נכשל ({e}); מנסה שוב…")
    dur = audio_duration(mp3)
    with open(meta, "w", encoding="utf-8") as f:
        json.dump({"text": text, "voice": voice, "dur": dur, "words": words}, f, ensure_ascii=False)
    return mp3, dur, words
