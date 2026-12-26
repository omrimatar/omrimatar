import json, os, copy
ROOT = '/home/user/omrimatar/beir-sheli/episodes'

def card(sub):
    return {"name": "כרטיס סיום", "card": {"title": "בעיר שלי", "sub": sub, "text": "כתבו לנו בתגובות!"}, "dur": 2.8, "sfx": [{"name": "pop", "at": 0.05, "gain": -2}]}

def but(text="אבל אני הראל. ואני… לא רוב האנשים."):
    return {"name": "אבל אני הראל", "set": "street", "time": "sunset", "music": False, "lines": [{"text": text}], "lead": 0.35, "tail": 0.35,
            "actors": [{"id": "harel", "at": [0, 0], "anim": "idle", "expr": [["smug", 0], ["determined", "W0.3"]]}],
            "camera": {"keys": [{"t": 0, "pos": [0, 1.85, 3.4], "look": "harel", "fov": 48}, {"t": "W0.3", "pos": [0, 1.85, 2.7], "look": "harel", "fov": 48},
                                {"t": "W0.3+0.15", "pos": [0, 1.9, 1.75], "look": "harel", "fov": 46}, {"t": "end", "pos": [0, 1.9, 1.6], "look": "harel", "fov": 46}]},
            "sfx": [{"name": "scratch", "at": 0, "gain": -2}, {"name": "stinger", "at": "W0.3", "gain": 0}], "fx": [{"type": "shake", "at": "W0.3", "dur": 0.35, "amp": 0.05}]}

def mom_found():
    return {"name": "אמא גילתה", "set": "kitchen", "setOpts": {"meal": "none"}, "lines": [{"text": "עד שאמא גילתה את החוק."}], "lead": 0.2, "tail": 0.5,
            "actors": [{"id": "mom", "at": [0, -0.2], "anim": "think", "expr": [["neutral", 0], ["smug", 0.6]]}],
            "camera": {"keys": [{"t": 0, "pos": [0, 2.25, 2.6], "look": "mom", "fov": 46}, {"t": "end", "pos": [0, 2.3, 1.9], "look": "mom", "fov": 44}]},
            "sfx": [{"name": "stinger", "at": 0.5, "gain": -2}]}

def kitchen_shot(name, lines, harel, extra_fx=None, counter=None, meal="breakfast", tail=0.3, mom=None, dad=None):
    fx = list(extra_fx or [])
    if counter: fx.append({"type": "counter", "from": counter[0], "to": counter[1], "at": 0.1, "dur": "end", **({"label": counter[2]} if len(counter) > 2 else {})})
    return {"name": name, "set": "kitchen", "setOpts": {"meal": meal}, "lines": lines, "lead": 0.1, "tail": tail,
            "actors": [dict({"id": "harel", "at": [1.9, -0.3], "face": -15}, **harel),
                       dict({"id": "mom", "at": [-0.9, -2.25], "anim": "sit", "expr": [["neutral", 0], ["worried", 0.8]]}, **(mom or {})),
                       dict({"id": "dad", "at": [0.9, -2.25], "anim": "sit", "face": 10, "expr": "neutral"}, **(dad or {}))],
            "camera": {"keys": [{"t": 0, "pos": [0.6, 2.3, 5.4], "look": [0.6, 1.3, -1.0], "fov": 52}, {"t": "end", "pos": [1.0, 2.2, 4.8], "look": [0.9, 1.4, -0.8], "fov": 52}]},
            "sfx": [{"name": "whoosh", "at": 0, "gain": -8}], "fx": fx}

def class_shot(name, lines, harel, board, extra_fx=None, counter=None, teacher=None, tail=0.3, props=None):
    fx = list(extra_fx or [])
    if counter: fx.append({"type": "counter", "from": counter[0], "to": counter[1], "at": 0, "dur": "end", **({"label": counter[2]} if len(counter) > 2 else {})})
    return {"name": name, "set": "classroom", "setOpts": {"board": board}, "lines": lines, "lead": 0.1, "tail": tail, "min": 1.6, "props": props or [],
            "actors": [dict({"id": "teacher", "at": [-1.2, -3.7], "face": 180, "anim": "point"}, **(teacher or {})),
                       dict({"id": "harel", "at": [1.6, 0.3]}, **harel),
                       {"id": "maya", "at": [0, 1.75], "face": 180, "anim": "sit"}, {"id": "k1", "cast": "extra3", "at": [-3.2, 1.75], "face": 180, "anim": "sit"},
                       {"id": "k2", "cast": "extra4", "at": [3.2, -0.45], "face": 180, "anim": "sit"}],
            "camera": {"keys": [{"t": 0, "pos": [1.4, 2.5, 6.0], "look": [0.6, 1.5, -1.2], "fov": 52}, {"t": "end", "pos": [1.5, 2.3, 5.2], "look": [0.9, 1.5, -0.8], "fov": 52}]},
            "sfx": [{"name": "whoosh", "at": 0, "gain": -8}], "fx": fx}

def dentist_shot(name, lines, harel, dentist=None, extra_fx=None, counter=None, tail=0.3, cam=None):
    fx = list(extra_fx or [])
    if counter: fx.append({"type": "counter", "from": counter[0], "to": counter[1], "at": 0, "dur": "end", **({"label": counter[2]} if len(counter) > 2 else {})})
    return {"name": name, "set": "dentist", "lines": lines, "lead": 0.1, "tail": tail,
            "actors": [dict({"id": "harel", "at": [0, -0.95], "y": 0.42, "tilt": -32}, **harel),
                       dict({"id": "dentist", "at": [1.45, -1.35], "face": -70, "anim": [["holdUp", 0], ["surprised", 1.0]], "expr": [["neutral", 0], ["shock", 1.0]]}, **(dentist or {}))],
            "camera": cam or {"keys": [{"t": 0, "pos": [-1.0, 2.5, 4.6], "look": [0.3, 1.3, -1.0], "fov": 50}, {"t": "end", "pos": [-0.7, 2.4, 4.0], "look": [0.35, 1.35, -1.0], "fov": 50}]},
            "sfx": [{"name": "whoosh", "at": 0, "gain": -8}], "fx": fx}

def yt(title, desc, tags):
    return {"title": title, "description": desc + "\n\n#בעירשלי #shorts #אנימציה #ילדים #הראל #איתי", "tags": ["בעיר שלי", "אנימציה", "סרטון לילדים", "shorts", "הראל", "איתי"] + tags,
            "categoryId": "1", "privacyStatus": "public", "madeForKids": True, "language": "he"}

def thumb(shot, label, big):
    shot = dict({"name": "תמונה ממוזערת", "dur": 2.0}, **shot)
    shot.setdefault("fx", [])
    shot["fx"] = shot["fx"] + [{"type": "text", "style": "label", "text": label, "at": 0, "dur": 9, "x": 0.5, "y": 0.2, "rot": -3, "size": 46},
                               {"type": "text", "style": "comic", "text": big, "at": 0, "dur": 9, "x": 0.5, "y": 0.29, "rot": -5, "size": 70}]
    return {"at": 1.2, "shot": shot}

EPS = {}

