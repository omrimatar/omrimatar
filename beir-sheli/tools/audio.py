"""אפקטים קוליים ומוזיקת רקע שנוצרים בקוד (בלי קבצים חיצוניים ובלי זכויות יוצרים), ומיקסר.

להוספת אפקט חדש: כתבו פונקציה sfx_<שם>() שמחזירה מערך numpy, ואז אפשר להשתמש בו בתסריט: "sfx": [{"name": "<שם>", "at": 1.2}]
"""
import os
import subprocess

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
_rng = np.random.default_rng(7)


def _t(d):
    return np.arange(int(SR * d)) / SR


def _env(n, a=0.005, r=None, curve=4.0):
    """מעטפת: עלייה מהירה ודעיכה אקספוננציאלית."""
    x = np.arange(n) / SR
    att = np.clip(x / max(a, 1e-4), 0, 1)
    dec = np.exp(-curve * x / (r if r else n / SR))
    return att * dec


def _sine_sweep(f0, f1, d):
    t = _t(d)
    f = np.geomspace(f0, f1, len(t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def _noise(d):
    return _rng.uniform(-1, 1, int(SR * d))


def _filt(x, kind, f):
    sos = butter(2, f, btype=kind, fs=SR, output="sos")
    return sosfilt(sos, x)


def _sq(f, t):
    return np.sign(np.sin(2 * np.pi * f * t)) * 0.6 + np.sin(2 * np.pi * f * t) * 0.4


# ---------- אפקטים ----------
def sfx_coin():
    a = _sq(988, _t(0.07)) * 0.5
    b = _sq(1319, _t(0.32)) * _env(int(SR * 0.32), r=0.32, curve=5)
    return np.concatenate([a, b]) * 0.45


def sfx_pop():
    x = _sine_sweep(350, 1300, 0.07) * _env(int(SR * 0.07), r=0.07, curve=3)
    return x * 0.7


def sfx_whoosh():
    d = 0.5
    n = _noise(d)
    x = _filt(n, "bandpass", [500, 3500])
    e = np.sin(np.linspace(0, np.pi, len(x))) ** 2
    return x * e * 0.9


def sfx_scratch():
    d = 0.45
    t = _t(d)
    f = 900 * (1 - 0.8 * t / d) * (1 + 0.3 * np.sin(2 * np.pi * 18 * t))
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    x = saw * 0.5 + _filt(_noise(d), "highpass", 1500) * 0.4
    return x * _env(len(x), r=d, curve=2) * 0.7


def sfx_impact():
    d = 0.5
    thump = _sine_sweep(160, 45, d) * _env(int(SR * d), r=d, curve=6)
    crack = _filt(_noise(0.12), "lowpass", 2500) * _env(int(SR * 0.12), r=0.12, curve=5)
    x = thump.copy()
    x[: len(crack)] += crack * 0.8
    return x * 0.9


def sfx_boing():
    d = 0.6
    t = _t(d)
    f = 260 * (1 + 0.25 * np.sin(2 * np.pi * 14 * t) * np.exp(-3 * t)) * (1 + 0.6 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return x * _env(len(x), r=d, curve=3) * 0.6


def sfx_ding():
    d = 1.2
    t = _t(d)
    x = sum(np.sin(2 * np.pi * 1568 * k * t) / k ** 1.5 for k in (1, 2.01, 3.02))
    return x * _env(len(x), r=d, curve=5) * 0.35


def sfx_cash():
    click = _filt(_noise(0.04), "highpass", 2000) * 0.6
    return np.concatenate([click, np.zeros(int(SR * 0.03)), sfx_ding()])


def sfx_tick():
    return _sine_sweep(2200, 1800, 0.025) * 0.3


def sfx_splash():
    d = 0.6
    x = _filt(_noise(d), "bandpass", [300, 2500]) * _env(int(SR * d), r=d, curve=6)
    bub = sum(np.sin(2 * np.pi * (500 + 300 * k) * _t(d) * (1 + _t(d))) * np.exp(-8 * _t(d)) for k in range(3))
    return (x + bub * 0.15) * 0.8


def sfx_stinger():
    d = 1.0
    t = _t(d)
    x = sum(2 * ((f * t) % 1) - 1 for f in (65.4, 98.0, 130.8, 155.6))
    x = _filt(x, "lowpass", 1200)
    return x * _env(len(x), a=0.02, r=d, curve=2.5) * 0.25


def sfx_fail():
    """וומפ־וומפ עצוב (טרומבון)."""
    out = []
    for f0, d in ((392, 0.32), (370, 0.32), (349, 0.32), (330, 0.9)):
        t = _t(d)
        f = f0 * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))
        saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
        x = _filt(saw, "lowpass", 900) * _env(len(t), a=0.03, r=d, curve=1.2)
        out.append(x)
    return np.concatenate(out) * 0.5


def sfx_freeze():
    """הקפאה: צלצול קריסטלי יורד + רחש קר."""
    d = 0.9
    t = _t(d)
    out = np.zeros(len(t))
    for i, f in enumerate((2093, 1760, 1568, 1319, 1175)):
        st = int(i * 0.06 * SR)
        tt = t[: len(t) - st]
        out[st:] += np.sin(2 * np.pi * f * tt) * np.exp(-6 * tt) * 0.25
    noise = _filt(_noise(d), "highpass", 4000) * np.exp(-4 * t) * 0.25
    return (out + noise) * 0.9


def sfx_unfreeze():
    return sfx_freeze()[::-1] * 0.8


def sfx_snore():
    d = 1.4
    t = _t(d)
    x = _filt(_noise(d), "lowpass", 600) * (np.sin(np.pi * t / d) ** 2) * (1 + 0.5 * np.sin(2 * np.pi * 28 * t))
    return x * 0.8


def sfx_drone():
    """זמזום של רחפן שממריא."""
    d = 3.0
    t = _t(d)
    f = 170 * (1 + 0.25 * np.minimum(1, t / 0.8)) * (1 + 0.01 * np.sin(2 * np.pi * 7 * t))
    ph = np.cumsum(f) / SR
    x = sum((2 * ((k * ph) % 1) - 1) / k for k in (1, 2, 3))
    x = _filt(x, "bandpass", [200, 2500]) * np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.6)
    return x * 0.35


