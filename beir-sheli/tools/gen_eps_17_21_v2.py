"""פרקים 17–21 (גרסה 2): כל פרק עם מבנה משלו – בלי התבנית של פרק 1/2.
17 תודה=שקל (איתי מספר, חוסך למתנה) · 18 צחצוח=שקל (תחרות אחים) · 19 'אני כבר בדרך' (מחבואים)
20 'אני לא עייף' (ספירה לאחור לחצות) · 21 'לא אני' (מי שבר? ועוגה – איתי מספר)"""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), '..', 'episodes')

def card(sub):
    return {"name": "כרטיס סיום", "card": {"title": "בעיר שלי", "sub": sub, "text": "כתבו לנו בתגובות!"}, "dur": 2.8, "sfx": [{"name": "pop", "at": 0.05, "gain": -2}]}

def yt(title, desc, tags):
    return {"title": title, "description": desc + "\n\n#בעירשלי #shorts #אנימציה #ילדים #הראל #איתי",
            "tags": ["בעיר שלי", "אנימציה", "סרטון לילדים", "shorts", "הראל", "איתי"] + tags,
            "categoryId": "1", "privacyStatus": "public", "madeForKids": True, "language": "he"}

def thumb(shot, label, big, y=(0.12, 0.2)):
    shot = dict({"name": "תמונה ממוזערת", "dur": 2.0}, **shot)
    shot["fx"] = shot.get("fx", []) + [{"type": "text", "style": "label", "text": label, "at": 0, "dur": 9, "x": 0.5, "y": y[0], "rot": -3, "size": 46},
                                       {"type": "text", "style": "comic", "text": big, "at": 0, "dur": 9, "x": 0.5, "y": y[1], "rot": -5, "size": 66}]
    return {"at": 1.2, "shot": shot}

COIN = lambda on, at: {"type": "coin", "on": on, "at": at}
POOF = lambda on, at, size=1: {"type": "poof", "on": on, "at": at, "size": size}
POP = lambda at, g=-4: {"name": "pop", "at": at, "gain": g}
ZZZ = lambda at, x=0.62, y=0.36, dur="end": {"type": "text", "style": "label", "text": "Zzz…", "at": at, "dur": dur, "x": x, "y": y, "rot": -8}
SN = lambda at, g=-4: {"name": "snore", "at": at, "gain": g}
SMILE = lambda on, at, dur="end", size=1.6, power=3: {"type": "power", "kind": "smile", "on": on, "at": at, "dur": dur, "size": size, "power": power}
EPS = {}