# =====================================================================
# 16 – על כל קפיצה מקבלים שקל
# =====================================================================
EPS["16-kfitsa"] = {
 "title": "בעיר שלי יש חוק: על כל קפיצה – מקבלים שקל",
 "youtube": yt("בעיר שלי: על כל קפיצה מקבלים שקל 🦘💰 #shorts", "בעיר שלי יש חוק: על כל קפיצה – מקבלים שקל!\nאבל מי שקופץ אלף קפיצות ביום… לא נוחת 😱\n\nאיזה חוק יהיה בפרק הבא? 👇", ["קפיצה", "שקל", "מצחיק"]),
 "shots": [
  {"name": "פתיחה – החוק", "set": "street", "time": "day", "lines": [{"text": "בעיר שלי יש חוק: על כל קפיצה – מקבלים שקל."}], "lead": 0.2, "tail": 0.4,
   "actors": [{"id": "harel", "at": [0, 0], "anim": "jump", "expr": "happy"}, {"id": "e1", "cast": "extra1", "at": [-3.2, -1.6], "face": 35, "anim": "idle", "expr": "smile"}, {"id": "e2", "cast": "extra4", "at": [3.0, -2.2], "face": -30, "anim": "jump", "expr": "happy"}],
   "camera": {"keys": [{"t": 0, "pos": [0, 1.9, 7.2], "look": [0, 1.4, 0], "fov": 50}, {"t": "end", "pos": [0, 1.95, 4.6], "look": [0, 1.5, 0], "fov": 50}]},
   "fx": [{"type": "coins", "on": "harel", "from": 0.35, "to": "end", "every": 0.59}]},
  {"name": "רוב האנשים – סבא", "set": "street", "time": "day", "lines": [{"text": "רוב האנשים קופצים פעם או פעמיים ביום. בשביל הכיף."}], "tail": 0.4,
   "actors": [{"id": "grandpa", "at": [0.4, 0], "face": -15, "anim": [["idle", 0], ["jump", 1.0], ["wave", 1.58]], "expr": [["neutral", 0], ["happy", 1.2]]}, {"id": "e5", "cast": "extra5", "at": [-2.6, -2.4], "face": 20, "anim": "idle"}],
   "props": [{"type": "bench", "at": [-1.6, -1.2], "rot": 10}],
   "camera": {"keys": [{"t": 0, "pos": [2.6, 1.9, 5.4], "look": "grandpa:body", "fov": 50}, {"t": "end", "pos": [1.9, 2.0, 4.6], "look": "grandpa", "fov": 50}]},
   "fx": [{"type": "coin", "on": "grandpa", "at": 1.3}], "sfx": [{"name": "boing", "at": 1.0, "gain": -8}]},
  but(),
  kitchen_shot("מונטאז' – ארוחת בוקר", [{"text": "קפצתי בארוחת בוקר…"}], {"anim": "jump", "expr": "happy"},
               [{"type": "coins", "on": "harel", "from": 0.2, "to": "end", "every": 0.3, "gain": -12}], (0, 47)),
  class_shot("מונטאז' – שיעור חשבון", [{"text": "בשיעור חשבון…"}], {"anim": "jump", "expr": "laugh"}, "שיעור חשבון\n7 × 8 = ?",
             [{"type": "coins", "on": "harel", "from": 0.1, "to": "end", "every": 0.3, "gain": -12}], (47, 312)),
  dentist_shot("מונטאז' – רופא שיניים", [{"text": "ואפילו אצל רופא השיניים."}], {"at": [-0.6, 0.2], "y": 0, "tilt": 0, "face": 20, "anim": "jump", "expr": "happy"},
               extra_fx=[{"type": "coins", "on": "harel", "from": 0.1, "to": "end", "every": 0.25, "gain": -12}], counter=(312, 1580)),
  {"name": "איתי מגיע", "set": "street", "time": "day", "lines": [{"who": "itay", "text": "הראל… אתה קנגורו?"}, {"who": "harel", "vo": False, "text": "לא. עשיר.", "gap": 0.2}], "lead": 0.7, "tail": 0.5,
   "actors": [{"id": "harel", "at": [0.75, 0], "face": -40, "anim": "jump", "expr": [["happy", 0], ["smug", "L1"]]},
              {"id": "itay", "at": [-5.5, 0.6], "move": [[-0.85, 0.5, 0.8]], "face": "harel", "anim": [["walk", 0], ["idle", 0.8], ["shrug", "L0+0.3"]], "expr": [["neutral", 0], ["surprised", 0.7], ["neutral", "L1+0.3"]]}],
   "camera": {"keys": [{"t": 0, "pos": [-0.2, 2.0, 6.4], "look": [-0.1, 1.45, 0], "fov": 50}, {"t": "end", "pos": [-0.05, 1.95, 5.4], "look": [0, 1.5, 0], "fov": 50}]},
   "fx": [{"type": "coins", "on": "harel", "from": 0, "to": "end", "every": 0.59, "gain": -14}]},
  {"name": "הבעיה – לא נוחת", "set": "street", "time": "day", "lines": [{"text": "ואז גיליתי בעיה קטנה. מי שקופץ אלף קפיצות ביום… לא נוחת."}], "lead": 0.2, "tail": 1.4,
   "actors": [{"id": "harel", "at": [0, 0], "lift": [[0, "L0.end-0.4"], [3.2, "end"]], "anim": [["jump", 0], ["floatUp", "L0.end-0.4"]], "expr": [["happy", 0], ["worried", "L0.end-1.2"], ["scared", "L0.end-0.2"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0, 1.85, 4.4], "look": [0, 1.4, 0], "fov": 52}, {"t": "L0.end-0.4", "pos": [0, 1.7, 4.4], "look": [0, 1.6, 0], "fov": 54}, {"t": "end", "pos": [0, 1.4, 4.6], "look": [0, 4.0, 0], "fov": 60}]},
   "sfx": [{"name": "rise", "at": "L0.end-0.4", "gain": -4}],
   "fx": [{"type": "coins", "on": "harel", "from": 0, "to": "L0.end-0.4", "every": 0.59, "gain": -14}, {"type": "text", "style": "label", "text": "אלף קפיצות!", "at": "L0.end-1.2", "dur": 1.6, "x": 0.5, "y": 0.2, "rot": -4}]},
  {"name": "באוויר – אמא!", "set": "street", "time": "day", "lines": [{"who": "harel", "vo": False, "text": "אמא!!"}, {"who": "mom", "text": "הראל, תרד מיד!", "gap": 0.2}, {"who": "harel", "vo": False, "text": "אני מנסה!", "gap": 0.2}], "lead": 0.3, "tail": 0.5,
   "props": [{"type": "cloudshape", "at": [-2.5, -3], "y": 8.5, "w": 3, "shapes": [["blob", 0]]}, {"type": "cloudshape", "at": [3, -4], "y": 9.6, "w": 3.6, "shapes": [["blob", 0]], "seed": 8}],
   "actors": [{"id": "harel", "at": [0, 2.6], "lift": [[6.5, 0], [7.2, "end"]], "linear": True, "anim": "floatUp", "expr": "scared"},
              {"id": "mom", "at": [-0.6, 0.2], "face": 15, "anim": [["lookUp", 0], ["shout", "L1"]], "expr": "shock"}, {"id": "dad", "at": [0.7, 0.1], "face": -15, "anim": "lookUp", "expr": "worried"}],
   "camera": {"keys": [{"t": 0, "pos": [0.4, 7.6, 6.4], "look": [0, 7.4, 2.6], "fov": 56}, {"t": "L1-0.05", "pos": [0.3, 7.8, 6.1], "look": [0, 7.6, 2.6], "fov": 56},
                       {"t": "L1", "pos": [0, 1.0, 3.4], "look": [0, 1.8, 0.2], "fov": 58}, {"t": "L2-0.05", "pos": [0, 1.0, 3.2], "look": [0, 1.8, 0.2], "fov": 58},
                       {"t": "L2", "pos": [0.4, 8.0, 6.1], "look": [0, 7.8, 2.6], "fov": 54}, {"t": "end", "pos": [0.3, 8.1, 5.8], "look": [0, 7.9, 2.6], "fov": 52}]}},
  {"name": "איתי והחוט", "set": "street", "time": "day", "lines": [{"who": "itay", "text": "תחזיק חזק!"}, {"who": "itay", "text": "זה יעלה לך חצי.", "gap": 2.6}], "lead": 0.4, "tail": 0.6,
   "actors": [{"id": "harel", "at": [0.6, 0], "lift": [[5.0, 0], [5.0, "L0.end+0.4"], [0, "L0.end+2.4"]], "anim": [["floatUp", 0], ["idle", "L0.end+2.4"]], "expr": [["scared", 0], ["happy", "L0.end+2.4"], ["smile", "L1"]]},
              {"id": "itay", "at": [-0.6, 0.4], "face": [[20, 0], [60, "L0.end+2.5"]], "hold": "yarnball", "anim": [["throw", 0], ["pull", "L0.end+0.2"], ["idle", "L0.end+2.5"]], "expr": [["determined", 0], ["smug", "L1"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0, 2.2, 7.0], "look": [0, 3.4, 0], "fov": 60}, {"t": "L0.end+2.4", "pos": [0, 1.8, 5.2], "look": [0, 1.3, 0], "fov": 54}, {"t": "end", "pos": [0, 1.75, 4.2], "look": [0, 1.3, 0.2], "fov": 52}]},
   "fx": [{"type": "yarn", "on": "harel", "from": 0.3, "anchor": [-0.75, 1.0, 0.55]}], "sfx": [{"name": "whoosh", "at": 0.2, "gain": -6}, {"name": "impact", "at": "L0.end+2.4", "gain": -8}]},
  {"name": "כל העיר באוויר", "set": "street", "time": "day",
   "lines": [{"text": "למחרת, סיפרתי לכל העיר את הטריק שלי."}, {"who": "itay", "vo": False, "text": "מי צריך חוט? עשרה שקלים!", "gap": 0.3}, {"text": "ועכשיו… איתי הכי עשיר בעיר.", "gap": 0.4}], "lead": 0.2, "tail": 1.4,
   "props": [{"type": "coinpile", "at": [0.7, 1.6], "n": 60}],
   "actors": [{"id": "itay", "at": [0, 1.4], "hold": "yarnball", "face": 0, "anim": [["holdUp", 0], ["celebrate", "L2"]], "expr": [["smug", 0], ["laugh", "L2"]]},
              {"id": "harel", "at": [-1.6, 0.2], "y": 3.2, "anim": "floatUp", "expr": "worried"}, {"id": "mom", "at": [1.8, -0.4], "y": 4.0, "anim": "floatUp", "expr": "scared"},
              {"id": "dad", "at": [-3.4, -1.2], "y": 5.0, "anim": "floatUp", "expr": "shock"}, {"id": "grandpa", "at": [3.6, -1.4], "y": 2.6, "anim": "floatUp", "expr": "worried"},
              {"id": "teacher", "at": [-0.4, -2.4], "y": 6.0, "anim": "floatUp", "expr": "scared"}, {"id": "e1", "cast": "extra1", "at": [2.4, -3.0], "y": 6.6, "anim": "floatUp"}, {"id": "e2", "cast": "extra4", "at": [-2.6, -3.2], "y": 7.2, "anim": "floatUp"}],
   "camera": {"keys": [{"t": 0, "pos": [0, 2.0, 9.5], "look": [0, 3.6, -1], "fov": 60}, {"t": "L1-0.05", "pos": [0, 1.9, 8.0], "look": [0, 3.4, -1], "fov": 60}, {"t": "L1", "pos": [0, 1.5, 4.4], "look": [0, 1.2, 1.4], "fov": 52}, {"t": "end", "pos": [0, 1.6, 4.8], "look": [0, 1.6, 1.0], "fov": 56}]},
   "fx": [{"type": "rain", "from": "L2", "to": "end", "rate": 20, "center": [0, 1.2]}]},
  card("איזה חוק יהיה בפרק הבא?")],
 "thumbnail": thumb({"set": "street", "time": "day", "props": [{"type": "cloudshape", "at": [-2.5, -3], "y": 7.2, "w": 3, "shapes": [["blob", 0]]}],
                     "actors": [{"id": "harel", "at": [0, 0], "y": 4.6, "anim": "floatUp", "expr": "shock", "phase": 0.3}, {"id": "itay", "at": [-0.8, 1.6], "face": 160, "anim": "lookUp", "expr": "surprised"}],
                     "camera": {"keys": [{"t": 0, "pos": [0, 2.2, 7.4], "look": [0, 4.0, 0], "fov": 62}]},
                     "fx": [{"type": "rain", "from": 0.1, "to": 1.3, "rate": 60, "center": [0, 0.5]}]}, "בעיר שלי יש חוק:", "קפיצה = שקל!"),
}

