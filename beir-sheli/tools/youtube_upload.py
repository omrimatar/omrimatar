#!/usr/bin/env python3
"""העלאת פרקים ליוטיוב: תזמון, תמונות ממוזערות, קישורים בין חלקים ופלייליסטים.

    python3 tools/youtube_upload.py --check                       # לאיזה ערוץ מחוברים
    python3 tools/youtube_upload.py --all --dry-run               # תוכנית: איזה פרק עולה מתי (בלי להעלות)
    python3 tools/youtube_upload.py --all                         # מעלה את כל מה שעוד לא עלה, מתוזמן
    python3 tools/youtube_upload.py --episode episodes/08-bayit   # פרק אחד (בתזמון הבא הפנוי)
    python3 tools/youtube_upload.py --link                        # רק עדכון קישורים ופלייליסטים

תזמון ברירת מחדל: ימים א'–ה' בשעה 15:00 שעון ישראל, פרק אחד בכל יום, לפי סדר המספרים.
חלקים של אותה סדרה ("series" בתסריט) מקבלים קישורים אחד לשני בתיאור ונכנסים לפלייליסט של הסדרה.
מה שהועלה נשמר ב-youtube_state.json – כך לא מעלים פעמיים.

הרשאה: טוקן OAuth עם https://www.googleapis.com/auth/youtube (לפלייליסטים ועדכון תיאורים).
הטוקן נקרא מ-YOUTUBE_TOKEN או מוזרק ע"י פרוקסי הסביבה. אף פעם לא לשמור טוקן בקוד או ב-git.
"""
import argparse
import datetime as dt
import glob
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
API = "https://www.googleapis.com"
STATE = os.path.join(ROOT, "youtube_state.json")
TZ = ZoneInfo("Asia/Jerusalem")
DAYS = {6: "א'", 0: "ב'", 1: "ג'", 2: "ד'", 3: "ה'"}  # weekday() של פייתון: ראשון=6
ALL_PLAYLIST = "בעיר שלי – כל הפרקים"


# ---------- רשת ----------
def req(method, url, body=None, headers=None, raw=None):
    h = {"Authorization": f"Bearer {os.environ.get('YOUTUBE_TOKEN', 'injected-by-proxy')}"}
    h.update(headers or {})
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    if body is not None and raw is None:
        h["Content-Type"] = "application/json; charset=UTF-8"
    r = urllib.request.Request(url, data=data, method=method, headers=h)
    try:
        with urllib.request.urlopen(r, timeout=900) as resp:
            return resp.status, dict(resp.headers), resp.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()


def must(st, b, what):
    if st not in (200, 201, 204):
        sys.exit(f"{what} נכשל ({st}): {b.decode(errors='replace')[:800]}")
    return json.loads(b) if b else {}


def channel():
    st, _, b = req("GET", f"{API}/youtube/v3/channels?part=snippet&mine=true")
    items = must(st, b, "בדיקת ערוץ").get("items", [])
    if not items:
        sys.exit("לחשבון הזה אין ערוץ יוטיוב.")
    return items[0]["id"], items[0]["snippet"]["title"]


# ---------- מצב ----------
def load_state():
    if os.path.exists(STATE):
        with open(STATE, encoding="utf-8") as f:
            return json.load(f)
    return {"videos": {}, "playlists": {}}


def save_state(s):
    with open(STATE, "w", encoding="utf-8") as f:
        json.dump(s, f, ensure_ascii=False, indent=2)


def episodes():
    out = []
    for p in sorted(glob.glob(os.path.join(ROOT, "episodes", "[0-9]*", "episode.json"))):
        with open(p, encoding="utf-8") as f:
            ep = json.load(f)
        if ep.get("youtube"):
            out.append((os.path.dirname(p), ep))
    return out


# ---------- תזמון ----------
def slots(start, taken, hour=15, minute=0):
    """מחזיר זמני פרסום פנויים: ימים א'–ה' בשעה 15:00 שעון ישראל, מהמועד start והלאה."""
    day = start.astimezone(TZ).replace(hour=hour, minute=minute, second=0, microsecond=0)
    if day <= start.astimezone(TZ) + dt.timedelta(hours=2):  # צריך קצת זמן לעיבוד ביוטיוב
        day += dt.timedelta(days=1)
    while True:
        if day.weekday() in DAYS and day.isoformat() not in taken:
            yield day
        day += dt.timedelta(days=1)