# =====================================================================
# 17 – מי שאומרים לו תודה מקבל שקל (איתי מספר)
# =====================================================================
EPS["17-toda"] = {"narrator": "itay",
 "title": "בעיר שלי יש חוק: מי שאומרים לו תודה – מקבל שקל",
 "youtube": yt("בעיר שלי: מי שאומרים לו תודה – מקבל שקל 🙏💰 #shorts", "בעיר שלי יש חוק: מי שאומרים לו תודה – מקבל שקל!\nאיתי צריך חמישים שקל למתנת יום הולדת להראל… אז הוא עוזר לכל העיר 💙\n\nלמי אתם רוצים להגיד תודה? 👇", ["תודה", "שקל", "אחים", "יום הולדת"]),
 "shots": [
  {"name": "פתיחה – החוק", "set": "street", "time": "day",
   "lines": [{"who": "grandpa", "text": "תודה, איתי!", "at": 1.3}, {"text": "בעיר שלי יש חוק: כשמישהו אומר לך תודה – אתה מקבל שקל.", "gap": 0.4}], "tail": 0.5,
   "props": [{"type": "bench", "at": [-0.9, 0.3], "rot": 60}, {"type": "ball", "at": [0.5, -0.4], "y": 0.2, "move": [[0.0, 0.9, 0.0, 0.9], [-0.6, 0.9, 0.3, 1.3]]}],
   "actors": [{"id": "grandpa", "at": [-0.9, 0.35], "face": 60, "anim": [["sit", 0]], "expr": [["neutral", 0], ["happy", 1.2]]},
              {"id": "itay", "at": [0.6, -0.6], "face": [[-54, 0]], "anim": [["lookDown", 0], ["holdUp", 0.7], ["celebrate", "L0.end+0.1"]], "expr": [["neutral", 0], ["happy", "L0.end"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0.2, 1.6, 4.0], "look": [-0.1, 1.0, -0.1], "fov": 52}, {"t": "end", "pos": [0.2, 2.0, 5.2], "look": [-0.1, 1.2, -0.2], "fov": 54}]},
   "fx": [COIN("itay", "L0.end")]},
  {"name": "המתנה של הראל", "set": "street", "time": "day",
   "lines": [{"text": "ומחר יש להראל יום הולדת."}, {"text": "והמתנה שהוא הכי רוצה… עולה חמישים שקל.", "gap": 0.3}], "lead": 0.3, "tail": 0.6,
   "props": [{"type": "kiosk", "at": [0, -3.4], "price": "כרטיס פורטנייט\n50 ₪"}],
   "actors": [{"id": "itay", "at": [0.2, -0.4], "face": [[180, 0], [20, "L1-0.05"]], "anim": [["lookUp", 0], ["think", "L1"]], "expr": [["happy", 0], ["worried", "L1.end-0.4"]]}],
   "camera": {"keys": [{"t": 0, "pos": [1.8, 1.6, 3.8], "look": [0, 1.8, -2.6], "fov": 54}, {"t": "L1", "pos": [0.9, 1.35, 2.4], "look": [0.2, 1.15, -0.4], "fov": 50}, {"t": "end", "pos": [0.85, 1.35, 2.1], "look": [0.2, 1.15, -0.4], "fov": 48}]},
   "fx": [{"type": "counter", "from": 1, "to": 1, "at": "L1", "dur": 0.1}]},
  {"name": "המשימה", "set": "street", "time": "day", "lines": [{"who": "itay", "vo": False, "text": "אז היום… אני עוזר לכולם!"}], "lead": 0.3, "tail": 0.5,
   "actors": [{"id": "itay", "at": [0, 0], "anim": [["idle", 0], ["celebrate", "L0.end-0.4"]], "expr": [["determined", 0], ["laugh", "L0.end-0.4"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0, 1.3, 2.6], "look": "itay", "fov": 46}, {"t": "end", "pos": [0, 1.25, 1.9], "look": "itay", "fov": 44}]},
   "sfx": [{"name": "stinger", "at": "L0.end-0.4", "gain": -2}]},
  {"name": "עוזר לכולם", "set": "street", "time": "day",
   "lines": [{"who": "maya", "text": "תודה, איתי!", "at": 1.4}, {"who": "mom", "text": "תודה, מתוק!", "gap": 1.3}, {"who": "kiosk", "text": "תודה, ילד!", "gap": 1.3}], "tail": 0.5,
   "props": [{"type": "kiosk", "at": [5.0, -3.6]}, {"type": "box", "at": [3.6, -1.4]}],
   "actors": [{"id": "itay", "at": [-3.6, 1.0], "move": [[-3.6, 1.0, 0], [-2.2, 0.4, 1.0], [-2.2, 0.4, "L0.end"], [0.3, 0.4, "L0.end+1.0"], [0.3, 0.4, "L1.end"], [3.4, -0.6, "L1.end+1.0"]],
              "face": [[90, 0], [180, 1.0], [90, "L0.end"], [180, "L0.end+1.0"], [90, "L1.end"], [150, "L1.end+1.0"]],
              "anim": [["run", 0], ["offerHand", 1.0], ["run", "L0.end"], ["holdUp", "L0.end+1.0"], ["run", "L1.end"], ["hold", "L1.end+1.0"]], "expr": "happy"},
              {"id": "maya", "at": [-2.2, -0.4], "face": 0, "anim": [["sad", 0], ["celebrate", "L0"]], "expr": [["sad", 0], ["happy", "L0"]]},
              {"id": "mom", "at": [1.3, -0.5], "face": -30, "anim": [["idle", 0], ["wave", "L1"]], "expr": "smile"},
              {"id": "kiosk", "at": [4.4, -2.2], "face": 20, "anim": [["idle", 0], ["wave", "L2"]], "expr": "smile"}],
   "camera": {"keys": [{"t": 0, "pos": [-2.6, 2.4, 5.6], "look": [-2.4, 1.2, 0], "fov": 52}, {"t": "L0.end", "pos": [-2.4, 2.4, 5.6], "look": [-2.2, 1.2, 0], "fov": 52},
                       {"t": "L1-0.1", "pos": [0.5, 2.4, 5.4], "look": [0.6, 1.2, 0], "fov": 52}, {"t": "L1.end", "pos": [0.7, 2.4, 5.4], "look": [0.8, 1.2, 0], "fov": 52},
                       {"t": "L2-0.1", "pos": [3.4, 1.9, 4.6], "look": [3.8, 1.3, -1.2], "fov": 52}, {"t": "end", "pos": [3.4, 1.9, 4.2], "look": [3.8, 1.3, -1.2], "fov": 52}]},
   "fx": [COIN("itay", "L0.end"), COIN("itay", "L1.end"), COIN("itay", "L2.end"), {"type": "counter", "from": 1, "to": 4, "at": 0, "dur": "end"}]},
  {"name": "עד הערב", "set": "street", "time": "sunset", "lines": [{"text": "עזרתי לכולם. כל היום."}, {"text": "ובערב… היו לי ארבעים ותשעה שקלים.", "gap": 0.3}], "lead": 0.2, "tail": 0.6,
   "props": [{"type": "coinpile", "at": [0.3, 0.6], "n": 49}],
   "actors": [{"id": "itay", "at": [-0.3, 0.4], "face": 30, "anim": [["holdUp", 0], ["lookDown", "L1"]], "expr": [["happy", 0], ["worried", "L1.end-0.3"]]},
              {"id": "grandpa", "at": [-2.4, -1.4], "face": 30, "anim": "wave", "expr": "happy"}, {"id": "e1", "cast": "extra1", "at": [2.4, -1.6], "face": -30, "anim": "wave", "expr": "smile"}],
   "camera": {"keys": [{"t": 0, "pos": [0, 2.2, 5.6], "look": [0, 1.2, -0.4], "fov": 54}, {"t": "end", "pos": [0, 1.6, 3.0], "look": [0, 0.9, 0.4], "fov": 50}]},
   "fx": [{"type": "coins", "on": "itay", "from": 0.1, "to": "L1", "every": 0.18, "gain": -16}, {"type": "counter", "from": 4, "to": 49, "at": 0, "dur": "L1"}], "sfx": [{"name": "fail", "at": "L1.end", "gain": -10}]},
  {"name": "חסר שקל אחד", "set": "bedroom", "time": "night",
   "lines": [{"text": "חסר לי רק שקל אחד."}, {"who": "harel", "text": "איתי? מה אתה עושה ער?", "gap": 0.4}, {"who": "itay", "vo": False, "text": "כלום!", "gap": 0.15}], "lead": 0.3, "tail": 0.6,
   "props": [{"type": "bed", "at": [0.3, -4.1], "color": "#2c3e6b"}, {"type": "coinpile", "at": [0.6, -4.3], "n": 49}, {"type": "door", "at": [-1.9, -5.85]}],
   "actors": [{"id": "itay", "at": [0.0, -4.6], "y": 0.16, "anim": [["sitPlay", 0], ["surprised", "L1"], ["sitCoverEyes", "L2.end"]], "expr": [["sad", 0], ["shock", "L1"], ["smug", "L2"]]},
              {"id": "harel", "at": [-1.9, -4.9], "face": 60, "anim": "idle", "expr": [["surprised", 0], ["think", "L2.end"]], "show": [["L1-0.4", 99]]}],
   "camera": {"keys": [{"t": 0, "pos": [0.2, 1.8, -1.6], "look": [0.2, 0.9, -4.5], "fov": 50}, {"t": "L1-0.1", "pos": [0.2, 1.8, -1.8], "look": [0.2, 0.9, -4.5], "fov": 50}, {"t": "L1", "pos": [0.6, 2.2, 0.4], "look": [-0.6, 1.2, -4.6], "fov": 54}, {"t": "end", "pos": [0.6, 2.2, 0.0], "look": [-0.6, 1.2, -4.6], "fov": 52}]},
   "sfx": [{"name": "creak", "at": "L1-0.4", "gain": -6}]},
  {"name": "יום ההולדת", "set": "kitchen", "setOpts": {"meal": "none"},
   "lines": [{"who": "itay", "vo": False, "text": "מזל טוב, הראל! חסר שקל אחד… סליחה.", "at": 0.6}, {"who": "harel", "vo": False, "text": "איתי… תודה.", "gap": 0.6}, {"who": "itay", "vo": False, "text": "רגע! עכשיו יש חמישים!", "gap": 0.5}], "tail": 0.6,
   "props": [{"type": "table", "at": [0, -1.6], "w": 1.6, "d": 0.9, "h": 0.8}, {"type": "coinpile", "at": [0.0, -1.5], "y": 0.8, "n": 49}],
   "actors": [{"id": "harel", "at": [0.6, -0.6], "face": -40, "anim": [["surprised", 0], ["idle", "L0.end"], ["hug", "L1.end+0.2"]], "expr": [["surprised", 0], ["smile", "L0.end"], ["laugh", "L2"]], "look": {"partyHat": True}},
              {"id": "itay", "at": [-0.6, -0.4], "face": 40, "anim": [["offerHand", 0], ["sad", "L0.end-0.6"], ["celebrate", "L1.end+0.4"]], "expr": [["happy", 0], ["sad", "L0.end-0.6"], ["shock", "L1.end+0.1"], ["laugh", "L2"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0, 1.9, 4.4], "look": [0, 1.2, -0.8], "fov": 52}, {"t": "end", "pos": [0, 1.8, 3.6], "look": [0, 1.2, -0.8], "fov": 50}]},
   "fx": [COIN("itay", "L1.end"), {"type": "counter", "from": 49, "to": 50, "at": "L1.end", "dur": 0.3}], "sfx": [{"name": "ding", "at": "L1.end+0.05", "gain": -4}]},
  {"name": "סיום – קונים ביחד", "set": "street", "time": "sunset", "lines": [{"text": "בעיר שלי, תודה שווה שקל. אבל התודה הזאת… הייתה שווה הכי הרבה.", "at": 0.6}], "tail": 1.6,
   "props": [{"type": "kiosk", "at": [0, -3.4], "price": "כרטיס פורטנייט\n50 ₪"}],
   "actors": [{"id": "harel", "at": [0.4, -0.6], "face": 160, "anim": "holdHands", "expr": "happy", "look": {"partyHat": True}}, {"id": "itay", "at": [-0.35, -0.55], "face": 200, "anim": "holdHands", "expr": "happy"},
              {"id": "kiosk", "at": [0, -2.0], "face": 0, "anim": "wave", "expr": "happy"}],
   "camera": {"keys": [{"t": 0, "pos": [0, 1.5, 3.6], "look": [0, 1.4, -1.2], "fov": 52}, {"t": "end", "pos": [0, 2.1, 5.2], "look": [0, 1.6, -1.4], "fov": 54}]}},
  card("למי אתם רוצים להגיד תודה?")],
 "thumbnail": thumb({"set": "street", "time": "day", "props": [{"type": "coinpile", "at": [0.6, 1.0], "n": 50}],
                     "actors": [{"id": "itay", "at": [0, 0.5], "anim": "celebrate", "expr": "laugh", "phase": 0.4}, {"id": "grandpa", "at": [-1.6, -0.8], "face": 30, "anim": "wave", "expr": "happy"}, {"id": "maya", "at": [1.6, -0.8], "face": -30, "anim": "celebrate", "expr": "happy"}],
                     "camera": {"keys": [{"t": 0, "pos": [0, 1.6, 4.6], "look": [0, 1.3, 0], "fov": 52}]},
                     "fx": [{"type": "rain", "from": 0.2, "to": 1.25, "rate": 60, "center": [0, 0.5]}]}, "בעיר שלי יש חוק:", "תודה = שקל!"),
}

