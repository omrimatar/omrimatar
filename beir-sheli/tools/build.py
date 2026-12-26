#!/usr/bin/env python3
"""בונה פרק 'בעיר שלי' מקובץ תסריט JSON לסרטון MP4 אנכי.

שימוש:
    python3 tools/build.py episodes/01-rikud-shekel            # סרטון מלא
    python3 tools/build.py episodes/01-rikud-shekel --draft    # טיוטה מהירה (רזולוציה נמוכה)
    python3 tools/build.py episodes/01-rikud-shekel --no-render  # רק קול+טיימליין (לתצוגה מקדימה בדפדפן)
    python3 tools/build.py episodes/01-rikud-shekel --stills 1,5,12  # תמונות בודדות לבדיקה (או --stills auto: תמונה מכל שוט)
"""
import argparse
import json
import os
import random
import re
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)

import audio  # noqa: E402
import tts  # noqa: E402

PUNCT = ".,:;!?…\"'״׳()–-"


# ---------- זמנים ----------
_TIME_BASE = re.compile(r"^(start|end|L(\d+)(\.end)?|W(\d+)\.(\d+))?")
_TIME_OFF = re.compile(r"[+-][\d.]+")


def resolve_time(expr, shot):
    """ממיר ביטוי זמן לשניות מתחילת השוט.
    מספר | "end" | "end-0.5" | "L1" (תחילת שורה 1) | "L1.end+0.2" | "W0.3" (מילה 3 בשורה 0).
    אפשר כמה היסטים ברצף: "L1.end+0.5-0.2"."""
    if expr is None:
        return 0.0
    if isinstance(expr, (int, float)):
        return float(expr)
    s = str(expr).replace(" ", "")
    m = _TIME_BASE.match(s)
    rest = s[m.end():]
    offs = _TIME_OFF.findall(rest)
    if "".join(offs) != rest or (not m.group(0) and not offs):
        raise ValueError(f"ביטוי זמן לא מוכר: {expr!r}")
    kw, li, lend, wl, wi = m.group(1), m.group(2), m.group(3), m.group(4), m.group(5)
    base = 0.0
    if kw == "end":
        base = shot["_dur"]
    elif li is not None:
        ln = shot["_lines"][int(li)]
        base = ln["t"] + (ln["dur"] if lend else 0)
    elif wl is not None:
        ln = shot["_lines"][int(wl)]
        ws = ln["words"]
        idx = min(int(wi), len(ws) - 1)
        base = ln["t"] + ws[idx]["s"]
    return base + sum(float(o) for o in offs)


# ---------- כתוביות ----------
def _clean(w):
    return w.strip(PUNCT + " ")


def align_words(caption, words, dur):
    """מתאים את מילות הכתובית (עם פיסוק) לזמני המילים מההקראה."""
    tokens = caption.split()
    # מקף בודד נדבק למילה הקודמת
    merged = []
    for tk in tokens:
        if merged and _clean(tk) == "":
            merged[-1] += " " + tk
        else:
            merged.append(tk)
    tokens = merged
    spoken = [w for w in words if _clean(w["w"])]
    if spoken and len(spoken) == len(tokens):
        return [{"w": tk, "s": w["s"], "e": w["s"] + w["d"]} for tk, w in zip(tokens, spoken)]
    # אחרת – חלוקה לפי אורך המילים
    total = sum(len(t) + 2 for t in tokens) or 1
    out, acc = [], 0.0
    span = dur * 0.92
    for tk in tokens:
        d = span * (len(tk) + 2) / total
        out.append({"w": tk, "s": acc, "e": acc + d})
        acc += d
    return out


def group_captions(aligned, max_words=3, max_chars=15):
    groups, cur = [], []
    for w in aligned:
        cur.append(w)
        text = " ".join(x["w"] for x in cur)
        if len(cur) >= max_words or len(text) >= max_chars or w["w"].rstrip()[-1:] in ".,:!?…":
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    return groups


# ---------- הגייה ----------
_WORD = re.compile(r"[א-תְ-ׇA-Za-z0-9׳]+")


def load_lexicon(ep):
    lex = {}
    p = os.path.join(ROOT, "pronunciation.json")
    if os.path.exists(p):
        with open(p, encoding="utf-8") as f:
            lex = {k: v for k, v in json.load(f).items() if not k.startswith("_")}
    lex.update(ep.get("pronounce", {}))
    return lex