def sfx_static():
    d = 1.4
    x = _filt(_noise(d), "highpass", 800) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 9 * _t(d))))
    return x * np.minimum(1, (d - _t(d)) / 0.3) * 0.45


def sfx_rain():
    d = 2.6
    x = _filt(_noise(d), "bandpass", [700, 5000]) * 0.35
    drops = np.zeros(int(SR * d))
    for _ in range(90):
        i = _rng.integers(0, len(drops) - 400)
        drops[i:i + 400] += _rng.uniform(0.2, 0.6) * np.exp(-np.arange(400) / 60) * np.sin(np.arange(400) * _rng.uniform(0.3, 0.6))
    e = np.minimum(1, np.minimum(_t(d) / 0.25, (d - _t(d)) / 0.25))
    return (x + drops * 0.5) * e * 0.6


def sfx_steps():
    """צעדים במדרגות."""
    out = np.zeros(int(SR * 2.6))
    step = _filt(_noise(0.09), "lowpass", 900) * _env(int(SR * 0.09), r=0.09, curve=6)
    thump = _sine_sweep(120, 60, 0.09) * _env(int(SR * 0.09), r=0.09, curve=5)
    for i in range(6):
        st = int(i * 0.42 * SR)
        out[st:st + len(step)] += (step * 0.6 + thump) * (0.8 + 0.2 * (i % 2))
    return out * 0.7


def sfx_creak():
    d = 1.2
    t = _t(d)
    f = 300 + 180 * np.sin(2 * np.pi * 0.7 * t) + 40 * np.sin(2 * np.pi * 23 * t)
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    return _filt(saw, "bandpass", [400, 2200]) * np.sin(np.pi * t / d) * 0.35


def sfx_heartbeat():
    out = np.zeros(int(SR * 1.6))
    beat = _sine_sweep(70, 45, 0.16) * _env(int(SR * 0.16), r=0.16, curve=5)
    for st in (0.0, 0.25, 0.8, 1.05):
        i = int(st * SR)
        out[i:i + len(beat)] += beat
    return out * 0.9


def sfx_rumble():
    """רעידת אדמה / המדרגות מתקפלות."""
    d = 2.2
    t = _t(d)
    x = _filt(_noise(d), "lowpass", 180) * 3 + np.sin(2 * np.pi * 38 * t) * 0.5
    return x * np.sin(np.pi * t / d) ** 0.7 * 0.6


def sfx_click():
    """לחיצה על כפתור."""
    x = _sine_sweep(1800, 900, 0.03) * _env(int(SR * 0.03), r=0.03, curve=6)
    return x * 0.5