# =====================================================================
# 18 – תחרות צחצוח (הראל שונא לצחצח)
# =====================================================================
EPS["18-shinayim"] = {"narrator": "harel",
 "title": "בעיר שלי יש חוק: על כל צחצוח שיניים – מקבלים שקל",
 "youtube": yt("בעיר שלי: על כל צחצוח שיניים מקבלים שקל 🪥✨ #shorts", "בעיר שלי יש חוק: על כל צחצוח שיניים – מקבלים שקל!\nאיתי מצחצח כל היום… והראל שונא לצחצח. אז הם עושים תחרות 😁✨\n\nמי אצלכם מצחצח הכי הרבה? 👇", ["שיניים", "צחצוח", "תחרות", "אחים"]),
 "shots": [
  {"name": "פתיחה – איתי מצחצח", "set": "bedroom", "time": "day", "lines": [{"text": "בעיר שלי יש חוק: על כל צחצוח שיניים – מקבלים שקל.", "at": 0.4}], "tail": 0.4,
   "actors": [{"id": "itay", "at": [0.3, -3.2], "face": 10, "hold": "toothbrush", "anim": "brush", "expr": "happy"}],
   "camera": {"keys": [{"t": 0, "pos": [0.4, 1.5, 0.6], "look": [0.3, 1.1, -3.2], "fov": 48}, {"t": "end", "pos": [0.4, 1.4, -1.0], "look": [0.3, 1.15, -3.2], "fov": 46}]},
   "fx": [{"type": "coins", "on": "itay", "from": 0.4, "to": "end", "every": 0.35, "gain": -10}]},
  {"name": "איתי מזמין גלידה לכולם", "set": "street", "time": "day",
   "lines": [{"text": "ואיתי? איתי מצחצח… כל היום."}, {"who": "itay", "vo": False, "text": "גלידה לכולם! אני מזמין!", "gap": 0.3}], "lead": 0.2, "tail": 0.8,
   "props": [{"type": "kiosk", "at": [0, -3.4]}, {"type": "coinpile", "at": [-0.9, -1.6], "n": 60}],
   "actors": [{"id": "itay", "at": [-0.4, -1.2], "face": 20, "hold": "toothbrush", "anim": [["brush", 0], ["celebrate", "L1"]], "expr": [["happy", 0], ["laugh", "L1"]]},
              {"id": "kiosk", "at": [0.4, -2.2], "face": -10, "anim": "wave", "expr": "happy"},
              {"id": "maya", "at": [1.2, -0.4], "face": -30, "hold": "icecream", "anim": [["idle", 0], ["eatDance", "L1.end"]], "expr": "happy"},
              {"id": "e3", "cast": "extra3", "at": [-1.8, 0.0], "face": 40, "hold": "icecream", "anim": [["idle", 0], ["eatDance", "L1.end"]], "expr": "happy"},
              {"id": "harel", "at": [2.4, 0.8], "face": -50, "anim": "armsCross", "expr": "angry"}],
   "camera": {"keys": [{"t": 0, "pos": [0.2, 2.0, 4.6], "look": [0, 1.4, -1.0], "fov": 54}, {"t": "L1.end", "pos": [0.4, 2.0, 4.6], "look": [0.4, 1.4, -0.6], "fov": 54}, {"t": "end", "pos": [1.6, 1.7, 3.6], "look": [2.2, 1.3, 0.8], "fov": 46}]},
   "fx": [{"type": "coins", "on": "itay", "from": 0, "to": "L1", "every": 0.3, "gain": -14}]},
  {"name": "הראל שונא לצחצח", "set": "street", "time": "day",
   "lines": [{"text": "ואני? אני שונא לצחצח."}, {"who": "harel", "vo": False, "text": "שקל אחד?! זה הכל?", "gap": 1.1}, {"who": "itay", "text": "אני כבר באלף.", "gap": 0.2}], "lead": 0.2, "tail": 0.6,
   "actors": [{"id": "harel", "at": [0.4, 0], "face": -20, "hold": "toothbrush", "anim": [["armsCross", 0], ["brush", "L0.end"], ["shrug", "L1"]], "expr": [["angry", 0], ["sad", "L0.end"], ["shock", "L1"], ["angry", "L2.end"]]},
              {"id": "itay", "at": [-1.0, 0.4], "face": 40, "hold": "toothbrush", "anim": "brush", "expr": "smug", "show": [["L2-0.6", 99]]}],
   "camera": {"keys": [{"t": 0, "pos": [0.4, 1.8, 3.4], "look": [0.4, 1.4, 0], "fov": 48}, {"t": "L2-0.6", "pos": [0, 1.8, 4.4], "look": [-0.2, 1.3, 0.2], "fov": 52}, {"t": "end", "pos": [0, 1.8, 4.0], "look": [-0.2, 1.3, 0.2], "fov": 50}]},
   "fx": [COIN("harel", "L0.end+0.8")]},
  {"name": "תחרות!", "set": "street", "time": "day",
   "lines": [{"who": "harel", "vo": False, "text": "איתי! תחרות צחצוח!"}, {"who": "itay", "vo": False, "text": "בוא!", "gap": 0.2}], "lead": 0.2, "tail": 0.5,
   "actors": [{"id": "harel", "at": [0.6, 0], "face": -60, "hold": "toothbrush", "anim": [["point", 0], ["holdUp", "L1"]], "expr": "determined"}, {"id": "itay", "at": [-0.6, 0.2], "face": 60, "hold": "toothbrush", "anim": [["idle", 0], ["holdUp", "L1"]], "expr": [["surprised", 0], ["determined", "L1"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0, 1.6, 4.4], "look": [0, 1.2, 0.1], "fov": 50}, {"t": "end", "pos": [0, 1.55, 3.6], "look": [0, 1.2, 0.1], "fov": 48}]},
   "sfx": [{"name": "stinger", "at": "L1", "gain": -2}]},
  {"name": "התחרות במטבח", "set": "kitchen", "setOpts": {"meal": "none"},
   "lines": [{"who": "mom", "text": "מוכנים… צחצחו!"}, {"text": "צחצחנו… וצחצחנו… וצחצחנו…", "gap": 0.6}], "lead": 0.2, "tail": 2.2,
   "actors": [{"id": "mom", "at": [0, -1.6], "face": 0, "anim": [["holdUp", 0], ["point", "L0.end-0.3"], ["coverEyes", "L1.end+0.4"]], "expr": [["smile", 0], ["shock", "L1.end+0.4"]]},
              {"id": "harel", "at": [0.8, -0.2], "face": -15, "hold": "toothbrush", "anim": [["idle", 0], ["brush", "L0.end"]], "expr": [["determined", 0], ["laugh", "L1.end"]]},
              {"id": "itay", "at": [-0.8, -0.1], "face": 15, "hold": "toothbrush", "anim": [["idle", 0], ["brush", "L0.end"]], "expr": [["determined", 0], ["laugh", "L1.end"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0, 2.0, 4.6], "look": [0, 1.3, -0.8], "fov": 54}, {"t": "end", "pos": [0, 1.8, 3.6], "look": [0, 1.25, -0.6], "fov": 52}]},
   "fx": [{"type": "counter", "label": "הראל", "from": 0, "to": 998, "at": "L0.end", "dur": "end", "x": 0.74},
          {"type": "counter", "label": "איתי", "from": 1000, "to": 1998, "at": "L0.end", "dur": "end", "x": 0.26},
          SMILE("harel", "L1", size=1.0, power=1.5), SMILE("itay", "L1", size=1.0, power=1.5),
          SMILE("harel", "L1.end+0.4", size=2.2, power=4), SMILE("itay", "L1.end+0.4", size=2.2, power=4),
          {"type": "flash", "at": "end-0.4", "dur": 0.5}],
   "sfx": [{"name": "ding", "at": "L0.end", "gain": -6}, {"name": "sparkle", "at": "L1", "gain": -4}, {"name": "sparkle", "at": "L1.end+0.4", "gain": -2}]},
  {"name": "בלילה – תכבו את האור", "set": "bedroom", "time": "night",
   "lines": [{"who": "mom", "text": "תכבו את האור!", "say": "תְּכַבּוּ את האור!"}, {"who": "harel", "vo": False, "text": "זה לא אור…", "gap": 0.3}, {"who": "itay", "vo": False, "text": "זה אנחנו!", "gap": 0.1},
             {"text": "בעיר שלי, אף אחד לא צריך מנורת לילה.", "gap": 0.6}], "lead": 0.4, "tail": 1.0,
   "props": [{"type": "bed", "at": [-0.9, -4.1], "color": "#4c7bd9"}, {"type": "bed", "at": [1.5, -4.1], "color": "#2c3e6b"}, {"type": "door", "at": [-2.6, -5.85]}],
   "actors": [{"id": "harel", "at": [-0.9, -4.8], "y": 0.16, "anim": "bedSit", "expr": "laugh"}, {"id": "itay", "at": [1.5, -4.8], "y": 0.16, "anim": "bedSit", "expr": "laugh"},
              {"id": "mom", "at": [-2.6, -4.6], "face": 60, "anim": [["coverEyes", 0], ["point", "L0"]], "expr": "angry"}],
   "camera": {"keys": [{"t": 0, "pos": [0.3, 2.5, 1.4], "look": [0.2, 1.25, -4.7], "fov": 58}, {"t": "end", "pos": [0.3, 2.4, 0.6], "look": [0.2, 1.3, -4.7], "fov": 56}]},
   "fx": [SMILE("harel", 0, size=1.8, power=3), SMILE("itay", 0, size=1.8, power=3)]},
  card("מי אצלכם מצחצח הכי הרבה?")],
 "thumbnail": thumb({"set": "kitchen", "setOpts": {"meal": "none"},
                     "actors": [{"id": "harel", "at": [0.7, -0.2], "face": -15, "hold": "toothbrush", "anim": "brush", "expr": "laugh"}, {"id": "itay", "at": [-0.7, -0.1], "face": 15, "hold": "toothbrush", "anim": "brush", "expr": "laugh"}],
                     "camera": {"keys": [{"t": 0, "pos": [0, 1.6, 3.0], "look": [0, 1.3, -0.4], "fov": 52}]},
                     "fx": [SMILE("harel", 0, size=1.6, power=3), SMILE("itay", 0, size=1.6, power=3)]}, "בעיר שלי יש חוק:", "צחצוח = שקל!", y=(0.1, 0.18)),
}