def apply_lexicon(text, lex, ellipsis_pause=False):
    """מחליף מילים לפי מילון ההגייה; '…' הופך לפסיק (הפסקה קצרה) כדי שהדיבור יזרום."""
    out = _WORD.sub(lambda m: lex.get(m.group(0), m.group(0)), text)
    if not ellipsis_pause:
        out = re.sub(r"\s*(…|\.\.\.)\s*", ", ", out)
        out = re.sub(r",\s*([,.!?])", r"\1", out)
    return out.strip(" ,")


def voice_for(ln, ep, cast):
    who = ln.get("who", ep.get("narrator"))
    v = dict(cast.get(who, {}).get("voice", {"name": "he-IL-AvriNeural"}))
    v.update({k: ln[k] for k in ("rate", "pitch") if k in ln})
    return who, v


def synth_line(ln, ep, cast, lex, cache_dir):
    """מקריא שורה. מחזיר (קובץ, משך, מילים, הטקסט שהוקרא בפועל)."""
    _, v = voice_for(ln, ep, cast)
    spoken = apply_lexicon(ln.get("say", ln["text"]), lex, ep.get("ellipsisPause", False))
    path, dur, words = tts.synth(spoken, v["name"], cache_dir, v.get("rate", "+0%"), v.get("pitch", "+0Hz"))
    return path, dur, words, spoken


def load_episode(ep_dir):
    with open(os.path.join(ep_dir, "episode.json"), encoding="utf-8") as f:
        ep = json.load(f)
    with open(os.path.join(ROOT, "cast.json"), encoding="utf-8") as f:
        cast = json.load(f)
    cast.update(ep.get("cast", {}))  # דמויות מיוחדות לפרק
    return ep, cast, load_lexicon(ep)