def sfx_rewind():
    """השעון רץ אחורה."""
    d = 1.4
    t = _t(d)
    f = 1400 * np.exp(-1.6 * t) + 200
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * t)))
    return _filt(x, "bandpass", [200, 4000]) * np.minimum(1, (d - t) / 0.3) * 0.4


def sfx_roar():
    """שאגת דרקון (מצוירת – קצת מצחיקה)."""
    d = 1.3
    t = _t(d)
    f = 110 * (1 + 0.4 * np.sin(np.pi * t / d)) * (1 + 0.05 * np.sin(2 * np.pi * 23 * t))
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    x = _filt(saw, "lowpass", 900) + _filt(_noise(d), "bandpass", [200, 1200]) * 0.6
    return x * np.sin(np.pi * t / d) ** 0.6 * 0.55


def sfx_sparkle():
    """ניצוצות של ציור באוויר."""
    d = 0.9
    t = _t(d)
    x = np.zeros(len(t))
    for i, f in enumerate((2637, 3136, 3520, 2794, 3951)):
        st = int(i * 0.12 * SR)
        tt = t[: len(t) - st]
        x[st:] += np.sin(2 * np.pi * f * tt) * np.exp(-9 * tt) * 0.2
    return x


def sfx_rise():
    d = 0.8
    x = _filt(_noise(d), "bandpass", [800, 5000]) * np.linspace(0, 1, int(SR * d)) ** 2
    return x * 0.5


SFX = {k[4:]: v for k, v in globals().items() if k.startswith("sfx_")}


# ---------- מוזיקה ----------
def music_loop(bpm=116, bars=8):
    """לופ קצבי ושמח: C – Am – F – G."""
    beat = 60 / bpm
    total = int(SR * beat * 4 * bars)
    out = np.zeros(total)

    def put(sig, t0, gain=1.0):
        i = int(t0 * SR)
        j = min(total, i + len(sig))
        if i < total:
            out[i:j] += sig[: j - i] * gain

    kick = _sine_sweep(140, 45, 0.25) * _env(int(SR * 0.25), r=0.25, curve=5)
    snare = _filt(_noise(0.18), "bandpass", [1200, 6000]) * _env(int(SR * 0.18), r=0.18, curve=6)
    hat = _filt(_noise(0.04), "highpass", 7000) * _env(int(SR * 0.04), r=0.04, curve=5)
    chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
    roots = [36, 33, 29, 31]

    def hz(m):
        return 440 * 2 ** ((m - 69) / 12)

    for bar in range(bars):
        c = chords[bar % 4]
        r = roots[bar % 4]
        for b in range(4):
            t0 = (bar * 4 + b) * beat
            put(kick, t0, 0.9)
            if b in (1, 3):
                put(snare, t0, 0.5)
            for h in range(2):
                put(hat, t0 + h * beat / 2, 0.18 + 0.08 * h)
            # בס בשמיניות
            for h in range(2):
                d = beat / 2 * 0.9
                t = _t(d)
                f = hz(r + (12 if h else 0))
                s = (np.sin(2 * np.pi * f * t) + 0.3 * np.sign(np.sin(2 * np.pi * f * t))) * _env(len(t), r=d, curve=2)
                put(_filt(s, "lowpass", 700), t0 + h * beat / 2, 0.45)
            # ארפג'ו בשש־עשריות
            for s16 in range(4):
                note = c[(b * 4 + s16) % 3] + (12 if s16 % 2 else 0)
                d = beat / 4 * 0.95
                t = _t(d)
                f = hz(note + 12)
                tri = 2 * np.abs(2 * ((f * t) % 1) - 1) - 1
                put(tri * _env(len(t), r=d, curve=4), t0 + s16 * beat / 4, 0.13)
    out = _filt(out, "highpass", 30)
    return out / (np.max(np.abs(out)) + 1e-9) * 0.8