# =====================================================================
# 17 – על כל תודה מקבלים שקל
# =====================================================================
EPS["17-toda"] = {
 "title": "בעיר שלי יש חוק: על כל תודה – מקבלים שקל",
 "youtube": yt("בעיר שלי: על כל תודה מקבלים שקל 🙏💰 #shorts", "בעיר שלי יש חוק: על כל תודה – מקבלים שקל!\nאבל מי שאומר אלף פעמים תודה ביום… כבר לא יכול להגיד שום מילה אחרת 😅\n\nלמי אתם רוצים להגיד תודה? 👇", ["תודה", "שקל", "מצחיק"]),
 "shots": [
  {"name": "פתיחה – החוק", "set": "street", "time": "day", "lines": [{"who": "grandpa", "text": "תודה!"}, {"text": "בעיר שלי יש חוק: על כל תודה – מקבלים שקל.", "gap": 0.4}], "lead": 0.6, "tail": 0.4,
   "props": [{"type": "kiosk", "at": [0, -3.4]}],
   "actors": [{"id": "kiosk", "at": [-0.6, -1.9], "face": 20, "anim": [["holdUp", 0], ["wave", "L0.end"]], "expr": "smile"}, {"id": "grandpa", "at": [0.7, -0.6], "face": -150, "anim": [["idle", 0], ["celebrate", "L0.end+0.2"]], "expr": [["smile", 0], ["happy", "L0.end"]]}],
   "camera": {"keys": [{"t": 0, "pos": [1.6, 1.9, 3.6], "look": [0, 1.5, -1.2], "fov": 50}, {"t": "L0.end+0.3", "pos": [1.4, 2.0, 4.6], "look": [0, 1.5, -1.2], "fov": 52}, {"t": "end", "pos": [0.6, 2.2, 5.6], "look": [0, 1.6, -1.5], "fov": 52}]},
   "fx": [{"type": "coin", "on": "grandpa", "at": "L0.end"}]},
  kitchen_shot("רוב האנשים – אבא", [{"text": "רוב האנשים אומרים תודה כמה פעמים ביום. כשצריך."}, {"who": "dad", "text": "תודה.", "gap": 0.3}], {"at": [3.4, 1.4]},
               [{"type": "coin", "on": "dad", "at": "L1.end"}], None, "breakfast", 0.8, mom={"at": [-0.3, -1.0], "face": 60, "anim": "holdUp", "expr": "smile"}, dad={"at": [0.9, -2.25], "face": -20, "anim": "sit", "expr": [["neutral", 0], ["smile", "L1"]]}),
  but("אבל אני הראל. ואני אומר תודה… לכל דבר."),
  kitchen_shot("מונטאז' – מטבח", [{"who": "harel", "vo": False, "text": "תודה, מקרר! תודה, כיסא! תודה, מזלג!"}], {"anim": [["wave", 0], ["point", 1.2], ["celebrate", 2.4]], "expr": "happy"},
               [{"type": "coins", "on": "harel", "from": 0.4, "to": "end", "every": 0.35, "gain": -12}], (0, 60), "breakfast", 0.4),
  class_shot("מונטאז' – כיתה", [{"who": "harel", "vo": False, "text": "תודה, לוח! תודה, עיפרון! תודה, רצפה!"}], {"face": -30, "anim": [["wave", 0], ["point", 1.2], ["lookDown", 2.4]], "expr": "happy"}, "שיעור לשון",
             [{"type": "coins", "on": "harel", "from": 0.3, "to": "end", "every": 0.3, "gain": -12}], (60, 400), teacher={"anim": "shrug", "expr": "surprised"}, tail=0.4),
  dentist_shot("מונטאז' – רופא שיניים", [{"who": "harel", "vo": False, "text": "תודה על הקידוח!"}], {"anim": "wave", "expr": "happy"},
               extra_fx=[{"type": "coins", "on": "harel", "from": 0.2, "to": "end", "every": 0.22, "gain": -12}], counter=(400, 1000), tail=0.6),
  {"name": "הבעיה", "set": "street", "time": "day", "lines": [{"text": "ואז גיליתי בעיה קטנה. מי שאומר אלף פעמים תודה ביום… כבר לא יכול להגיד שום מילה אחרת."}], "lead": 0.2, "tail": 0.4,
   "actors": [{"id": "harel", "at": [0, 0], "anim": [["celebrate", 0], ["surprised", "W0.5"]], "expr": [["happy", 0], ["worried", "W0.5"], ["shock", "W0.8"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0, 1.85, 4.2], "look": "harel", "fov": 52}, {"t": "end", "pos": [0, 1.85, 3.0], "look": "harel", "fov": 50}]},
   "fx": [{"type": "text", "style": "label", "text": "אלף תודה!", "at": "W0.5", "dur": 1.8, "x": 0.5, "y": 0.2, "rot": -4}], "sfx": [{"name": "boing", "at": "W0.5", "gain": -4}]},
  {"name": "ארוחת ערב – רק תודה", "set": "kitchen", "setOpts": {"meal": "dinner"},
   "lines": [{"who": "mom", "text": "הראל, איך היה בבית הספר?"}, {"who": "harel", "vo": False, "text": "תודה.", "gap": 0.2}, {"who": "dad", "text": "כמה זה שתיים ועוד שתיים?", "gap": 0.3},
             {"who": "harel", "vo": False, "text": "תודה!", "gap": 0.2}, {"who": "mom", "text": "אתה מרגיש טוב?", "gap": 0.3}, {"who": "harel", "vo": False, "text": "תודה…", "gap": 0.2}], "lead": 0.2, "tail": 0.7,
   "actors": [{"id": "harel", "at": [2.0, -0.7], "face": -55, "anim": [["idle", 0], ["shrug", "L3"], ["facepalm", "L5"]], "expr": [["worried", 0], ["scared", "L3"], ["sad", "L5"]]},
              {"id": "mom", "at": [-0.9, -2.25], "anim": "sit", "face": 20, "expr": [["smile", 0], ["surprised", "L1.end"], ["worried", "L4"]]},
              {"id": "dad", "at": [0.9, -2.25], "anim": "sit", "face": 30, "expr": [["neutral", 0], ["surprised", "L3.end"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0.8, 2.4, 5.0], "look": [0.6, 1.4, -1.2], "fov": 52}, {"t": "end", "pos": [1.3, 2.2, 3.8], "look": [1.2, 1.4, -0.9], "fov": 50}]},
   "fx": [{"type": "coin", "on": "harel", "at": "L1.end"}, {"type": "coin", "on": "harel", "at": "L3.end"}, {"type": "coin", "on": "harel", "at": "L5.end"}]},
  {"name": "איתי – בבקשה", "set": "street", "time": "sunset",
   "lines": [{"who": "itay", "text": "אני יודע מה עוזר."}, {"who": "itay", "text": "בבקשה.", "gap": 0.6}, {"who": "harel", "vo": False, "text": "איתי! אני יכול לדבר!", "gap": 0.6}], "lead": 0.4, "tail": 0.6,
   "actors": [{"id": "harel", "at": [0.6, 0], "face": -45, "anim": [["sad", 0], ["surprised", "L1.end+0.1"], ["celebrate", "L2"]], "expr": [["sad", 0], ["surprised", "L1.end+0.1"], ["laugh", "L2"]]},
              {"id": "itay", "at": [-0.6, 0.3], "face": 45, "anim": [["idle", 0], ["offerHand", "L1"]], "expr": [["determined", 0], ["smile", "L1"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0, 1.7, 4.0], "look": [0, 1.25, 0.1], "fov": 50}, {"t": "end", "pos": [0, 1.6, 3.2], "look": [0, 1.2, 0.1], "fov": 48}]},
   "fx": [{"type": "flash", "at": "L1.end+0.1", "dur": 0.3}], "sfx": [{"name": "sparkle", "at": "L1.end+0.05", "gain": -2}]},
  {"name": "תודה אמיתית", "set": "street", "time": "sunset",
   "lines": [{"who": "harel", "vo": False, "text": "תודה, איתי."}, {"who": "itay", "text": "בבקשה.", "gap": 0.3}, {"text": "על התודה הזאת לא קיבלתי שקל. היא הייתה שווה הרבה יותר.", "gap": 0.5}], "lead": 0.3, "tail": 1.4,
   "actors": [{"id": "harel", "at": [0.35, 0], "face": -60, "anim": [["idle", 0], ["hug", "L0.end+0.2"]], "expr": [["smile", 0], ["happy", "L1"]]},
              {"id": "itay", "at": [-0.35, 0.1], "face": 60, "anim": [["idle", 0], ["hug", "L0.end+0.2"]], "expr": [["smile", 0], ["happy", "L1"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0, 1.5, 3.2], "look": [0, 1.15, 0], "fov": 48}, {"t": "end", "pos": [0, 2.2, 5.2], "look": [0, 1.3, 0], "fov": 52}]},
   "sfx": [{"name": "ding", "at": "L2.end", "gain": -8}]},
  card("למי אתם רוצים להגיד תודה?")],
 "thumbnail": thumb({"set": "street", "time": "day", "props": [{"type": "coinpile", "at": [0.6, 1.2], "n": 60}],
                     "actors": [{"id": "harel", "at": [0, 0.4], "anim": "celebrate", "expr": "laugh", "phase": 0.4}, {"id": "grandpa", "at": [-1.9, -1.4], "face": 25, "anim": "surprised", "expr": "shock"}],
                     "camera": {"keys": [{"t": 0, "pos": [0, 2.0, 5.6], "look": [0, 1.55, 0], "fov": 52}]},
                     "fx": [{"type": "rain", "from": 0.2, "to": 1.25, "rate": 90, "center": [0, 0]}]}, "בעיר שלי יש חוק:", "תודה = שקל!"),
}