# ---------- בניית טיימליין ----------
def build_timeline(ep_dir, ep, cast, cache_dir, lex=None):
    d = {"lead": 0.1, "gap": 0.1, "tail": 0.25, "min": 1.0}
    d.update(ep.get("defaults", {}))
    lex = lex if lex is not None else load_lexicon(ep)
    narrator = ep.get("narrator")
    rng = random.Random(ep.get("seed", 11))
    t_global = 0.0
    shots_out, voices, sfx, music_spans = [], [], [], []

    for si, shot in enumerate(ep["shots"]):
        # 1) שורות – הקראה ותזמון
        lines = []
        cursor = shot.get("lead", d["lead"])
        for li, ln in enumerate(shot.get("lines", [])):
            who, _ = voice_for(ln, ep, cast)
            offset = 0.0
            if "audio" in ln:  # הקלטה אמיתית במקום קול ממוחשב
                path = os.path.join(ep_dir, ln["audio"])
                dur = tts.audio_duration(path)
                words = []
            else:
                path, dur, words, _ = synth_line(ln, ep, cast, lex, cache_dir)
                if words:  # חיתוך השקט שהקול מוסיף לפני ואחרי הדיבור
                    offset = max(0.0, words[0]["s"] - 0.03)
                    end = words[-1]["s"] + words[-1]["d"] + 0.12
                    dur = min(dur, end) - offset
                    words = [dict(w, s=w["s"] - offset) for w in words]
            if "at" in ln:
                cursor = float(ln["at"])
            elif li > 0:
                cursor += ln.get("gap", d["gap"])
            lines.append({"who": who, "text": ln["text"], "t": cursor, "dur": dur, "words": words, "offset": offset,
                          "vo": ln.get("vo", who == narrator), "path": path, "gain": ln.get("gain", 0), "echo": ln.get("echo", False)})
            cursor += dur
        dur = shot.get("dur")
        if dur is None:
            dur = max(cursor + shot.get("tail", d["tail"]), shot.get("min", d["min"]))
        shot["_lines"], shot["_dur"] = lines, float(dur)
        T = lambda e: resolve_time(e, shot)  # noqa: E731

        # 2) כתוביות
        captions = []
        for ln in lines:
            if ln["text"].strip() == "" or shot.get("captions") is False:
                continue
            aligned = align_words(ln["text"], [w for w in ln["words"] if "speech" not in w], ln["dur"])
            groups = group_captions(aligned)
            for gi, g in enumerate(groups):
                s = ln["t"] + g[0]["s"]
                e = ln["t"] + (groups[gi + 1][0]["s"] if gi + 1 < len(groups) else ln["dur"] + 0.2)
                captions.append({"text": " ".join(x["w"] for x in g), "s": s, "e": min(e, shot["_dur"]),
                                 "style": "vo" if ln["vo"] else "say", "who": cast.get(ln["who"], {}).get("name", "")})
            voices.append((ln["path"], t_global + ln["t"] - ln["offset"], ln["gain"], ln["echo"]))

        # 3) שחקנים
        actors = []
        for a in shot.get("actors", []):
            cid = a.get("cast", a["id"])
            look = dict(cast.get(cid, {}))
            look.pop("voice", None)
            look.update(ep.get("looks", {}).get(cid, {}))  # שינוי מראה לכל הפרק (למשל צמיד)
            look.update(a.get("look", {}))

            def sched(v, default):
                if v is None:
                    return [[default, 0.0]]
                if isinstance(v, str):
                    return [[v, 0.0]]
                return [[name, T(t)] for name, t in v]

            speak = []
            for ln in lines:
                if ln["who"] == a["id"] and not ln["vo"]:
                    if ln["words"]:
                        speak += [[ln["t"] + w["s"], ln["t"] + w["s"] + w["d"]] for w in ln["words"]]
                    else:
                        speak.append([ln["t"], ln["t"] + ln["dur"]])
            actors.append({
                "id": a["id"], "look": look,
                "at": a.get("at", [0, 0]), "y": a.get("y", 0), "tilt": a.get("tilt", 0),
                "face": ([[v, T(t)] for v, t in a["face"]] if isinstance(a.get("face"), list) else a.get("face", 0)),
                "scale": a.get("scale", 1),
                "anim": sched(a.get("anim"), "idle"), "expr": sched(a.get("expr"), "neutral"),
                "move": [[p[0], p[1], T(p[2])] for p in a.get("move", [])],
                "lift": [[v, T(t)] for v, t in a.get("lift", [])], "linear": a.get("linear", False),
                "show": (([[T(w[0]), T(w[1])] for w in a["show"]] if isinstance(a["show"][0], list) else [T(a["show"][0]), T(a["show"][1])]) if "show" in a else None),
                "grow": [[v, T(t)] for v, t in a.get("grow", [])],
                "wear": [dict(w, **({"draw": [T(w["draw"][0]), T(w["draw"][1])]} if "draw" in w else {})) for w in a.get("wear", [])],
                "hold": a.get("hold"), "holdColor": a.get("holdColor"), "speak": speak, "phase": a.get("phase", rng.random() * 3),
            })

        # 4) מצלמה
        cam = shot.get("camera", {})
        keys = [dict(k, t=T(k.get("t", 0))) for k in cam.get("keys", [])]

        # 5) אפקטים
        fx_out = []
        shot_sfx = [dict(s, at=T(s.get("at", 0))) for s in shot.get("sfx", [])]
        for f in shot.get("fx", []):
            f = dict(f)
            typ = f["type"]
            if typ == "coins":
                t0, t1, every = T(f.get("from", 0)), T(f.get("to", "end")), f.get("every", 0.6)
                t = t0
                while t < t1:
                    tt = t + rng.uniform(-0.06, 0.06)
                    fx_out.append({"type": "coin", "on": f["on"], "t": tt, "floater": f.get("floater", "+1₪"),
                                   "dx": rng.uniform(-0.4, 0.4)})
                    if f.get("sfx", True):
                        shot_sfx.append({"name": "coin", "at": tt, "gain": f.get("gain", -8)})
                    t += every
                continue
            if typ == "coin":
                tt = T(f.get("at", 0))
                fx_out.append({"type": "coin", "on": f["on"], "t": tt, "floater": f.get("floater", "+1₪"), "dx": 0})
                shot_sfx.append({"name": "coin", "at": tt, "gain": f.get("gain", -5)})
                continue
            if typ == "clicks":  # רצף לחיצות (רק צליל)
                t0, t1, every = T(f.get("from", 0)), T(f.get("to", "end")), f.get("every", 0.08)
                k = t0
                while k < t1:
                    shot_sfx.append({"name": f.get("sound", "click"), "at": k, "gain": f.get("gain", -10)})
                    k += every
                continue
            if typ == "rain":
                t0, t1, rate = T(f.get("from", 0)), T(f.get("to", "end")), f.get("rate", 14)
                n = int((t1 - t0) * rate)
                c = f.get("center", [0, 0])
                water = f.get("water", False)
                for _ in range(n):
                    fx_out.append({"type": "drop", "t": rng.uniform(t0, t1), **({"w": 1} if water else {}),
                                   "x": c[0] + rng.uniform(-6, 6), "z": c[1] + rng.uniform(-4, 2.5)})
                if water:
                    k = t0
                    while k < t1:
                        shot_sfx.append({"name": "rain", "at": k, "gain": f.get("gain", -8)})
                        k += 2.4
                    continue
                k = t0
                while k < t1:
                    shot_sfx.append({"name": "coin", "at": k + rng.uniform(0, 0.15), "gain": -16})
                    k += 0.22
                continue
            for key in ("at", "from", "to", "until"):
                if key in f:
                    f[key] = T(f[key])
            if "dur" in f and isinstance(f["dur"], str):
                f["dur"] = T(f["dur"]) - f.get("at", 0)
            if typ == "power" and isinstance(f.get("dur"), str):
                f["dur"] = T(f["dur"]) - T(f.get("at", 0))
            if typ == "hud" and "livesAt" in f:
                f["livesAt"] = [[v, T(t)] for v, t in f["livesAt"]]
            if typ == "yarn" and "vanishAt" in f:
                f["vanishAt"] = T(f["vanishAt"])
            if typ == "blackout" and isinstance(f.get("eyesOff"), dict):
                f["eyesOff"] = {k: T(v) for k, v in f["eyesOff"].items()}
            if typ == "freeze":  # הקפאת זמן: צליל, הבזק ושחרור
                shot_sfx.append({"name": "freeze", "at": f["from"], "gain": f.get("sfxGain", -2)})
                if f["to"] < shot["_dur"] - 0.05:
                    shot_sfx.append({"name": "unfreeze", "at": f["to"], "gain": f.get("sfxGain", -2)})
                fx_out.append({"type": "flash", "at": f["from"], "dur": 0.15})
            if f.get("sfx"):
                shot_sfx.append({"name": f["sfx"], "at": f.get("at", 0), "gain": f.get("sfxGain", -3)})
            fx_out.append(f)

        for s in shot_sfx:
            sfx.append((s["name"], t_global + s["at"], s.get("gain", -3)))

        if ep.get("music", True) and shot.get("music", True):
            music_spans.append((t_global, t_global + shot["_dur"]))

        shots_out.append({
            "i": si, "name": shot.get("name", f"shot{si}"), "start": t_global, "dur": shot["_dur"],
            "set": shot.get("set", "street"), "setOpts": shot.get("setOpts", {}), "time": shot.get("time", "day"),
            "actors": actors, "camera": {"keys": keys, "ease": cam.get("ease", "inout")},
            "fx": fx_out,
            "props": [dict(p, **({"screen": [[n, T(t)] for n, t in p["screen"]]} if isinstance(p.get("screen"), list) else {}),
                           **({"move": [[m[0], m[1], m[2], T(m[3])] for m in p["move"]]} if isinstance(p.get("move"), list) else {}),
                           **({"closeAt": T(p["closeAt"])} if "closeAt" in p else {}),
                           **({"texts": [[v, T(t)] for v, t in p["texts"]]} if isinstance(p.get("texts"), list) else {}),
                           **({"open": [[T(a), T(b)] for a, b in p["open"]]} if isinstance(p.get("open"), list) else {}),
                           **({"colors": [[c, T(t)] for c, t in p["colors"]]} if isinstance(p.get("colors"), list) else {}),
                           **({"draw": [T(p["draw"][0]), T(p["draw"][1])]} if isinstance(p.get("draw"), list) else {}),
                           **({"gone": T(p["gone"])} if "gone" in p else {}),
                           **({"flipAt": T(p["flipAt"])} if "flipAt" in p else {}),
                           **({"vision": [[v, T(t)] for v, t in p["vision"]]} if isinstance(p.get("vision"), list) else {}),
                           **({"shapes": [[v[0], T(v[1])] + list(v[2:]) for v in p["shapes"]]} if isinstance(p.get("shapes"), list) else {}),
                           **({"fadeAt": T(p["fadeAt"])} if "fadeAt" in p else {}),
                           **({"breakAt": T(p["breakAt"])} if "breakAt" in p else {}))
                      for p in shot.get("props", [])], "captions": captions, "card": shot.get("card"),
        })
        t_global += shot["_dur"]

    # מיזוג קטעי מוזיקה צמודים
    merged = []
    for s, e in music_spans:
        if merged and abs(merged[-1][1] - s) < 1e-6:
            merged[-1] = (merged[-1][0], e)
        else:
            merged.append((s, e))

    return {
        "id": ep["id"], "title": ep.get("title", ""), "fps": ep.get("fps", 30),
        "width": 1080, "height": 1920, "duration": t_global, "shots": shots_out,
    }, voices, sfx, merged