# =====================================================================
# 19 – 'אני כבר בדרך' – מחבואים
# =====================================================================
EPS["19-baderech"] = {"narrator": "harel",
 "title": "בעיר שלי יש חוק: מי שאומר 'אני כבר בדרך' – מגיע מיד למי שקרא לו",
 "youtube": yt("בעיר שלי: מי שאומר 'אני כבר בדרך' – מגיע מיד! 💨 #shorts", "בעיר שלי יש חוק: מי שאומר 'אני כבר בדרך' – מגיע מיד למי שקרא לו! 💨\nעכשיו נסו לשחק מחבואים עם אח קטן וחכם… 😅\n\nאיפה אתם הכי אוהבים להתחבא? 👇", ["מחבואים", "אני כבר בדרך", "אחים", "מצחיק"]),
 "shots": [
  {"name": "מחבואים – ספירה", "set": "street", "time": "day",
   "lines": [{"who": "itay", "text": "שמונה, תשע, עשר! מוכן או לא – אני בא!"}, {"text": "בעיר שלי יש חוק: מי שאומר אני כבר בדרך – מגיע מיד למי שקרא לו.", "gap": 0.3}], "lead": 0.2, "tail": 0.4,
   "props": [{"type": "tree", "at": [-2.2, -1.8], "scale": 1.2}, {"type": "bench", "at": [1.8, -0.6], "rot": -15}],
   "actors": [{"id": "itay", "at": [-2.2, -1.1], "face": 180, "anim": [["coverEyes", 0], ["lookAround", "L0.end"]], "expr": [["neutral", 0], ["determined", "L0.end"]]},
              {"id": "harel", "at": [1.9, -1.3], "face": 20, "anim": "peek", "expr": "smug"}],
   "camera": {"keys": [{"t": 0, "pos": [-1.2, 1.7, 2.6], "look": [-2.1, 1.3, -1.2], "fov": 54}, {"t": "L1", "pos": [-0.1, 2.4, 6.6], "look": [-0.2, 1.1, -1.2], "fov": 62}, {"t": "end", "pos": [-0.1, 2.3, 6.2], "look": [-0.1, 1.1, -1.2], "fov": 60}]}},
  {"name": "פעם ראשונה", "set": "street", "time": "day",
   "lines": [{"who": "itay", "text": "הראל? איפה אתה?"}, {"who": "harel", "vo": False, "text": "אני כבר בדרך… אוי, לא!", "gap": 0.3}, {"who": "itay", "text": "מצאתי!", "gap": 0.4}], "lead": 0.3, "tail": 0.6,
   "props": [{"type": "tree", "at": [-2.2, -1.8], "scale": 1.2}, {"type": "bench", "at": [1.8, -0.6], "rot": -15}],
   "actors": [{"id": "itay", "at": [-1.6, 0.2], "face": [[60, 0]], "anim": [["lookAround", 0], ["shout", "L0"], ["pointLaugh", "L2"]], "expr": [["determined", 0], ["laugh", "L2"]]},
              {"id": "harel", "at": [1.9, -1.3], "face": 20, "anim": [["peek", 0], ["surprised", "L1+0.6"]], "expr": [["smug", 0], ["shock", "L1+0.6"]], "show": [0, "L1.end+0.1"]},
              {"id": "harel2", "cast": "harel", "at": [-0.7, 0.4], "face": -70, "anim": "surprised", "expr": [["shock", 0], ["angry", "L2.end"]], "show": [["L1.end+0.15", 99]]}],
   "camera": {"keys": [{"t": 0, "pos": [0.2, 2.0, 5.0], "look": [0.2, 1.1, -0.4], "fov": 56}, {"t": "L1.end+0.1", "pos": [0.2, 2.0, 5.0], "look": [0.2, 1.1, -0.4], "fov": 56}, {"t": "L1.end+0.15", "pos": [-1.1, 1.6, 3.0], "look": [-1.1, 1.2, 0.2], "fov": 48}, {"t": "end", "pos": [-1.1, 1.6, 2.6], "look": [-1.1, 1.2, 0.2], "fov": 46}]},
   "fx": [POOF("harel", "L1.end+0.05"), POOF("harel2", "L1.end+0.12")], "sfx": [POP("L1.end+0.05", -2)]},
  {"name": "פעם שנייה – גלידה", "set": "street", "time": "day",
   "lines": [{"text": "אז התחבאתי יותר טוב."}, {"who": "itay", "text": "הראל! אתה רוצה גלידה?", "gap": 0.4}, {"who": "harel", "vo": False, "text": "כן! אני כבר בדרך!", "gap": 0.2}, {"who": "itay", "text": "מצאתי!", "gap": 0.4}], "lead": 0.2, "tail": 0.6,
   "props": [{"type": "kiosk", "at": [0, -3.4]}],
   "actors": [{"id": "harel", "at": [2.6, -3.4], "face": -90, "anim": [["peek", 0], ["celebrate", "L2"]], "expr": [["smug", 0], ["happy", "L2"]], "show": [0, "L2.end+0.1"]},
              {"id": "itay", "at": [-0.8, -0.2], "face": 20, "hold": "icecream", "anim": [["holdUp", 0], ["pointLaugh", "L3"]], "expr": [["smug", 0], ["laugh", "L3"]]},
              {"id": "harel2", "cast": "harel", "at": [0.1, 0.0], "face": -60, "anim": "surprised", "expr": [["happy", 0], ["shock", "L3"]], "show": [["L2.end+0.15", 99]]}],
   "camera": {"keys": [{"t": 0, "pos": [3.8, 1.8, -0.6], "look": [2.4, 1.3, -3.4], "fov": 50}, {"t": "L1-0.1", "pos": [3.8, 1.8, -0.6], "look": [2.4, 1.3, -3.4], "fov": 50},
                       {"t": "L1", "pos": [-0.4, 1.6, 3.2], "look": [-0.4, 1.2, -0.2], "fov": 50}, {"t": "end", "pos": [-0.4, 1.6, 2.8], "look": [-0.4, 1.2, -0.2], "fov": 48}]},
   "fx": [POOF("harel", "L2.end+0.05"), POOF("harel2", "L2.end+0.12")], "sfx": [POP("L2.end+0.05", -2)]},
  {"name": "פעם שלישית – לא עונה", "set": "livingroom",
   "lines": [{"text": "בפעם השלישית… החלטתי לא לענות בכלל."}, {"who": "itay", "text": "הראל? יש פיצה!", "gap": 0.3}, {"who": "mom", "text": "הראל, ארוחת ערב!", "gap": 1.4}, {"who": "harel", "vo": False, "text": "אני כבר בדרך!", "gap": 0.2}], "lead": 0.2, "tail": 0.5,
   "props": [{"type": "tv", "at": [0, -5.45], "screen": [["off", 0]]}, {"type": "couch", "at": [0, -1.6], "rot": 180}],
   "actors": [{"id": "harel", "at": [0.3, -2.5], "face": 0, "anim": [["peek", 0], ["coverEyes", "L1.end"], ["celebrate", "L3"]], "expr": [["smug", 0], ["determined", "L1.end"], ["happy", "L3"]], "show": [0, "L3.end+0.1"]}],
   "camera": {"keys": [{"t": 0, "pos": [0.8, 1.9, 2.8], "look": [0.3, 1.0, -2.2], "fov": 52}, {"t": "end", "pos": [0.7, 1.8, 2.0], "look": [0.3, 1.0, -2.2], "fov": 50}]},
   "fx": [POOF("harel", "L3.end+0.05")], "sfx": [POP("L3.end+0.05", -2)]},
  {"name": "ארוחת ערב – מצאתי", "set": "kitchen", "setOpts": {"meal": "dinner"},
   "lines": [{"who": "itay", "text": "מצאתי!", "at": 0.6}, {"who": "harel", "vo": False, "text": "רגע… אז מי מחפש עכשיו?", "gap": 0.4}, {"who": "itay", "text": "אתה!", "gap": 0.2},
             {"text": "בעיר שלי, הכי קשה לשחק מחבואים… כשיש לך אח קטן וחכם.", "gap": 0.5}], "tail": 1.0,
   "actors": [{"id": "harel", "at": [0.0, -2.25], "face": 0, "anim": [["surprised", 0], ["shrug", "L1"]], "expr": [["shock", 0], ["think", "L1"], ["laugh", "L3"]], "show": [0.2, 99]},
              {"id": "itay", "at": [-0.9, -2.25], "face": 40, "anim": [["sit", 0], ["pointLaugh", "L0"], ["celebrate", "L2"]], "expr": [["smug", 0], ["laugh", "L0"]]},
              {"id": "mom", "at": [0.9, -2.25], "face": -30, "anim": "sit", "expr": [["surprised", 0.3], ["smile", "L2"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0, 2.0, 2.2], "look": [0, 1.3, -2.0], "fov": 52}, {"t": "end", "pos": [0, 1.9, 1.4], "look": [0, 1.3, -2.0], "fov": 50}]},
   "fx": [POOF("harel", 0.15)], "sfx": [POP(0.15, -2)]},
  card("איפה אתם הכי אוהבים להתחבא?")],
 "thumbnail": thumb({"set": "street", "time": "day", "props": [{"type": "tree", "at": [-2.2, -1.8], "scale": 1.2}],
                     "actors": [{"id": "harel", "at": [0.4, 0.2], "face": -30, "anim": "surprised", "expr": "shock", "phase": 0.4}, {"id": "itay", "at": [-0.9, 0.5], "face": 40, "anim": "pointLaugh", "expr": "laugh"}],
                     "camera": {"keys": [{"t": 0, "pos": [0, 1.6, 3.8], "look": [-0.1, 1.3, 0.2], "fov": 52}]},
                     "fx": [{"type": "poof", "on": "harel", "at": 1.0, "size": 1.4}]}, "בעיר שלי יש חוק:", "'אני כבר בדרך' = פוף!"),
}