# =====================================================================
# 18 – על כל צחצוח שיניים מקבלים שקל
# =====================================================================
SMILE = lambda at, dur="end", size=1.6, power=3: {"type": "power", "kind": "smile", "on": "harel", "at": at, "dur": dur, "size": size, "power": power}
EPS["18-shinayim"] = {
 "title": "בעיר שלי יש חוק: על כל צחצוח שיניים – מקבלים שקל",
 "youtube": yt("בעיר שלי: על כל צחצוח שיניים מקבלים שקל 🪥✨ #shorts", "בעיר שלי יש חוק: על כל צחצוח שיניים – מקבלים שקל!\nאבל מי שמצחצח אלף פעם ביום… החיוך שלו זוהר 😁✨\n\nכמה פעמים ביום אתם מצחצחים? 👇", ["שיניים", "צחצוח", "שקל", "מצחיק"]),
 "shots": [
  {"name": "פתיחה – החוק", "set": "bedroom", "time": "day", "lines": [{"text": "בעיר שלי יש חוק: על כל צחצוח שיניים – מקבלים שקל."}], "lead": 0.3, "tail": 0.4,
   "actors": [{"id": "harel", "at": [0.4, -3.2], "face": 10, "hold": "toothbrush", "anim": "brush", "expr": "happy"}],
   "camera": {"keys": [{"t": 0, "pos": [0.5, 1.9, 1.4], "look": [0.4, 1.3, -3.2], "fov": 50}, {"t": "end", "pos": [0.5, 1.75, -0.4], "look": [0.4, 1.4, -3.2], "fov": 48}]},
   "fx": [{"type": "coins", "on": "harel", "from": 0.4, "to": "end", "every": 0.5}]},
  kitchen_shot("רוב האנשים – אבא", [{"text": "רוב האנשים מצחצחים פעמיים ביום. בבוקר ובערב."}], {"at": [3.4, 1.4]},
               [{"type": "coin", "on": "dad", "at": 2.0}], None, "breakfast", 0.5, mom={"at": [-0.9, -2.25]}, dad={"at": [0.8, -0.6], "face": 10, "hold": "toothbrush", "anim": "brush", "expr": "smile"}),
  but(),
  kitchen_shot("מונטאז' – ארוחת בוקר", [{"text": "צחצחתי בארוחת בוקר…"}], {"hold": "toothbrush", "anim": "brush", "expr": "happy"},
               [{"type": "coins", "on": "harel", "from": 0.2, "to": "end", "every": 0.3, "gain": -12}], (0, 47)),
  class_shot("מונטאז' – שיעור חשבון", [{"text": "בשיעור חשבון…"}], {"hold": "toothbrush", "anim": "brush", "expr": "happy"}, "שיעור חשבון\n7 × 8 = ?",
             [{"type": "coins", "on": "harel", "from": 0.1, "to": "end", "every": 0.3, "gain": -12}], (47, 312)),
  dentist_shot("מונטאז' – רופא שיניים", [{"text": "ואפילו אצל רופא השיניים."}, {"who": "dentist", "text": "אין לי פה מה לעשות.", "gap": 0.3}], {"hold": "toothbrush", "anim": "brush", "expr": "happy"},
               dentist={"anim": [["holdUp", 0], ["shrug", "L1"]], "expr": [["neutral", 0], ["surprised", "L1"]]},
               extra_fx=[{"type": "coins", "on": "harel", "from": 0.1, "to": "end", "every": 0.25, "gain": -12}], counter=(312, 1580), tail=0.5),
  {"name": "הבעיה – החיוך זוהר", "set": "street", "time": "day", "lines": [{"text": "ואז גיליתי בעיה קטנה. מי שמצחצח אלף פעם ביום… החיוך שלו זוהר."}], "lead": 0.2, "tail": 1.0,
   "actors": [{"id": "harel", "at": [0, 0], "hold": "toothbrush", "anim": [["brush", 0], ["idle", "L0.end-0.6"]], "expr": [["happy", 0], ["laugh", "L0.end-0.6"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0, 1.85, 4.2], "look": "harel", "fov": 52}, {"t": "end", "pos": [0, 1.85, 2.6], "look": "harel", "fov": 48}]},
   "fx": [SMILE("L0.end-0.6"), {"type": "flash", "at": "L0.end-0.6", "dur": 0.25}, {"type": "text", "style": "label", "text": "אלף צחצוחים!", "at": "W0.5", "dur": 1.8, "x": 0.5, "y": 0.2, "rot": -4}],
   "sfx": [{"name": "sparkle", "at": "L0.end-0.6", "gain": -2}]},
  {"name": "כולם מסתנוורים", "set": "street", "time": "day",
   "lines": [{"who": "maya", "text": "הראל, תסגור את הפה!"}, {"who": "harel", "vo": False, "text": "אני לא יכול להפסיק לחייך!", "gap": 0.2}], "lead": 0.3, "tail": 0.6,
   "actors": [{"id": "harel", "at": [0, 0.6], "anim": [["idle", 0], ["shrug", "L1"]], "expr": "laugh"},
              {"id": "maya", "at": [-1.4, -0.4], "face": 40, "anim": "coverEyes", "expr": "shock"}, {"id": "grandpa", "at": [1.6, -0.6], "face": -35, "anim": "coverEyes", "expr": "shock"},
              {"id": "e1", "cast": "extra1", "at": [-3.0, -1.6], "face": 30, "anim": "coverEyes"}, {"id": "e2", "cast": "extra4", "at": [3.0, -1.8], "face": -30, "anim": "coverEyes"}],
   "camera": {"keys": [{"t": 0, "pos": [0, 2.1, 6.2], "look": [0, 1.4, -0.4], "fov": 52}, {"t": "end", "pos": [0, 2.0, 5.2], "look": [0, 1.4, -0.2], "fov": 52}]},
   "fx": [SMILE(0, size=1.4)]},
  {"name": "בלילה – תכבה את האור", "set": "bedroom", "time": "night",
   "lines": [{"who": "mom", "text": "הראל, תכבה את האור!"}, {"who": "harel", "vo": False, "text": "זה לא אור… זה אני!", "gap": 0.3}], "lead": 0.4, "tail": 0.7,
   "props": [{"type": "bed", "at": [0.3, -4.1], "color": "#4c7bd9"}, {"type": "door", "at": [-1.9, -5.85]}],
   "actors": [{"id": "harel", "at": [0.3, -4.8], "y": 0.16, "anim": "bedSit", "expr": [["laugh", 0], ["sad", "L1"]]}, {"id": "mom", "at": [-1.9, -4.9], "face": 60, "anim": [["coverEyes", 0], ["point", "L0"]], "expr": "angry"}],
   "camera": {"keys": [{"t": 0, "pos": [0.0, 2.3, 0.6], "look": [-0.4, 1.25, -4.7], "fov": 52}, {"t": "end", "pos": [0.2, 2.2, -0.6], "look": [0.1, 1.3, -4.7], "fov": 48}]},
   "fx": [SMILE(0, size=2.0, power=4)]},
  {"name": "הפסקת חשמל", "set": "street", "time": "night",
   "lines": [{"text": "ואז, הייתה הפסקת חשמל בכל העיר."}, {"who": "itay", "text": "הראל… אני מפחד מהחושך.", "gap": 0.4}], "lead": 0.3, "tail": 0.4,
   "actors": [{"id": "itay", "at": [-0.5, 0.6], "face": 30, "anim": [["lookAround", 0], ["sad", "L1"]], "expr": "scared"}, {"id": "harel", "at": [0.6, 0.5], "face": -40, "anim": "idle", "expr": [["worried", 0], ["sad", "L1.end-0.2"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0, 3.4, 7.6], "look": [0, 1.4, -1], "fov": 56}, {"t": "end", "pos": [0, 1.7, 3.8], "look": [0, 1.2, 0.4], "fov": 50}]},
   "fx": [{"type": "flash", "at": 0.05, "dur": 0.12}], "sfx": [{"name": "click", "at": 0.05, "gain": 0}, {"name": "drone", "at": 0.2, "gain": -10}]},
  {"name": "החיוך מאיר את העיר", "set": "street", "time": "night",
   "lines": [{"who": "itay", "text": "וואו… תחייך עוד!", "at": 1.4}, {"text": "בעיר שלי, יש לי את החיוך הכי שווה בעיר.", "gap": 0.5}], "tail": 1.6,
   "actors": [{"id": "itay", "at": [-0.5, 0.6], "face": 40, "anim": [["sad", 0], ["celebrate", 1.0]], "expr": [["scared", 0], ["laugh", 0.9]]}, {"id": "harel", "at": [0.6, 0.5], "face": -20, "anim": [["idle", 0], ["celebrate", "L1"]], "expr": [["smile", 0], ["laugh", 0.6]]},
              {"id": "mom", "at": [-2.4, -1.0], "face": 30, "anim": [["idle", 0], ["celebrate", "L1"]], "expr": "happy"}, {"id": "grandpa", "at": [2.6, -1.2], "face": -30, "anim": [["idle", 0], ["wave", "L1"]], "expr": "happy"},
              {"id": "maya", "at": [1.0, -2.4], "face": -10, "anim": [["idle", 0], ["celebrate", "L1"]], "expr": "happy"}],
   "camera": {"keys": [{"t": 0, "pos": [0, 1.6, 3.4], "look": [0, 1.25, 0.4], "fov": 50}, {"t": "end", "pos": [0, 3.2, 8.4], "look": [0, 1.4, -0.5], "fov": 56}]},
   "fx": [SMILE(0.6, size=3.2, power=9)], "sfx": [{"name": "sparkle", "at": 0.6, "gain": -2}, {"name": "ding", "at": "L1.end", "gain": -8}]},
  card("כמה פעמים ביום אתם מצחצחים?")],
 "thumbnail": thumb({"set": "street", "time": "sunset", "actors": [{"id": "harel", "at": [0, 0.4], "anim": "celebrate", "expr": "laugh", "phase": 0.4}, {"id": "maya", "at": [-1.6, -0.8], "face": 30, "anim": "coverEyes", "expr": "shock"}],
                     "camera": {"keys": [{"t": 0, "pos": [0, 1.9, 4.6], "look": [0, 1.5, 0], "fov": 50}]},
                     "fx": [{"type": "power", "kind": "smile", "on": "harel", "at": 0, "dur": 9, "size": 2.4, "power": 4}]}, "בעיר שלי יש חוק:", "צחצוח = שקל!"),
}