def music_mystery(bpm=84, bars=8):
    """מוזיקה מסתורית: מינור איטי, פד כהה, תקתוק שעון ופעמון."""
    beat = 60 / bpm
    total = int(SR * beat * 4 * bars)
    out = np.zeros(total)

    def put(sig, t0, gain=1.0):
        i = int(t0 * SR)
        j = min(total, i + len(sig))
        if i < total:
            out[i:j] += sig[: j - i] * gain

    def hz(m):
        return 440 * 2 ** ((m - 69) / 12)

    chords = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]]  # Am F Dm E
    tick = _filt(_noise(0.03), "highpass", 5000) * _env(int(SR * 0.03), r=0.03, curve=5)
    for bar in range(bars):
        c = chords[bar % 4]
        d = beat * 4
        t = _t(d)
        pad = sum(np.sin(2 * np.pi * hz(m) * t) + 0.4 * np.sin(2 * np.pi * hz(m) * 1.003 * t) for m in c)
        pad *= np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.6)
        put(_filt(pad, "lowpass", 1200), bar * d, 0.09)
        bass = np.sin(2 * np.pi * hz(c[0] - 24) * t) * np.minimum(1, t / 0.1) * np.exp(-0.6 * t)
        put(bass, bar * d, 0.35)
        for b in range(8):
            put(tick, bar * d + b * beat / 2, 0.12 if b % 2 else 0.2)
        if bar % 2 == 1:
            bt = _t(2.0)
            bell = sum(np.sin(2 * np.pi * hz(c[2] + 24) * k * bt) / k ** 1.4 for k in (1, 2.76, 5.4)) * np.exp(-2.5 * bt)
            put(bell, bar * d + beat * 2.5, 0.08)
    out = _filt(out, "highpass", 30)
    return out / (np.max(np.abs(out)) + 1e-9) * 0.8


MUSIC = {"happy": None, "mystery": music_mystery}


# ---------- קבצים ומיקס ----------
def load_audio(path):
    """מפענח כל קובץ קול (mp3/wav/m4a) למערך מונו 44.1kHz."""
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def db(x):
    return 10 ** (x / 20)


def mix(duration, voices, sfx_events, music_spans, out_wav, music_gain_db=-17, music_style="happy"):
    """voices: [(path, t, gain_db)], sfx_events: [(name, t, gain_db)], music_spans: [(start, end)]."""
    n = int(SR * (duration + 0.5))
    vo = np.zeros(n)
    fx = np.zeros(n)

    def add(buf, sig, t, g):
        if t < 0:  # התחלה לפני אפס – חותכים את תחילת הקול
            sig, t = sig[int(-t * SR):], 0
        i = int(t * SR)
        j = min(n, i + len(sig))
        if i < n:
            buf[i:j] += sig[: j - i] * g

    for v in voices:
        path, t, g = v[:3]
        sig = load_audio(path)
        if len(v) > 3 and v[3]:  # הד: קול רחוק שמהדהד במסדרון
            sig = _filt(sig, "lowpass", 2500)
            for k, (dl, dg) in enumerate(((0.0, -3), (0.23, -9), (0.47, -14), (0.72, -19))):
                add(vo, sig, t + dl, db(g + dg))
            continue
        add(vo, sig, t, db(g))
    cache = {}
    for name, t, g in sfx_events:
        if name not in SFX:
            print(f"  אזהרה: אין אפקט בשם '{name}'. קיימים: {', '.join(sorted(SFX))}")
            continue
        if name not in cache:
            cache[name] = SFX[name]()
        add(fx, cache[name], t, db(g))

    # מוזיקה: לופ שחוזר, נפתח/נסגר לפי הקטעים, ומונמך כשמדברים (דאקינג)
    loop = (MUSIC.get(music_style) or music_loop)()
    mus_full = np.tile(loop, n // len(loop) + 1)[:n]
    gate = np.zeros(n)
    fade = int(0.08 * SR)
    for s, e in music_spans:
        i, j = int(s * SR), min(n, int(e * SR))
        if j <= i:
            continue
        g = np.ones(j - i)
        k = min(fade, (j - i) // 2)
        g[:k] = np.linspace(0, 1, k)
        g[-k:] = np.linspace(1, 0, k)
        gate[i:j] = np.maximum(gate[i:j], g)
    env = np.abs(vo)
    win = int(0.15 * SR)
    env = np.convolve(env, np.ones(win) / win, mode="same")
    duck = 1 - 0.55 * np.clip(env / 0.04, 0, 1)
    music = mus_full * gate * duck * db(music_gain_db)

    total = vo + fx * db(-4) + music
    peak = np.max(np.abs(total)) + 1e-9
    if peak > 0.98:
        total *= 0.98 / peak
    pcm = (total * 32767).astype(np.int16)
    import wave

    with wave.open(out_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    return out_wav


if __name__ == "__main__":
    # בדיקה: שומר את כל האפקטים לתיקייה כדי להאזין להם
    import sys
    import wave

    d = sys.argv[1] if len(sys.argv) > 1 else "build/sfx-test"
    os.makedirs(d, exist_ok=True)
    for name, fn in list(SFX.items()) + [("music", music_loop)]:
        x = fn()
        with wave.open(os.path.join(d, name + ".wav"), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    print("נשמר ב-", d, ":", ", ".join(SFX))