def fmt(d):
    return f"יום {DAYS[d.weekday()]} {d.strftime('%d/%m/%Y')} {d.strftime('%H:%M')}"


# ---------- העלאה ----------
def upload(video, meta, publish_at):
    snippet = {"title": meta["title"][:100], "description": meta.get("description", ""), "tags": meta.get("tags", []),
               "categoryId": meta.get("categoryId", "1"), "defaultLanguage": meta.get("language", "he"),
               "defaultAudioLanguage": meta.get("language", "he")}
    status = {"selfDeclaredMadeForKids": bool(meta.get("madeForKids", False)), "embeddable": True}
    if publish_at:  # פרסום מתוזמן: הסרטון פרטי עד הזמן שנקבע ואז נהיה ציבורי לבד
        status.update(privacyStatus="private", publishAt=publish_at.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
    else:
        status["privacyStatus"] = meta.get("privacyStatus", "private")
    size = os.path.getsize(video)
    st, hd, b = req("POST", f"{API}/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
                    body={"snippet": snippet, "status": status},
                    headers={"X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size)})
    loc = hd.get("Location") or hd.get("location")
    if st != 200 or not loc:
        sys.exit(f"פתיחת העלאה נכשלה ({st}): {b.decode(errors='replace')[:800]}")
    with open(video, "rb") as f:
        data = f.read()
    st, _, b = req("PUT", loc, raw=data, headers={"Content-Type": "video/mp4", "Content-Length": str(size)})
    return must(st, b, "העלאה")


def set_thumbnail(vid, path):
    with open(path, "rb") as f:
        data = f.read()
    st, _, b = req("POST", f"{API}/upload/youtube/v3/thumbnails/set?videoId={vid}", raw=data,
                   headers={"Content-Type": "image/jpeg", "Content-Length": str(len(data))})
    return st, b.decode(errors="replace")


# ---------- קישורים ופלייליסטים ----------
LINK_MARK = "\n\n📺 כל החלקים:"


def update_description(vid, extra):
    st, _, b = req("GET", f"{API}/youtube/v3/videos?part=snippet&id={vid}")
    items = must(st, b, "קריאת סרטון").get("items", [])
    if not items:
        return False
    sn = items[0]["snippet"]
    desc = sn.get("description", "").split(LINK_MARK)[0] + LINK_MARK + extra
    body = {"id": vid, "snippet": {k: sn[k] for k in ("title", "categoryId", "tags", "defaultLanguage", "defaultAudioLanguage") if k in sn}}
    body["snippet"]["description"] = desc
    st, _, b = req("PUT", f"{API}/youtube/v3/videos?part=snippet", body=body)
    must(st, b, "עדכון תיאור")
    return True


def ensure_playlist(state, key, title, desc):
    if key in state["playlists"]:
        return state["playlists"][key]
    st, _, b = req("POST", f"{API}/youtube/v3/playlists?part=snippet,status",
                   body={"snippet": {"title": title, "description": desc, "defaultLanguage": "he"}, "status": {"privacyStatus": "public"}})
    pid = must(st, b, "יצירת פלייליסט")["id"]
    state["playlists"][key] = pid
    save_state(state)
    return pid


def playlist_items(pid):
    ids, token = [], ""
    while True:
        st, _, b = req("GET", f"{API}/youtube/v3/playlistItems?part=contentDetails&maxResults=50&playlistId={pid}" + (f"&pageToken={token}" if token else ""))
        d = must(st, b, "קריאת פלייליסט")
        ids += [i["contentDetails"]["videoId"] for i in d.get("items", [])]
        token = d.get("nextPageToken")
        if not token:
            return ids


def add_to_playlist(pid, vid, pos):
    st, _, b = req("POST", f"{API}/youtube/v3/playlistItems?part=snippet",
                   body={"snippet": {"playlistId": pid, "position": pos, "resourceId": {"kind": "youtube#video", "videoId": vid}}})
    must(st, b, "הוספה לפלייליסט")


def link_all(state):
    eps = [(d, ep) for d, ep in episodes() if ep["id"] in state["videos"]]
    # פלייליסט של כל הפרקים, לפי הסדר
    pid = ensure_playlist(state, "all", ALL_PLAYLIST, "כל פרקי 'בעיר שלי' לפי הסדר.")
    have = playlist_items(pid)
    for i, (_, ep) in enumerate(eps):
        vid = state["videos"][ep["id"]]["videoId"]
        if vid not in have:
            add_to_playlist(pid, vid, i)
            print(f"  + פלייליסט כל הפרקים: {ep['id']}")
    # סדרות: קישורים בתיאור + פלייליסט לסדרה
    series = {}
    for _, ep in eps:
        if ep.get("series"):
            series.setdefault(ep["series"]["id"], []).append(ep)
    for sid, parts in series.items():
        parts.sort(key=lambda e: e["series"]["part"])
        title = parts[0]["series"]["title"]
        lines = "".join(f"\nחלק {e['series']['part']}: https://youtube.com/shorts/{state['videos'][e['id']]['videoId']}" for e in parts)
        for e in parts:
            update_description(state["videos"][e["id"]]["videoId"], lines)
        spid = ensure_playlist(state, f"series:{sid}", f"בעיר שלי – {title}", f"כל החלקים של '{title}' לפי הסדר.")
        have = playlist_items(spid)
        for i, e in enumerate(parts):
            vid = state["videos"][e["id"]]["videoId"]
            if vid not in have:
                add_to_playlist(spid, vid, i)
        print(f"  ✔ סדרה '{title}': {len(parts)} חלקים מקושרים")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--all", action="store_true", help="כל הפרקים שעוד לא עלו")
    ap.add_argument("--episode", action="append", default=[], help="תיקיית פרק (אפשר כמה פעמים)")
    ap.add_argument("--dry-run", action="store_true", help="רק להראות את לוח הזמנים")
    ap.add_argument("--now", action="store_true", help="לפרסם מיד (בלי תזמון)")
    ap.add_argument("--start", help="תאריך התחלה YYYY-MM-DD (ברירת מחדל: היום)")
    ap.add_argument("--link", action="store_true", help="רק קישורים ופלייליסטים")
    args = ap.parse_args()

    state = load_state()
    if args.check or (not args.dry_run):
        cid, ctitle = channel()
        print(f"ערוץ: {ctitle} ({cid})")
        if args.check:
            return
    if args.link:
        link_all(state)
        return

    todo = episodes()
    if args.episode:
        want = {os.path.abspath(e) for e in args.episode}
        todo = [(d, ep) for d, ep in todo if os.path.abspath(d) in want]
    elif not args.all:
        sys.exit("בחרו --all או --episode <תיקייה>")
    todo = [(d, ep) for d, ep in todo if ep["id"] not in state["videos"]]
    if not todo:
        print("כל הפרקים כבר הועלו.")
        return

    start = dt.datetime.now(TZ)
    if args.start:
        start = max(start, dt.datetime.fromisoformat(args.start).replace(tzinfo=TZ))
    taken = {v.get("publishAt") for v in state["videos"].values()}
    gen = slots(start, taken)
    plan = [(d, ep, None if args.now else next(gen)) for d, ep in todo]
    print("לוח זמנים:")
    for d, ep, when in plan:
        print(f"  {ep['id']:<22} {'מיד' if when is None else fmt(when)}   {ep['youtube']['title']}")
    if args.dry_run:
        return

    for d, ep, when in plan:
        video = os.path.join(ROOT, "out", f"{ep['id']}.mp4")
        thumb = os.path.join(ROOT, "out", f"{ep['id']}-thumbnail.jpg")
        if not os.path.exists(video):
            print(f"  ⚠ אין סרטון ל-{ep['id']} – מדלג")
            continue
        print(f"מעלה {ep['id']} ({os.path.getsize(video) / 1e6:.1f}MB)…")
        res = upload(video, ep["youtube"], when)
        vid = res["id"]
        state["videos"][ep["id"]] = {"videoId": vid, "url": f"https://youtube.com/shorts/{vid}",
                                     "publishAt": when.isoformat() if when else None, "title": ep["youtube"]["title"]}
        save_state(state)
        print(f"  ✔ {state['videos'][ep['id']]['url']}  ({'מיד' if when is None else 'יעלה ב' + fmt(when)})")
        if os.path.exists(thumb):
            st, msg = set_thumbnail(vid, thumb)
            print("  ✔ תמונה ממוזערת" if st == 200 else f"  ⚠ תמונה ממוזערת לא עודכנה ({st}): {msg[:300]}")
    link_all(state)


if __name__ == "__main__":
    main()