# =====================================================================
# 19 – אני כבר בדרך
# =====================================================================
POOF = lambda on, at, size=1: {"type": "poof", "on": on, "at": at, "size": size}
PS = lambda at, g=-4: {"name": "pop", "at": at, "gain": g}
EPS["19-baderech"] = {
 "title": "בעיר שלי יש חוק: מי שאומר 'אני כבר בדרך' – מגיע לשם באותה שנייה",
 "youtube": yt("בעיר שלי: מי שאומר 'אני כבר בדרך' – מגיע מיד! 💨 #shorts", "בעיר שלי יש חוק: מי שאומר 'אני כבר בדרך' – מגיע לשם באותה שנייה! 💨\nהראל משתמש בזה כל הזמן… עד שאמא גילתה את החוק 😱\n\nלאן הייתם רוצים להגיע בשנייה? 👇", ["טלפורט", "אני כבר בדרך", "אמא", "מצחיק"]),
 "shots": [
  {"name": "פתיחה – ארוחת ערב!", "set": "bedroom", "time": "day",
   "lines": [{"who": "mom", "text": "הראל, ארוחת ערב!"}, {"who": "harel", "vo": False, "text": "אני כבר בדרך!", "gap": 0.15}], "lead": 0.2, "tail": 0.8,
   "props": [{"type": "door", "at": [-0.9, -5.85]}, {"type": "computer", "at": [2.0, -4.3], "rot": -55, "screen": [["game", 0]]}, {"type": "stool", "at": [1.22, -3.75], "rot": 125, "color": "#3a6fd8"}],
   "actors": [{"id": "mom", "at": [-0.9, -4.95], "face": "harel", "anim": [["point", 0], ["surprised", "L1.end+0.2"]], "expr": [["angry", 0], ["shock", "L1.end+0.2"]]},
              {"id": "harel", "at": [1.22, -3.75], "y": 0.1, "face": 125, "anim": "sitPlay", "expr": [["neutral", 0], ["smug", "L1"]], "show": [0, "L1.end+0.1"]}],
   "camera": {"keys": [{"t": 0, "pos": [0.4, 2.3, 2.9], "look": [0.4, 1.45, -4.3], "fov": 52}, {"t": "end", "pos": [0.45, 2.25, 2.0], "look": [0.45, 1.45, -4.3], "fov": 52}]},
   "fx": [POOF("harel", "L1.end+0.05")], "sfx": [PS("L1.end+0.05", -2), {"name": "whoosh", "at": "L1.end", "gain": -6}]},
  kitchen_shot("החוק – במטבח", [{"text": "בעיר שלי יש חוק: מי שאומר אני כבר בדרך – מגיע לשם. באותה שנייה.", "at": 1.0}],
               {"at": [0.0, -2.25], "face": 0, "anim": "sitPlay", "expr": "smug", "show": [0.3, 99]}, [POOF("harel", 0.25)], None, "dinner", 0.4,
               mom={"at": [-1.0, -2.25], "anim": "sit", "face": 30, "expr": [["neutral", 0], ["surprised", 0.4]]}, dad={"at": [1.0, -2.25], "face": -30, "expr": [["neutral", 0], ["surprised", 0.4]]}) | {"sfx": [PS(0.25, -2)]},
  {"name": "רוב האנשים – אבא מאחר", "set": "street", "time": "day",
   "lines": [{"text": "רוב האנשים משתמשים בזה כשהם מאחרים לעבודה."}, {"who": "dad", "text": "אני כבר בדרך!", "gap": 0.2}], "lead": 0.3, "tail": 0.8,
   "actors": [{"id": "dad", "at": [0.3, 0], "face": -20, "anim": [["walk", 0], ["wave", "L1"]], "move": [[1.6, 0.2, 0], [0.3, 0, "L1"]], "expr": [["worried", 0], ["smug", "L1"]], "show": [0, "L1.end+0.1"]},
              {"id": "e5", "cast": "extra5", "at": [-2.6, -2.4], "face": 20, "anim": [["idle", 0], ["surprised", "L1.end+0.2"]]}],
   "camera": {"keys": [{"t": 0, "pos": [1.6, 1.9, 5.4], "look": [0.6, 1.3, 0], "fov": 50}, {"t": "end", "pos": [0.8, 2.0, 4.6], "look": [0.3, 1.4, 0], "fov": 50}]},
   "fx": [POOF("dad", "L1.end+0.05")], "sfx": [PS("L1.end+0.05")]},
  but("אבל אני הראל. ואני משתמש בזה… כל הזמן."),
  class_shot("מונטאז' – מאחר לשיעור", [{"who": "teacher", "text": "הראל שוב מאחר?"}, {"who": "harel", "vo": False, "text": "אני כבר בדרך!", "gap": 0.2}],
             {"at": [1.6, 0.3], "face": 180, "anim": "sit", "expr": "smug", "show": [["L1.end+0.1", 99]]}, "שיעור חשבון", [POOF("harel", "L1.end+0.05")], None,
             teacher={"face": 160, "anim": [["armsCross", 0], ["surprised", "L1.end+0.2"]], "expr": [["angry", 0], ["shock", "L1.end+0.2"]]}, tail=0.9) | {"sfx": [PS("L1.end+0.05")]},
  {"name": "מונטאז' – איתי בסלון", "set": "livingroom",
   "lines": [{"who": "itay", "text": "הראל, בוא לשחק!"}, {"who": "harel", "vo": False, "text": "אני כבר בדרך!", "gap": 0.2}], "lead": 0.2, "tail": 0.9,
   "props": [{"type": "tv", "at": [0, -5.45], "screen": [["show", 0]]}, {"type": "couch", "at": [0, -1.6], "rot": 180}],
   "actors": [{"id": "itay", "at": [-0.5, -1.55], "y": 0.05, "face": 180, "hold": "remote", "anim": [["sitWatch", 0], ["sitPlay", "L1.end+0.3"]], "expr": [["happy", 0], ["laugh", "L1.end+0.3"]]},
              {"id": "harel", "at": [0.5, -1.55], "y": 0.05, "face": 180, "anim": "sitPlay", "expr": "happy", "show": [["L1.end+0.1", 99]]}],
   "camera": {"keys": [{"t": 0, "pos": [0.4, 1.85, -4.3], "look": [0, 1.35, -1.5], "fov": 54}, {"t": "end", "pos": [0.3, 1.85, -3.9], "look": [0, 1.35, -1.5], "fov": 54}]},
   "fx": [POOF("harel", "L1.end+0.05")], "sfx": [PS("L1.end+0.05")]},
  dentist_shot("הטעות – רופא השיניים", [{"text": "אבל פעם אחת… אמרתי את זה בטלפון לרופא השיניים."}, {"who": "dentist", "text": "הבא בתור!", "gap": 0.5}, {"who": "harel", "vo": False, "text": "אופס.", "gap": 0.2}],
               {"anim": [["sit", 0], ["surprised", "L1"]], "expr": [["happy", 0], ["shock", "L1"]], "show": [["L0.end+0.25", 99]]},
               dentist={"anim": [["idle", 0], ["holdUp", "L0.end+0.6"]], "expr": [["neutral", 0], ["happy", "L0.end+0.5"]]}, extra_fx=[POOF("harel", "L0.end+0.2")], tail=0.8) | {"sfx": [PS("L0.end+0.2"), {"name": "fail", "at": "L2.end", "gain": -6}]},
  mom_found(),
  {"name": "בלילה – אמא כבר בדרך", "set": "bedroom", "time": "night",
   "lines": [{"who": "mom", "text": "הראל, אתה ישן?"}, {"who": "harel", "vo": False, "text": "כן, אמא!", "gap": 0.2}, {"who": "mom", "text": "אני כבר בדרך.", "gap": 0.4},
             {"who": "harel", "vo": False, "text": "אמא?!", "gap": 0.5}, {"text": "בעיר שלי, אמא תמיד כבר בדרך.", "gap": 0.4}], "lead": 0.5, "tail": 0.8,
   "props": [{"type": "bed", "at": [0.3, -4.1], "color": "#4c7bd9"}, {"type": "computer", "at": [3.0, -4.6], "rot": -55, "screen": [["off", 0]]}],
   "actors": [{"id": "harel", "at": [0.3, -4.8], "y": 0.16, "hold": "remote", "anim": [["sitPlay", 0], ["surprised", "L3"]], "expr": [["happy", 0], ["smug", "L1"], ["shock", "L2.end+0.2"]]},
              {"id": "mom", "at": [-1.2, -3.4], "face": 50, "anim": "armsCross", "expr": "smug", "show": [["L2.end+0.15", 99]]}],
   "camera": {"keys": [{"t": 0, "pos": [0.3, 2.3, 0.6], "look": [0.3, 1.25, -4.7], "fov": 50}, {"t": "L2.end", "pos": [0.3, 2.2, -0.2], "look": [0.3, 1.3, -4.7], "fov": 48},
                       {"t": "L2.end+0.1", "pos": [0.9, 2.2, 0.8], "look": [-0.3, 1.4, -4.0], "fov": 54}, {"t": "end", "pos": [0.9, 2.2, 0.2], "look": [-0.3, 1.4, -4.0], "fov": 52}]},
   "fx": [POOF("mom", "L2.end+0.1", 1.2)], "sfx": [PS("L2.end+0.1", -2), {"name": "stinger", "at": "L3", "gain": -2}]},
  card("לאן הייתם רוצים להגיע בשנייה?")],
 "thumbnail": thumb({"set": "kitchen", "setOpts": {"meal": "dinner"},
                     "actors": [{"id": "harel", "at": [0, -0.4], "face": 0, "anim": "celebrate", "expr": "laugh", "phase": 0.4}, {"id": "mom", "at": [-1.5, -1.8], "face": 30, "anim": "surprised", "expr": "shock"}],
                     "camera": {"keys": [{"t": 0, "pos": [0, 2.0, 4.0], "look": [0, 1.5, -0.6], "fov": 52}]},
                     "fx": [{"type": "poof", "on": "harel", "at": 0.9, "size": 1.8}]}, "בעיר שלי יש חוק:", "'אני כבר בדרך' = פוף!"),
}