# =====================================================================
# 20 – 'אני לא עייף' – לחכות לחצות
# =====================================================================
CLKFX = lambda m: {"type": "timer", "format": "clock", "from": m, "to": m, "at": 0, "dur": 99}
LIV = [{"type": "tv", "at": [0, -5.45], "screen": [["off", 0]]}, {"type": "couch", "at": [0, -1.6], "rot": 180}]
SIT = lambda id_, x, anim, expr, **kw: dict({"id": id_, "at": [x, -1.55], "y": 0.05, "face": 180, "anim": anim, "expr": expr}, **kw)
EPS["20-lo-ayef"] = {"narrator": "harel",
 "title": "בעיר שלי יש חוק: מי שאומר 'אני לא עייף' – נרדם באותה שנייה",
 "youtube": yt("בעיר שלי: מי שאומר 'אני לא עייף' – נרדם מיד! 😴🎆 #shorts", "בעיר שלי יש חוק: מי שאומר 'אני לא עייף' – נרדם באותה שנייה! 😴\nוהלילה כל המשפחה רוצה להישאר ערה עד הזיקוקים של חצות… 🎆\n\nמי אצלכם נרדם ראשון? 👇", ["לישון", "אני לא עייף", "זיקוקים", "חצות", "משפחה"]),
 "shots": [
  {"name": "פתיחה – סבא", "set": "street", "time": "night",
   "lines": [{"who": "maya", "text": "סבא, אתה עייף?"}, {"who": "grandpa", "text": "אני? אני לא עייף!", "gap": 0.2}, {"text": "בעיר שלי יש חוק: מי שאומר אני לא עייף – נרדם. באותה שנייה.", "gap": 0.9}], "lead": 0.3, "tail": 0.5,
   "props": [{"type": "bench", "at": [0, -1.3]}],
   "actors": [{"id": "grandpa", "at": [0, -1.25], "anim": [["sit", 0], ["sleepSit", "L1.end+0.05"]], "expr": [["neutral", 0], ["smug", "L1"], ["sleep", "L1.end+0.05"]]},
              {"id": "maya", "at": [1.2, -0.4], "face": -50, "anim": [["idle", 0], ["shrug", "L1.end+0.5"]], "expr": [["neutral", 0], ["surprised", "L1.end+0.2"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0.6, 1.9, 4.4], "look": [0.4, 1.1, -0.9], "fov": 54}, {"t": "end", "pos": [0.5, 1.8, 3.8], "look": [0.3, 1.05, -0.9], "fov": 52}]},
   "fx": [ZZZ("L1.end+0.4", 0.45, 0.34)], "sfx": [SN("L1.end+0.4"), SN("L2+1.5", -6)]},
  {"name": "הלילה – הזיקוקים", "set": "livingroom",
   "lines": [{"text": "והלילה, כל המשפחה רוצה לראות את הזיקוקים של חצות."}, {"who": "dad", "text": "אף אחד לא אומר את המשפט!", "gap": 0.3}, {"who": "itay", "text": "אף אחד!", "gap": 0.1}], "lead": 0.2, "tail": 0.6,
   "props": LIV, "fx_clock": 1430,
   "actors": [SIT("dad", -0.9, [["sitWatch", 0], ["point", "L1"]], [["neutral", 0], ["determined", "L1"]]), SIT("mom", -0.3, "sitWatch", "smile"),
              SIT("harel", 0.3, "sitWatch", [["happy", 0], ["determined", "L1.end"]]), SIT("itay", 0.85, [["sitWatch", 0], ["celebrate", "L2"]], [["happy", 0], ["laugh", "L2"]], scale=1)],
   "camera": {"keys": [{"t": 0, "pos": [0.0, 2.4, -5.2], "look": [0, 1.2, -1.6], "fov": 70}, {"t": "end", "pos": [0.0, 2.35, -5.0], "look": [0, 1.2, -1.6], "fov": 68}]}},
  {"name": "23:54 – אבא", "set": "livingroom",
   "lines": [{"who": "mom", "text": "אתה מפהק. אתה עייף?"}, {"who": "dad", "text": "אני לא עייף!", "gap": 0.2}], "lead": 0.3, "tail": 1.3,
   "props": LIV, "fx_clock": 1434,
   "actors": [SIT("dad", -0.9, [["sitWatch", 0], ["sleepSit", "L1.end+0.05"]], [["sleep", 0], ["determined", "L1"], ["sleep", "L1.end+0.05"]]), SIT("mom", -0.3, "sitWatch", [["smug", 0], ["surprised", "L1.end+0.2"]]),
              SIT("harel", 0.3, "sitWatch", [["neutral", 0], ["facepalm", "L1.end+0.3"]]), SIT("itay", 0.85, "sitWatch", [["neutral", 0], ["shock", "L1.end+0.2"]])],
   "camera": {"keys": [{"t": 0, "pos": [-0.6, 1.9, -4.8], "look": [-0.6, 1.2, -1.6], "fov": 58}, {"t": "end", "pos": [-0.6, 1.85, -4.5], "look": [-0.6, 1.2, -1.6], "fov": 56}]},
   "fx": [ZZZ("L1.end+0.3", 0.36, 0.34)], "sfx": [SN("L1.end+0.3")]},
  {"name": "23:57 – אמא", "set": "livingroom",
   "lines": [{"who": "itay", "text": "אמא, את עייפה?"}, {"who": "mom", "text": "אני לא עייפה!", "gap": 0.2}, {"who": "itay", "text": "אופס.", "gap": 0.9}], "lead": 0.3, "tail": 0.6,
   "props": LIV, "fx_clock": 1437,
   "actors": [SIT("dad", -0.9, "sleepSit", "sleep"), SIT("mom", -0.3, [["sitWatch", 0], ["sleepSit", "L1.end+0.05"]], [["smile", 0], ["sleep", "L1.end+0.05"]]),
              SIT("harel", 0.3, [["sitWatch", 0], ["sitCoverEyes", "L1.end+0.3"]], [["neutral", 0], ["shock", "L1.end+0.2"]]), SIT("itay", 0.85, "sitWatch", [["neutral", 0], ["shock", "L1.end+0.2"], ["worried", "L2"]])],
   "camera": {"keys": [{"t": 0, "pos": [0.0, 2.2, -5.1], "look": [0, 1.2, -1.6], "fov": 66}, {"t": "end", "pos": [0.0, 2.15, -4.9], "look": [0, 1.2, -1.6], "fov": 64}]},
   "fx": [ZZZ("L1.end+0.3", 0.45, 0.32), ZZZ("L1.end+0.3", 0.25, 0.4)], "sfx": [SN("L1.end+0.3")]},
  {"name": "23:59 – רק שנינו", "set": "livingroom",
   "lines": [{"text": "נשארנו רק שנינו."}, {"who": "harel", "vo": False, "text": "איתי, אתה עייף?", "gap": 0.4}, {"who": "itay", "text": "אני לא עיי—", "gap": 0.2}], "lead": 0.3, "tail": 1.4,
   "props": LIV, "fx_clock": 1439,
   "actors": [SIT("dad", -0.9, "sleepSit", "sleep"), SIT("mom", -0.3, "sleepSit", "sleep"),
              SIT("harel", 0.3, [["sitWatch", 0], ["shout", "L2.end-0.3"]], [["neutral", 0], ["smug", "L1"], ["shock", "L2.end-0.3"]]),
              SIT("itay", 0.85, [["sleepSit", 0], ["sitWatch", "L1.end"], ["surprised", "L2.end"]], [["sleep", 0], ["determined", "L1.end"], ["shock", "L2.end"]])],
   "camera": {"keys": [{"t": 0, "pos": [0.6, 1.9, -4.8], "look": [0.55, 1.2, -1.6], "fov": 58}, {"t": "end", "pos": [0.6, 1.85, -4.4], "look": [0.55, 1.2, -1.6], "fov": 54}]},
   "fx": [{"type": "text", "style": "comic", "text": "שששש!", "at": "L2.end-0.2", "dur": 1.2, "x": 0.5, "y": 0.3, "rot": -6}],
   "sfx": [{"name": "scratch", "at": "L2.end-0.1", "gain": -4}]},
  {"name": "חצות – זיקוקים", "set": "street", "time": "night",
   "lines": [{"who": "itay", "text": "איזה זיקוקים!", "at": 1.2}, {"who": "harel", "vo": False, "text": "איזה יופי… ואני בכלל לא עייף.", "gap": 1.0}, {"who": "itay", "text": "הראל?", "gap": 0.9},
             {"text": "בעיר שלי, את הזיקוקים רואים רק… מי שלא אומר את זה.", "gap": 0.4}], "tail": 1.2,
   "actors": [{"id": "harel", "at": [0.4, 1.4], "face": 180, "anim": [["lookUp", 0], ["sleepSit", "L1.end+0.05"]], "y": 0, "expr": [["happy", 0], ["sleep", "L1.end+0.05"]]},
              {"id": "itay", "at": [-0.4, 1.5], "face": [[180, 0], [100, "L2-0.3"]], "anim": [["lookUp", 0], ["celebrate", "L0"], ["laugh", "L2.end"]], "expr": [["happy", 0], ["laugh", "L0"], ["surprised", "L2"], ["laugh", "L2.end"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0, 1.1, 5.4], "look": [0, 6.0, -8], "fov": 64}, {"t": "L1.end", "pos": [0, 1.1, 5.0], "look": [0, 5.6, -8], "fov": 64}, {"t": "L1.end+0.05", "pos": [1.4, 1.4, -0.4], "look": [0.1, 1.0, 1.4], "fov": 52}, {"t": "end", "pos": [1.3, 1.35, -0.1], "look": [0.1, 1.0, 1.4], "fov": 50}]},
   "fx": [{"type": "text", "style": "comic", "text": "שנה טובה!", "at": 0.2, "dur": 1.4, "x": 0.5, "y": 0.24, "rot": -5}, ZZZ("L1.end+0.3", 0.5, 0.36)]
         + [{"type": "poof", "pos": [x, y, -8], "at": at, "size": sz, "dur": 1.2, "color": c} for x, y, at, sz, c in
            [(-3, 7.5, 0.3, 4, "#ff5d5d"), (2.5, 8.5, 0.7, 4.5, "#ffd23f"), (0, 9.5, 1.1, 5, "#4cc9f0"), (-2, 8.8, 1.6, 4, "#80ed99"), (3, 7.2, 2.0, 4.2, "#c77dff"), (-0.5, 8.0, 2.5, 4.6, "#ff9f1c"), (1.5, 9.8, 3.0, 4.4, "#ff5d5d"), (-3.2, 9.0, 3.4, 4, "#4cc9f0")]],
   "sfx": [{"name": "impact", "at": a, "gain": -12} for a in (0.3, 0.7, 1.1, 1.6, 2.0, 2.5, 3.0, 3.4)] + [{"name": "sparkle", "at": 0.4, "gain": -6}, SN("L1.end+0.4")]},
  card("מי אצלכם נרדם ראשון?")],
 "thumbnail": thumb({"set": "livingroom", "props": LIV, "fx_clock": 1439,
                     "actors": [SIT("dad", -0.9, "sleepSit", "sleep"), SIT("mom", -0.3, "sleepSit", "sleep"), SIT("harel", 0.3, "surprised", "shock"), SIT("itay", 0.85, "sleepSit", "sleep")],
                     "camera": {"keys": [{"t": 0, "pos": [0.0, 2.4, -5.2], "look": [0, 1.2, -1.6], "fov": 70}]},
                     "fx": [ZZZ(0, 0.3, 0.5, 9)]}, "בעיר שלי יש חוק:", "'אני לא עייף' = נרדמים!", y=(0.1, 0.18)),
}

