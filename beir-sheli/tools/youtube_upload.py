#!/usr/bin/env python3
"""העלאת פרק ליוטיוב (YouTube Data API v3) לפי השדה "youtube" בתסריט.

    python3 tools/youtube_upload.py episodes/01-rikud-shekel --check   # רק מראה לאיזה ערוץ מחוברים
    python3 tools/youtube_upload.py episodes/01-rikud-shekel           # מעלה סרטון + תמונה ממוזערת

הרשאה: טוקן OAuth עם ההרשאות youtube.upload + youtube.readonly.
הטוקן נקרא מ-YOUTUBE_TOKEN, או מוזרק ע"י פרוקסי הסביבה (Network secret ל-www.googleapis.com).
אף פעם לא לשמור טוקן בקוד או ב-git.
"""
import argparse
import json
import os
import sys
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
API = "https://www.googleapis.com"


def req(method, url, body=None, headers=None, raw=None):
    h = {"Authorization": f"Bearer {os.environ.get('YOUTUBE_TOKEN', 'injected-by-proxy')}"}
    h.update(headers or {})
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    if body is not None and raw is None:
        h["Content-Type"] = "application/json; charset=UTF-8"
    r = urllib.request.Request(url, data=data, method=method, headers=h)
    try:
        with urllib.request.urlopen(r, timeout=600) as resp:
            return resp.status, dict(resp.headers), resp.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()


def channel():
    st, _, b = req("GET", f"{API}/youtube/v3/channels?part=snippet&mine=true")
    if st != 200:
        sys.exit(f"שגיאה בבדיקת הערוץ ({st}): {b.decode(errors='replace')[:500]}")
    items = json.loads(b).get("items", [])
    if not items:
        sys.exit("לחשבון הזה אין ערוץ יוטיוב.")
    return items[0]["id"], items[0]["snippet"]["title"]


def upload(video, meta):
    snippet = {"title": meta["title"][:100], "description": meta.get("description", ""), "tags": meta.get("tags", []),
               "categoryId": meta.get("categoryId", "1"), "defaultLanguage": meta.get("language", "he"),
               "defaultAudioLanguage": meta.get("language", "he")}
    status = {"privacyStatus": meta.get("privacyStatus", "private"),
              "selfDeclaredMadeForKids": bool(meta.get("madeForKids", False)), "embeddable": True}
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
    if st not in (200, 201):
        sys.exit(f"העלאה נכשלה ({st}): {b.decode(errors='replace')[:800]}")
    return json.loads(b)


def set_thumbnail(vid, path):
    with open(path, "rb") as f:
        data = f.read()
    st, _, b = req("POST", f"{API}/upload/youtube/v3/thumbnails/set?videoId={vid}", raw=data,
                   headers={"Content-Type": "image/jpeg", "Content-Length": str(len(data))})
    return st, b.decode(errors="replace")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    ap.add_argument("--check", action="store_true", help="רק להראות לאיזה ערוץ מחוברים")
    ap.add_argument("--thumbnail-only", help="להעלות רק תמונה ממוזערת לסרטון קיים (videoId)")
    args = ap.parse_args()
    with open(os.path.join(args.episode, "episode.json"), encoding="utf-8") as f:
        ep = json.load(f)
    meta = ep.get("youtube")
    if not meta:
        sys.exit('אין שדה "youtube" בתסריט.')
    cid, ctitle = channel()
    print(f"ערוץ: {ctitle} ({cid})")
    if args.check:
        return
    video = os.path.join(ROOT, "out", f"{ep['id']}.mp4")
    thumb = os.path.join(ROOT, "out", f"{ep['id']}-thumbnail.jpg")
    if not args.thumbnail_only:
        print(f"מעלה {video} ({os.path.getsize(video) / 1e6:.1f}MB)…")
        res = upload(video, meta)
        vid = res["id"]
        print(f"✔ הועלה: https://youtube.com/shorts/{vid}  (פרטיות: {res['status'].get('privacyStatus')}, "
              f"לילדים: {res['status'].get('madeForKids', res['status'].get('selfDeclaredMadeForKids'))}, "
              f"סטטוס: {res['status'].get('uploadStatus')})")
        with open(os.path.join(args.episode, "youtube_result.json"), "w", encoding="utf-8") as f:
            json.dump({"videoId": vid, "url": f"https://youtube.com/shorts/{vid}", "channel": ctitle}, f, ensure_ascii=False, indent=2)
    else:
        vid = args.thumbnail_only
    if os.path.exists(thumb):
        st, msg = set_thumbnail(vid, thumb)
        print("✔ תמונה ממוזערת עודכנה" if st == 200 else f"⚠ תמונה ממוזערת לא עודכנה ({st}): {msg[:400]}")


if __name__ == "__main__":
    main()