# =====================================================================
# 20 – אני לא עייף
# =====================================================================
ZZZ = lambda at, x=0.62, y=0.36, dur="end": {"type": "text", "style": "label", "text": "Zzz…", "at": at, "dur": dur, "x": x, "y": y, "rot": -8}
SN = lambda at, g=-4: {"name": "snore", "at": at, "gain": g}
EPS["20-lo-ayef"] = {
 "title": "בעיר שלי יש חוק: מי שאומר 'אני לא עייף' – נרדם באותה שנייה",
 "youtube": yt("בעיר שלי: מי שאומר 'אני לא עייף' – נרדם מיד! 😴 #shorts", "בעיר שלי יש חוק: מי שאומר 'אני לא עייף' – נרדם באותה שנייה! 😴\nהראל גילה איך לגרום לכולם להגיד את זה… עד שאמא גילתה את החוק 😅\n\nמי אצלכם תמיד 'לא עייף'? 👇", ["לישון", "אני לא עייף", "אמא", "מצחיק"]),
 "shots": [
  {"name": "פתיחה – לישון!", "set": "bedroom", "time": "night",
   "lines": [{"who": "mom", "text": "הראל, לישון!"}, {"who": "harel", "vo": False, "text": "אבל אני לא עייף!", "gap": 0.15}, {"text": "בעיר שלי יש חוק: מי שאומר אני לא עייף – נרדם. באותה שנייה.", "gap": 1.0}], "lead": 0.2, "tail": 0.5,
   "props": [{"type": "bed", "at": [0.3, -4.1], "color": "#4c7bd9"}, {"type": "door", "at": [-1.9, -5.85]}],
   "actors": [{"id": "harel", "at": [0.3, -4.8], "y": 0.16, "anim": [["bedSit", 0], ["sleepSit", "L1.end+0.05"]], "expr": [["angry", 0], ["sleep", "L1.end+0.05"]]},
              {"id": "mom", "at": [-1.9, -4.9], "face": 60, "anim": [["point", 0], ["idle", "L1.end+0.3"]], "expr": [["angry", 0], ["smile", "L1.end+0.4"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0.0, 2.3, 0.6], "look": [-0.4, 1.25, -4.7], "fov": 52}, {"t": "end", "pos": [0.2, 2.1, -1.0], "look": [0.2, 1.2, -4.7], "fov": 48}]},
   "fx": [ZZZ("L1.end+0.4")], "sfx": [SN("L1.end+0.4"), SN("L2+1.6", -6)]},
  {"name": "רוב ההורים – איתי", "set": "livingroom",
   "lines": [{"text": "רוב ההורים משתמשים בזה כדי להשכיב ילדים לישון."}, {"who": "dad", "text": "איתי, אתה עייף?", "gap": 0.3}, {"who": "itay", "text": "אני לא עייף!", "gap": 0.15}], "lead": 0.2, "tail": 1.5,
   "props": [{"type": "tv", "at": [0, -5.45], "screen": [["show", 0]]}, {"type": "couch", "at": [0, -1.6], "rot": 180}],
   "actors": [{"id": "itay", "at": [-0.4, -1.55], "y": 0.05, "face": 180, "anim": [["sitWatch", 0], ["sleepSit", "L2.end+0.05"]], "expr": [["happy", 0], ["determined", "L2"], ["sleep", "L2.end+0.05"]]},
              {"id": "dad", "at": [1.4, -2.6], "face": -110, "anim": [["idle", 0], ["celebrate", "L2.end+0.6"]], "expr": [["neutral", 0], ["smug", "L2.end+0.4"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0.6, 1.9, -4.6], "look": [0.2, 1.3, -1.8], "fov": 56}, {"t": "end", "pos": [0.5, 1.85, -4.1], "look": [0.2, 1.3, -1.8], "fov": 54}]},
   "fx": [ZZZ("L2.end+0.4", 0.4)], "sfx": [SN("L2.end+0.4")]},
  but("אבל אני הראל. וגיליתי שאפשר לגרום לאחרים להגיד את זה."),
  class_shot("מונטאז' – מבחן פתע", [{"who": "teacher", "text": "מבחן פתע!"}, {"who": "harel", "vo": False, "text": "המורה, את נראית עייפה…", "gap": 0.2}, {"who": "teacher", "text": "אני? אני לא עייפה!", "gap": 0.2}],
             {"at": [1.6, 0.3], "face": 200, "anim": [["idle", 0], ["celebrate", "L2.end+0.6"]], "expr": [["worried", 0], ["smug", "L1"], ["laugh", "L2.end+0.6"]]}, "מבחן פתע!",
             [ZZZ("L2.end+0.3", 0.35, 0.3)], None, teacher={"anim": [["point", 0], ["idle", "L1"], ["sad", "L2.end+0.05"]], "expr": [["angry", 0], ["neutral", "L1"], ["sleep", "L2.end+0.05"]]}, tail=1.3) | {"sfx": [SN("L2.end+0.3")]},
  dentist_shot("מונטאז' – רופא השיניים", [{"who": "dentist", "text": "תפתח את הפה…"}, {"who": "harel", "vo": False, "text": "דוקטור, אתה בטח עייף.", "gap": 0.2}, {"who": "dentist", "text": "אני לא עייף!", "gap": 0.2}],
               {"anim": "sit", "expr": [["scared", 0], ["smug", "L1"], ["laugh", "L2.end+0.5"]]},
               dentist={"anim": [["holdUp", 0], ["sad", "L2.end+0.05"]], "expr": [["smile", 0], ["sleep", "L2.end+0.05"]]}, extra_fx=[ZZZ("L2.end+0.3", 0.7, 0.3)], tail=1.3) | {"sfx": [SN("L2.end+0.3")]},
  {"name": "מונטאז' – איתי כמעט מנצח", "set": "bedroom", "time": "day",
   "lines": [{"who": "itay", "text": "עוד שנייה אני מנצח!"}, {"who": "harel", "vo": False, "text": "איתי, אתה נראה עייף.", "gap": 0.1}, {"who": "itay", "text": "אני לא עייף!", "gap": 0.15}, {"who": "harel", "vo": False, "text": "ניצחתי!", "gap": 1.2}], "lead": 0.1, "tail": 0.6,
   "props": [{"type": "computer", "at": [2.0, -4.3], "rot": -55, "screen": [["game", 0], ["win", "L3-0.2"]]}, {"type": "chair", "at": [1.22, -3.75], "rot": 125, "color": "#3a6fd8"}, {"type": "chair", "at": [0.65, -4.5], "rot": 125, "color": "#e07a3a"}],
   "actors": [{"id": "harel", "at": [1.22, -3.75], "y": 0.1, "face": 125, "anim": [["sitPlay", 0], ["sitDance", "L3"]], "expr": [["worried", 0], ["smug", "L1"], ["laugh", "L3"]]},
              {"id": "itay", "at": [0.65, -4.5], "y": 0.1, "face": 125, "anim": [["sitPlay", 0], ["sleepSit", "L2.end+0.05"]], "expr": [["determined", 0], ["sleep", "L2.end+0.05"]]}],
   "camera": {"keys": [{"t": 0, "pos": [4.1, 3.35, -5.6], "look": [0.95, 1.3, -4.05], "fov": 60}, {"t": "end", "pos": [3.9, 3.25, -5.5], "look": [0.95, 1.35, -4.05], "fov": 58}]},
   "fx": [ZZZ("L2.end+0.3", 0.42, 0.34)], "sfx": [SN("L2.end+0.3"), {"name": "cash", "at": "L3-0.2", "gain": -6}]},
  mom_found(),
  {"name": "בלילה – אמא שואלת", "set": "bedroom", "time": "night",
   "lines": [{"who": "mom", "text": "הראל, אתה רוצה להישאר ער עוד קצת?"}, {"who": "harel", "vo": False, "text": "כן! אני לא עייף!", "gap": 0.2}, {"text": "בעיר שלי, אמא תמיד יודעת מה לשאול.", "gap": 1.0}], "lead": 0.4, "tail": 1.0,
   "props": [{"type": "bed", "at": [0.3, -4.1], "color": "#4c7bd9"}, {"type": "door", "at": [-1.9, -5.85]}],
   "actors": [{"id": "harel", "at": [0.3, -4.8], "y": 0.16, "hold": "remote", "anim": [["sitPlay", 0], ["bedSit", "L0.end"], ["sleepSit", "L1.end+0.05"]], "expr": [["happy", 0], ["laugh", "L1"], ["sleep", "L1.end+0.05"]]},
              {"id": "mom", "at": [-1.6, -4.4], "face": 60, "anim": [["idle", 0], ["wave", "L1.end+0.6"]], "expr": "smug"}],
   "camera": {"keys": [{"t": 0, "pos": [0.0, 2.3, 0.6], "look": [-0.4, 1.25, -4.7], "fov": 52}, {"t": "end", "pos": [0.0, 2.2, -0.6], "look": [-0.3, 1.3, -4.6], "fov": 50}]},
   "fx": [ZZZ("L1.end+0.4", 0.6, 0.34)], "sfx": [SN("L1.end+0.4"), SN("L2+1.4", -6)]},
  card("מי אצלכם תמיד 'לא עייף'?")],
 "thumbnail": thumb({"set": "classroom", "setOpts": {"board": "מבחן פתע!"},
                     "actors": [{"id": "teacher", "at": [-0.9, -3.4], "face": 20, "anim": "sad", "expr": "sleep"}, {"id": "harel", "at": [0.8, -1.6], "face": -20, "anim": "celebrate", "expr": "laugh", "phase": 0.4}],
                     "camera": {"keys": [{"t": 0, "pos": [0, 2.0, 1.8], "look": [0, 1.5, -2.6], "fov": 54}]},
                     "fx": [ZZZ(0, 0.3, 0.42, 9)]}, "בעיר שלי יש חוק:", "'אני לא עייף' = נרדמים!"),
}