# =====================================================================
# 21 – 'לא אני' – מי שבר? (איתי מספר)
# =====================================================================
LIV21 = [{"type": "tv", "at": [0, -5.45], "screen": [["off", 0]]}, {"type": "table", "at": [2.2, -3.2], "w": 0.9, "d": 0.6, "h": 0.8}]
VASE_BROKEN = {"type": "vase", "at": [1.2, -2.0], "y": 0, "breakAt": -1, "fall": 0}
LINE = lambda: [{"id": "dad", "at": [-1.8, -2.6], "face": 10}, {"id": "grandpa", "at": [-0.9, -2.7], "face": 5}, {"id": "harel", "at": [0.0, -2.75], "face": 0}, {"id": "itay", "at": [0.85, -2.7], "face": -5}]
EPS["21-lo-ani"] = {"narrator": "itay",
 "title": "בעיר שלי יש חוק: מי שאומר 'לא אני!' – נעלם לחמש דקות",
 "youtube": yt("בעיר שלי: מי שאומר 'לא אני!' – נעלם 🫥🎂 #shorts", "בעיר שלי יש חוק: מי שאומר 'לא אני!' – נעלם לחמש דקות! 🫥\nמישהו שבר את האגרטל… ומי שיגיד את האמת יקבל עוגה 🎂\n\nמה הייתם עושים אם הייתם נעלמים לחמש דקות? 👇", ["לא אני", "נעלם", "עוגה", "אמת", "אחים"]),
 "shots": [
  {"name": "פתיחה – מי שבר?", "set": "livingroom",
   "lines": [{"who": "mom", "text": "מי שבר את האגרטל?!", "at": 0.5}, {"who": "mom", "text": "מי שיגיד את האמת… יקבל עוגה.", "gap": 0.4}, {"text": "בעיר שלי יש חוק: מי שאומר לא אני – נעלם. לחמש דקות.", "gap": 0.5}], "tail": 0.5,
   "props": LIV21 + [VASE_BROKEN, {"type": "cake", "at": [2.2, -3.2], "y": 0.8}],
   "actors": [dict(a, anim="idle", expr="worried") for a in LINE()] + [{"id": "mom", "at": [-2.3, -1.0], "face": 125, "anim": [["point", 0], ["holdUp", "L1"]], "expr": [["angry", 0], ["smug", "L1"]]}],
   "camera": {"keys": [{"t": 0, "pos": [1.6, 1.3, -0.6], "look": [1.2, 0.3, -2.0], "fov": 48}, {"t": "L0.end", "pos": [0.6, 2.2, 2.6], "look": [0, 1.3, -2.4], "fov": 58}, {"t": "L1.end", "pos": [2.6, 1.7, -1.6], "look": [2.2, 1.0, -3.2], "fov": 46}, {"t": "L2", "pos": [0.4, 2.1, 2.8], "look": [0, 1.3, -2.4], "fov": 58}, {"t": "end", "pos": [0.4, 2.0, 2.2], "look": [0, 1.3, -2.4], "fov": 56}]},
   "sfx": [{"name": "stinger", "at": 0.3, "gain": -4}]},
  {"name": "לא אני! לא אני! לא אני!", "set": "livingroom",
   "lines": [{"who": "dad", "text": "לא אני!", "at": 0.3}, {"who": "grandpa", "text": "לא אני!", "gap": 0.4}, {"who": "harel", "text": "לא אני!", "gap": 0.4}], "tail": 1.0,
   "props": LIV21 + [VASE_BROKEN, {"type": "cake", "at": [2.2, -3.2], "y": 0.8}],
   "actors": [dict(LINE()[0], anim=[["idle", 0], ["shrug", "L0"]], expr=[["worried", 0], ["smug", "L0"]], show=[0, "L0.end+0.1"]),
              dict(LINE()[1], anim=[["idle", 0], ["shrug", "L1"]], expr=[["worried", 0], ["smug", "L1"]], show=[0, "L1.end+0.1"]),
              dict(LINE()[2], anim=[["idle", 0], ["shrug", "L2"]], expr=[["worried", 0], ["smug", "L2"]], show=[0, "L2.end+0.1"]),
              dict(LINE()[3], anim="idle", expr=[["worried", 0], ["surprised", "L0.end+0.2"], ["shock", "L2.end+0.2"]]),
              {"id": "mom", "at": [-2.3, -1.0], "face": 125, "anim": "armsCross", "expr": [["angry", 0], ["surprised", "L0.end+0.2"]]}],
   "camera": {"keys": [{"t": 0, "pos": [-1.2, 1.8, 1.4], "look": [-1.4, 1.3, -2.6], "fov": 52}, {"t": "L1-0.2", "pos": [-0.6, 1.8, 1.4], "look": [-0.8, 1.3, -2.6], "fov": 52},
                       {"t": "L2-0.2", "pos": [0.1, 1.8, 1.4], "look": [0.1, 1.3, -2.6], "fov": 52}, {"t": "end", "pos": [0.6, 1.7, 1.0], "look": [0.7, 1.15, -2.6], "fov": 50}]},
   "fx": [POOF("dad", "L0.end+0.05"), POOF("grandpa", "L1.end+0.05"), POOF("harel", "L2.end+0.05"), {"type": "timer", "from": 300, "to": 296, "at": "L0.end+0.1", "dur": "end"}],
   "sfx": [POP("L0.end+0.05", -2), POP("L1.end+0.05", -2), POP("L2.end+0.05", -2)]},
  {"name": "איתי אומר את האמת", "set": "livingroom",
   "lines": [{"who": "mom", "text": "איתי?", "at": 0.3}, {"who": "itay", "vo": False, "text": "אני שברתי. סליחה.", "gap": 0.6}, {"who": "mom", "text": "תודה שאמרת את האמת.", "gap": 0.4}], "tail": 1.4,
   "props": LIV21 + [VASE_BROKEN, {"type": "cake", "at": [2.2, -3.2], "y": 0.8, "move": [[2.2, 0.8, -3.2, "L2.end+0.2"], [0.85, 0.95, -2.35, "L2.end+0.9"]]}],
   "actors": [dict(LINE()[3], anim=[["sad", 0], ["idle", "L1"], ["holdUp", "L2.end+0.8"]], expr=[["worried", 0], ["sad", "L1"], ["shock", "L2.end+0.2"], ["laugh", "L2.end+0.9"]]),
              {"id": "mom", "at": [-2.3, -1.0], "face": [[125, 0], [115, "L2"]], "anim": [["armsCross", 0], ["offerHand", "L2"]], "expr": [["neutral", 0], ["smile", "L2"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0.7, 1.4, 0.2], "look": [0.7, 1.0, -2.7], "fov": 50}, {"t": "end", "pos": [0.4, 1.8, 1.6], "look": [0.0, 1.0, -2.2], "fov": 56}]},
   "fx": [{"type": "timer", "from": 296, "to": 290, "at": 0, "dur": "end"}], "sfx": [{"name": "ding", "at": "L2.end+0.9", "gain": -4}]},
  {"name": "חמש דקות אחר כך", "set": "livingroom",
   "lines": [{"who": "mom", "text": "רגע… איפה העוגה?", "at": 1.0}, {"who": "itay", "vo": False, "text": "לא אני!", "gap": 0.4}, {"text": "בעיר שלי, מי שאומר את האמת – מקבל עוגה. ומי שאוכל את כולה?", "gap": 0.9}, {"text": "לא אני.", "gap": 0.2}], "tail": 1.4,
   "props": LIV21 + [VASE_BROKEN, {"type": "plate", "at": [0.85, -2.3], "y": 0.0}],
   "actors": [dict(LINE()[0], anim=[["idle", 0], ["surprised", "L1.end+0.2"]], expr=[["neutral", 0], ["shock", "L1.end+0.2"]], show=[0.2, 99]),
              dict(LINE()[1], anim=[["idle", 0], ["surprised", "L1.end+0.2"]], expr=[["neutral", 0], ["shock", "L1.end+0.2"]], show=[0.3, 99]),
              dict(LINE()[2], anim=[["idle", 0], ["laugh", "L1.end+0.4"]], expr=[["neutral", 0], ["laugh", "L1.end+0.4"]], show=[0.4, 99]),
              dict(LINE()[3], anim=[["idle", 0], ["shrug", "L1"]], expr=[["smug", 0]], show=[0, "L1.end+0.1"]),
              {"id": "mom", "at": [-2.3, -1.0], "face": 125, "anim": [["idle", 0], ["surprised", "L0"], ["facepalm", "L1.end+0.3"]], "expr": [["happy", 0], ["surprised", "L0"], ["shock", "L1.end+0.2"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0.4, 2.1, 2.6], "look": [0, 1.3, -2.4], "fov": 58}, {"t": "L1-0.1", "pos": [0.4, 2.0, 2.2], "look": [0, 1.3, -2.4], "fov": 56}, {"t": "L1", "pos": [0.9, 1.4, 0.0], "look": [0.85, 1.05, -2.7], "fov": 48}, {"t": "L1.end+0.2", "pos": [0.9, 1.4, 0.0], "look": [0.85, 1.05, -2.7], "fov": 48}, {"t": "L1.end+0.3", "pos": [0.4, 2.1, 2.6], "look": [0, 1.3, -2.4], "fov": 58}, {"t": "end", "pos": [0.4, 2.0, 2.0], "look": [0, 1.3, -2.4], "fov": 56}]},
   "fx": [{"type": "text", "style": "label", "text": "חמש דקות אחר כך…", "at": 0, "dur": 1.0, "x": 0.5, "y": 0.2, "rot": -3}, POOF("dad", 0.15), POOF("grandpa", 0.25), POOF("harel", 0.35), POOF("itay", "L1.end+0.05")],
   "sfx": [POP(0.15, -4), POP(0.25, -4), POP(0.35, -4), POP("L1.end+0.05", -2), {"name": "boing", "at": "L1.end+0.3", "gain": -6}]},
  card("מה הייתם עושים אם הייתם נעלמים?")],
 "thumbnail": thumb({"set": "livingroom", "props": LIV21 + [VASE_BROKEN, {"type": "cake", "at": [2.2, -3.2], "y": 0.8}],
                     "actors": [dict(LINE()[2], anim="shrug", expr="smug", phase=0.4), dict(LINE()[3], anim="surprised", expr="shock"), {"id": "mom", "at": [-1.6, -1.2], "face": 130, "anim": "point", "expr": "angry"}],
                     "camera": {"keys": [{"t": 0, "pos": [0.5, 1.8, 1.4], "look": [0.4, 1.3, -2.6], "fov": 54}]},
                     "fx": [{"type": "poof", "on": "harel", "at": 1.0, "size": 1.3}]}, "בעיר שלי יש חוק:", "'לא אני' = נעלמים!", y=(0.1, 0.18)),
}

for d in EPS.values():
    for sh in d["shots"] + [d["thumbnail"]["shot"]]:
        if "fx_clock" in sh: sh.setdefault("fx", []).insert(0, CLKFX(sh.pop("fx_clock")))
for eid, d in EPS.items():
    ep = {"id": eid, "title": d["title"], "narrator": d["narrator"], "fps": 30, "music": True, "youtube": d["youtube"], "shots": d["shots"], "thumbnail": d["thumbnail"]}
    os.makedirs(os.path.join(ROOT, eid), exist_ok=True)
    json.dump(ep, open(os.path.join(ROOT, eid, "episode.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("wrote", eid, len(d["shots"]))
