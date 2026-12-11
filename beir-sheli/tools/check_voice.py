#!/usr/bin/env python3
"""בדיקת הגייה: מתמלל כל שורה מוקראת (Whisper בעברית) ומשווה למה שהיה אמור להיאמר.

    python3 tools/check_voice.py episodes/01-rikud-shekel

מילים שזוהו אחרת מסומנות ב-❌ – כנראה נשמעות לא טוב. מתקנים ב-pronunciation.json ומריצים שוב.
דורש: pip install faster-whisper (המודל יורד אוטומטית בפעם הראשונה, ~1.6GB).
"""
import json
import os
import re
import sys
import unicodedata
from difflib import SequenceMatcher

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import build  # noqa: E402

MODEL = os.environ.get("WHISPER_MODEL", "ivrit-ai/whisper-large-v3-turbo-ct2")


def pcm16k(path):
    """קורא קובץ קול ל-16kHz מונו (בלי תלות ב-PyAV)."""
    import subprocess
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def norm(s):
    s = "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c))
    s = re.sub(r"[^\w\s]", " ", s)
    return s.split()


def main():
    from faster_whisper import WhisperModel

    ep_dir = os.path.abspath(sys.argv[1])
    ep, cast, lex = build.load_episode(ep_dir)
    model = WhisperModel(MODEL, device="cpu", compute_type="int8")
    cache = os.path.join(ROOT, "build", "cache", "tts")
    bad = 0
    for si, shot in enumerate(ep["shots"]):
        for ln in shot.get("lines", []):
            if "audio" in ln:
                continue
            path, _, _, spoken = build.synth_line(ln, ep, cast, lex, cache)
            segs, _ = model.transcribe(pcm16k(path), language="he", beam_size=5, vad_filter=False)
            heard = " ".join(s.text.strip() for s in segs)
            got = norm(heard)
            marks = None
            # משווים גם לכתובית וגם לטקסט ההקראה (למשל "9,000" מול "תשעת אלפים") – ולוקחים את הקרוב
            for ref in {ln["text"], ln.get("say", ln["text"])}:
                want = norm(ref)
                m = [f"{' '.join(want[a1:a2]) or '∅'} → {' '.join(got[b1:b2]) or '∅'}"
                     for op, a1, a2, b1, b2 in SequenceMatcher(None, want, got).get_opcodes() if op != "equal"]
                if marks is None or len(m) < len(marks):
                    marks = m
            ok = not marks
            bad += not ok
            print(f"{'✅' if ok else '❌'} [{si}] {ln['text']}")
            if not ok:
                print(f"     הוקרא: {spoken}")
                print(f"     נשמע:  {heard}")
                print(f"     הבדלים: {' | '.join(marks)}")
    print(f"\n{bad} שורות עם הבדלים." if bad else "\nהכל נשמע כמו שצריך.")


if __name__ == "__main__":
    main()