def make_thumbnail(ep_dir, ep, cast, lex):
    """מרנדר תמונה ממוזערת (1080x1920) מהשוט שמוגדר ב-"thumbnail" בתסריט."""
    th = ep.get("thumbnail")
    if not th:
        sys.exit('אין שדה "thumbnail" בתסריט. ראו דוגמה בפרק 01.')
    tid = ep["id"] + "-thumb"
    tep = dict(ep, id=tid, music=False, shots=[th["shot"]])
    tl, _, _, _ = build_timeline(ep_dir, tep, cast, os.path.join(ROOT, "build", "cache", "tts"), lex)
    bdir = os.path.join(ROOT, "build", tid)
    shutil.rmtree(bdir, ignore_errors=True)
    os.makedirs(bdir)
    with open(os.path.join(bdir, "timeline.json"), "w", encoding="utf-8") as f:
        json.dump(tl, f, ensure_ascii=False)
    at = float(th.get("at", 1.0))
    subprocess.run(["node", os.path.join(HERE, "render.mjs"), tid, "--stills", str(at)], check=True, cwd=ROOT)
    png = os.path.join(bdir, "stills", f"t{at:.2f}.png")
    os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
    out = os.path.join(ROOT, "out", f"{ep['id']}-thumbnail.jpg")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", png, "-q:v", "2", out], check=True)
    print(f"✔ תמונה ממוזערת: {out}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode", help="תיקיית הפרק, למשל episodes/01-rikud-shekel")
    ap.add_argument("--draft", action="store_true", help="רינדור מהיר ברזולוציה נמוכה")
    ap.add_argument("--no-render", action="store_true")
    ap.add_argument("--thumbnail", action="store_true", help="תמונה ממוזערת ליוטיוב לפי השדה thumbnail בתסריט")
    ap.add_argument("--stills", help="זמנים מופרדים בפסיק – שומר תמונות PNG במקום סרטון")
    ap.add_argument("--from", dest="t_from", type=float, default=None)
    ap.add_argument("--to", dest="t_to", type=float, default=None)
    args = ap.parse_args()

    ep_dir = os.path.abspath(args.episode)
    ep, cast, lex = load_episode(ep_dir)

    if args.thumbnail:
        return make_thumbnail(ep_dir, ep, cast, lex)

    bdir = os.path.join(ROOT, "build", ep["id"])
    os.makedirs(bdir, exist_ok=True)
    print(f"▶ {ep['title']}")
    print("  1/4 הקראה ותזמון…")
    tl, voices, sfx, spans = build_timeline(ep_dir, ep, cast, os.path.join(ROOT, "build", "cache", "tts"), lex)
    with open(os.path.join(bdir, "timeline.json"), "w", encoding="utf-8") as f:
        json.dump(tl, f, ensure_ascii=False, indent=1)
    print(f"      {len(tl['shots'])} שוטים, {tl['duration']:.1f} שניות")

    print("  2/4 מיקס קול, אפקטים ומוזיקה…")
    mix_wav = os.path.join(bdir, "mix.wav")
    audio.mix(tl["duration"], voices, sfx, spans, mix_wav, ep.get("musicGain", -17), ep.get("musicStyle", "happy"))

    if args.no_render:
        print("  נשמר טיימליין ומיקס. לתצוגה מקדימה: npm run preview")
        return

    print("  3/4 רינדור תמונה…")
    cmd = ["node", os.path.join(HERE, "render.mjs"), ep["id"]]
    if args.draft:
        cmd.append("--draft")
    if args.stills:
        st = args.stills
        if st == "auto":  # תמונה מכל שוט (ב-60% מאורכו)
            st = ",".join(f"{sh['start'] + sh['dur'] * 0.6:.2f}" for sh in tl["shots"])
        cmd += ["--stills", st]
    if args.t_from is not None:
        cmd += ["--from", str(args.t_from)]
    if args.t_to is not None:
        cmd += ["--to", str(args.t_to)]
    subprocess.run(cmd, check=True, cwd=ROOT)
    if args.stills:
        print(f"  תמונות נשמרו ב- {os.path.join(bdir, 'stills')}")
        return

    print("  4/4 חיבור תמונה וקול…")
    os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
    suffix = "-draft" if args.draft else ""
    out = os.path.join(ROOT, "out", f"{ep['id']}{suffix}.mp4")
    a_from = ["-ss", str(args.t_from)] if args.t_from else []
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", os.path.join(bdir, "video.mp4"), *a_from, "-i", mix_wav,
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", "-movflags", "+faststart", out], check=True)
    print(f"✔ מוכן: {out}")


if __name__ == "__main__":
    if not shutil.which("ffmpeg"):
        sys.exit("צריך ffmpeg מותקן")
    main()