# =====================================================================
# 21 – לא אני!
# =====================================================================
LIV = [{"type": "tv", "at": [0, -5.45], "screen": [["off", 0]]}, {"type": "couch", "at": [0, -1.6], "rot": 180}, {"type": "table", "at": [1.6, -3.4], "w": 0.9, "d": 0.6, "h": 0.8}]
EPS["21-lo-ani"] = {
 "title": "בעיר שלי יש חוק: מי שאומר 'לא אני!' – נעלם לחמש דקות",
 "youtube": yt("בעיר שלי: מי שאומר 'לא אני!' – נעלם 🫥 #shorts", "בעיר שלי יש חוק: מי שאומר 'לא אני!' – נעלם לחמש דקות! 🫥\nהראל משתמש בזה כל הזמן… אבל כל פעם שהוא נעלם, מישהו אחר נשאר 💙\n\nמה הייתם עושים אם הייתם נעלמים לחמש דקות? 👇", ["לא אני", "נעלם", "אחים", "אמת"]),
 "shots": [
  {"name": "פתיחה – האגרטל", "set": "livingroom",
   "lines": [{"who": "mom", "text": "מי שבר את האגרטל?!", "at": 1.6}, {"who": "harel", "vo": False, "text": "לא אני!", "gap": 0.2}, {"text": "בעיר שלי יש חוק: מי שאומר לא אני – נעלם. בדיוק לחמש דקות.", "gap": 0.6}], "tail": 0.5,
   "props": LIV + [{"type": "vase", "at": [1.6, -3.4], "y": 0.8, "breakAt": 0.7, "fall": 0.8}],
   "actors": [{"id": "harel", "at": [0.4, -2.4], "face": 120, "hold": "ball", "anim": [["throw", 0], ["surprised", 0.7], ["shrug", "L1"]], "expr": [["happy", 0], ["shock", 0.75], ["smug", "L1"]], "show": [0, "L1.end+0.1"]},
              {"id": "mom", "at": [-1.6, -4.2], "face": 60, "anim": [["idle", 0], ["point", "L0"]], "expr": [["shock", 0.8], ["angry", "L0"], ["shock", "L1.end+0.2"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0.4, 2.2, 1.4], "look": [0.6, 1.2, -3.4], "fov": 54}, {"t": "end", "pos": [0.3, 2.2, 0.8], "look": [0.4, 1.3, -3.4], "fov": 52}]},
   "fx": [POOF("harel", "L1.end+0.05"), {"type": "timer", "from": 300, "to": 294, "at": "L1.end+0.2", "dur": "end"}],
   "sfx": [{"name": "whoosh", "at": 0.3, "gain": -6}, {"name": "impact", "at": 1.05, "gain": -2}, PS("L1.end+0.05", -2)]},
  {"name": "רוב האנשים – סבא מתעטש", "set": "street", "time": "day",
   "lines": [{"text": "רוב האנשים משתמשים בזה כשמשהו מביך.", "at": 0.2}, {"who": "grandpa", "text": "לא אני!", "gap": 1.3}], "tail": 0.8,
   "actors": [{"id": "grandpa", "at": [0.2, 0], "face": -10, "anim": [["idle", 0], ["surprised", "L0.end+0.2"], ["shrug", "L1"]], "expr": [["neutral", 0], ["shock", "L0.end+0.2"], ["smug", "L1"]], "show": [0, "L1.end+0.1"]},
              {"id": "e1", "cast": "extra1", "at": [-2.2, -1.2], "face": 30, "anim": [["idle", 0], ["surprised", "L0.end+0.4"]]}, {"id": "e2", "cast": "extra4", "at": [2.2, -1.4], "face": -30, "anim": [["idle", 0], ["surprised", "L0.end+0.4"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0, 2.0, 5.6], "look": [0, 1.4, -0.4], "fov": 52}, {"t": "end", "pos": [0, 2.0, 4.6], "look": [0, 1.45, -0.4], "fov": 50}]},
   "fx": [{"type": "text", "style": "comic", "text": "אפצ'י!", "at": "L0.end+0.2", "dur": 1.0, "x": 0.5, "y": 0.3, "rot": -6}, POOF("grandpa", "L1.end+0.05"), {"type": "shake", "at": "L0.end+0.2", "dur": 0.3, "amp": 0.06}],
   "sfx": [{"name": "impact", "at": "L0.end+0.2", "gain": -6}, PS("L1.end+0.05")]},
  but("אבל אני הראל. ואני משתמש בזה… כל הזמן."),
  kitchen_shot("מונטאז' – העוגיות", [{"who": "mom", "text": "מי גמר את כל העוגיות?!"}, {"who": "harel", "vo": False, "text": "לא אני!", "gap": 0.2}],
               {"at": [0.75, -0.1], "face": -60, "anim": [["idle", 0], ["shrug", "L1"]], "expr": [["scared", 0], ["smug", "L1"]], "show": [0, "L1.end+0.1"]}, [POOF("harel", "L1.end+0.05")], None, "none", 0.9,
               mom={"at": [-0.75, -0.3], "face": 60, "anim": "point", "expr": "angry"}, dad={"at": [3.6, -3.6]}) | {"sfx": [PS("L1.end+0.05")], "props": [{"type": "cookieshelf", "at": [-2.6, -3.0], "rot": 30}]},
  class_shot("מונטאז' – ציור על הלוח", [{"who": "teacher", "text": "מי צייר על הלוח?!"}, {"who": "harel", "vo": False, "text": "לא אני!", "gap": 0.2}],
             {"at": [1.6, 0.3], "face": 200, "anim": [["idle", 0], ["shrug", "L1"]], "expr": [["scared", 0], ["smug", "L1"]], "show": [0, "L1.end+0.1"]}, "המורה 🙂",
             [POOF("harel", "L1.end+0.05")], None, teacher={"face": 160, "anim": [["point", 0], ["surprised", "L1.end+0.2"]], "expr": [["angry", 0], ["shock", "L1.end+0.2"]]}, tail=0.9) | {"sfx": [PS("L1.end+0.05")]},
  {"name": "מישהו אחר נשאר", "set": "livingroom",
   "lines": [{"text": "אבל כל פעם שנעלמתי… מישהו אחר נשאר."}, {"who": "mom", "text": "איתי! אתה בעונש!", "gap": 0.3}, {"who": "itay", "text": "אבל זה לא אני…", "gap": 0.3}], "lead": 0.3, "tail": 1.0,
   "props": LIV + [{"type": "vase", "at": [1.6, -3.4], "y": 0.8, "breakAt": -1, "fall": 0.8}],
   "actors": [{"id": "itay", "at": [0.6, -2.6], "face": 140, "anim": [["idle", 0], ["sad", "L2"]], "expr": [["neutral", 0], ["shock", "L1"], ["sad", "L2"]]},
              {"id": "mom", "at": [-1.0, -3.8], "face": 40, "anim": [["idle", 0], ["point", "L1"]], "expr": [["neutral", 0], ["angry", "L1"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0.2, 2.1, 1.6], "look": [0.2, 1.1, -3.2], "fov": 52}, {"t": "L2", "pos": [1.6, 1.4, -0.6], "look": [0.6, 1.0, -2.6], "fov": 48}, {"t": "end", "pos": [1.5, 1.35, -1.0], "look": [0.6, 1.0, -2.6], "fov": 46}]},
   "sfx": [{"name": "fail", "at": "L2.end", "gain": -10}]},
  {"name": "זה אני", "set": "livingroom",
   "lines": [{"who": "harel", "vo": False, "text": "אמא… זה אני. אני שברתי.", "at": 1.2}, {"who": "mom", "text": "תודה שאמרת את האמת.", "gap": 0.4}], "tail": 0.5,
   "props": LIV + [{"type": "vase", "at": [1.6, -3.4], "y": 0.8, "breakAt": -1, "fall": 0.8}],
   "actors": [{"id": "harel", "at": [-0.2, -1.6], "face": 160, "anim": [["sad", 0], ["idle", 1.0]], "expr": [["sad", 0], ["determined", 1.0], ["smile", "L1.end"]], "show": [0.3, 99]},
              {"id": "itay", "at": [0.6, -2.6], "face": [[140, 0], [-90, "L0"]], "anim": [["sad", 0], ["idle", "L0"], ["hug", "L1.end"]], "expr": [["sad", 0], ["surprised", "L0"], ["happy", "L1.end"]]},
              {"id": "mom", "at": [-1.0, -3.8], "face": [[40, 0], [20, "L0"]], "anim": [["point", 0], ["idle", "L0"], ["offerHand", "L1"]], "expr": [["angry", 0], ["surprised", "L0"], ["smile", "L1"]]}],
   "camera": {"keys": [{"t": 0, "pos": [0.0, 1.9, 2.0], "look": [0.0, 1.2, -2.4], "fov": 52}, {"t": "end", "pos": [0.1, 1.8, 1.0], "look": [0.0, 1.2, -2.4], "fov": 50}]},
   "fx": [POOF("harel", 0.25)], "sfx": [PS(0.25, -2)]},
  {"name": "סיום – רק זה אני מחזיר", "set": "street", "time": "sunset",
   "lines": [{"text": "בעיר שלי, לא אני מעלים אותך. אבל רק זה אני… מחזיר אותך באמת.", "at": 0.4}], "tail": 1.6,
   "actors": [{"id": "harel", "at": [0.35, 0], "face": -60, "anim": "hug", "expr": "happy"}, {"id": "itay", "at": [-0.35, 0.1], "face": 60, "anim": "hug", "expr": "happy"}],
   "camera": {"keys": [{"t": 0, "pos": [0, 1.5, 3.2], "look": [0, 1.15, 0], "fov": 48}, {"t": "end", "pos": [0, 2.3, 5.6], "look": [0, 1.3, 0], "fov": 52}]},
   "sfx": [{"name": "ding", "at": "L0.end", "gain": -8}]},
  card("מה הייתם עושים אם הייתם נעלמים?")],
 "thumbnail": thumb({"set": "livingroom", "props": LIV + [{"type": "vase", "at": [1.6, -3.4], "y": 0.8, "breakAt": -1, "fall": 0.8}],
                     "actors": [{"id": "harel", "at": [0.3, -2.2], "face": 10, "anim": "shrug", "expr": "smug", "phase": 0.4}, {"id": "mom", "at": [-1.4, -3.6], "face": 40, "anim": "point", "expr": "angry"}],
                     "camera": {"keys": [{"t": 0, "pos": [0, 2.0, 1.2], "look": [0, 1.4, -2.8], "fov": 54}]},
                     "fx": [{"type": "poof", "on": "harel", "at": 1.0, "size": 1.3}]}, "בעיר שלי יש חוק:", "'לא אני' = נעלמים!"),
}

# ---- תיקוני מיקום ----
L21 = EPS["21-lo-ani"]["shots"]
LIV2 = [{"type": "tv", "at": [0, -5.45], "screen": [["off", 0]]}, {"type": "table", "at": [2.0, -3.4], "w": 0.9, "d": 0.6, "h": 0.8}]
for sh in L21 + [EPS["21-lo-ani"]["thumbnail"]["shot"]]:
    if sh.get("set") == "livingroom":
        sh["props"] = LIV2 + [dict(p, at=[2.0, -3.4]) for p in sh["props"] if p["type"] == "vase"]
A = {a["id"]: a for a in L21[0]["actors"]}
A["harel"].update(at=[0.2, -2.6], face=100); A["mom"].update(at=[-1.4, -0.6], face=150)
L21[0]["camera"] = {"keys": [{"t": 0, "pos": [0.2, 2.2, 3.8], "look": [0.4, 1.2, -2.4], "fov": 60}, {"t": "end", "pos": [0.2, 2.1, 3.0], "look": [0.3, 1.2, -2.4], "fov": 58}]}
A = {a["id"]: a for a in L21[5]["actors"]}
A["itay"].update(at=[0.9, -2.8], face=-40); A["mom"].update(at=[-1.4, -0.6], face=[[150, 0], [134, "L1"]])
L21[5]["camera"] = {"keys": [{"t": 0, "pos": [0.2, 2.1, 3.6], "look": [0.0, 1.2, -2.2], "fov": 58}, {"t": "L2", "pos": [0.2, 1.3, 0.2], "look": [0.9, 1.0, -2.8], "fov": 46}, {"t": "end", "pos": [0.25, 1.3, -0.2], "look": [0.9, 1.0, -2.8], "fov": 44}]}
A = {a["id"]: a for a in L21[6]["actors"]}
A["harel"].update(at=[-0.1, -3.4], face=-15); A["itay"].update(at=[0.9, -2.8], face=[[-40, 0], [-70, "L0"]]); A["mom"].update(at=[-1.4, -0.6], face=[[134, 0], [165, "L0"]])
L21[6]["camera"] = {"keys": [{"t": 0, "pos": [0.5, 1.8, 2.2], "look": [0.0, 1.25, -2.8], "fov": 50}, {"t": "end", "pos": [0.4, 1.75, 1.2], "look": [0.0, 1.25, -2.8], "fov": 48}]}
th = EPS["21-lo-ani"]["thumbnail"]["shot"]; A = {a["id"]: a for a in th["actors"]}
A["harel"].update(at=[0.2, -2.6], face=10); A["mom"].update(at=[-1.3, -1.0], face=140)
th["camera"] = {"keys": [{"t": 0, "pos": [0.3, 1.9, 1.8], "look": [0.4, 1.35, -2.8], "fov": 54}]}
L19 = EPS["19-baderech"]["shots"]
for sh in L19:
    if sh.get("set") == "livingroom": sh["camera"] = {"keys": [{"t": 0, "pos": [0.4, 2.1, -5.0], "look": [0, 1.3, -1.5], "fov": 58}, {"t": "end", "pos": [0.3, 2.0, -4.6], "look": [0, 1.3, -1.5], "fov": 56}]}

SAY = {"מי צריך חוט? עשרה שקלים!": "מִי צָרִיךְ, חוּט? עֲשָׂרָה שְׁקָלִים!",
       "ועכשיו… איתי הכי עשיר בעיר.": "וְעַכְשָׁיו, אִיתַּי הוּא הֲכִי עָשִׁיר בָּעִיר.",
       "על התודה הזאת לא קיבלתי שקל. היא הייתה שווה הרבה יותר.": "על הַתוֹדָה הזאת לא קיבלתי שקל. היא הייתה שווה הרבה יותר.",
       "הראל, תכבה את האור!": "הַרְאֵל, תְּכַבֶּה אֶת הָאוֹר!",
       "אבל פעם אחת… אמרתי את זה בטלפון לרופא השיניים.": "אבל פעם אחת, אמרתי את זה בטלפון לָרוֹפֵא שיניים.",
       "המורה, את נראית עייפה…": "הַמּוֹרָה, אַתְּ נִרְאֵית עֲיֵפָה…",
       "מי גמר את כל העוגיות?!": "מי גָּמַר את כל העוגיות?!"}
for d in EPS.values():
    for sh in d["shots"]:
        for l in sh.get("lines", []):
            if l["text"] == "וואו… תחייך עוד!": l["text"] = "איזה אור! תחייך עוד!"
            if l["text"] in SAY: l["say"] = SAY[l["text"]]

EPS.pop("16-kfitsa", None)  # פרק 16 עבר ל-gen_ep16_v2.py (גרסה שונה מפרק 1)
for eid, d in EPS.items():
    ep = {"id": eid, "title": d["title"], "narrator": "harel", "fps": 30, "music": True, "youtube": d["youtube"], "shots": d["shots"], "thumbnail": d["thumbnail"]}
    os.makedirs(f"{ROOT}/{eid}", exist_ok=True)
    json.dump(ep, open(f"{ROOT}/{eid}/episode.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("wrote", eid, len(d["shots"]))
