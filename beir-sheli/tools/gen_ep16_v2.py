"""פרק 16 (גרסה 2): על כל קפיצה – מקבלים שקל. שונה מפרק 1: טרמפולינה, מונטאז' אחר, ואיתי מציל עם שק מטבעות."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
ROOT = os.path.join(os.path.dirname(__file__), '..', 'episodes')

def card(sub):
    return {"name": "כרטיס סיום", "card": {"title": "בעיר שלי", "sub": sub, "text": "כתבו לנו בתגובות!"}, "dur": 2.8, "sfx": [{"name": "pop", "at": 0.05, "gain": -2}]}

COINS = lambda on, frm=0.3, to="end", every=0.59, gain=-12: {"type": "coins", "on": on, "from": frm, "to": to, "every": every, "gain": gain}
CNT = lambda a, b: {"type": "counter", "from": a, "to": b, "at": 0.05, "dur": "end"}
TRAMP = {"type": "trampoline", "at": [0, 0]}
H = 0.55  # גובה משטח הטרמפולינה

shots = [
 {"name": "פתיחה – טרמפולינה", "set": "street", "time": "day", "lines": [{"text": "בעיר שלי יש חוק: על כל קפיצה – מקבלים שקל.", "at": 0.5}], "tail": 0.5,
  "props": [TRAMP], "actors": [{"id": "harel", "at": [0, 0], "y": H, "anim": "jump", "expr": "laugh"},
                               {"id": "e1", "cast": "extra1", "at": [-3.0, -1.8], "face": 35, "anim": "idle", "expr": "smile"}, {"id": "e2", "cast": "extra4", "at": [3.0, -2.0], "face": -30, "anim": "wave", "expr": "happy"}],
  "camera": {"keys": [{"t": 0, "pos": [0, 0.6, 5.0], "look": [0, 1.8, 0], "fov": 58}, {"t": "end", "pos": [0, 1.6, 4.4], "look": [0, 1.7, 0], "fov": 54}]},
  "fx": [COINS("harel", 0.4, gain=-10)], "sfx": [{"name": "boing", "at": 0.1, "gain": -6}]},
 {"name": "רוב האנשים – לסל", "set": "street", "time": "day", "lines": [{"text": "רוב האנשים קופצים רק כשצריך. למשל, לסל."}], "lead": 0.2, "tail": 0.8,
  "props": [{"type": "hoop", "at": [0, -3.4]}, {"type": "ball", "at": [0.3, -1.6], "y": 1.6, "move": [[0.3, 3.4, -2.2, 2.1], [0.0, 3.0, -2.68, 2.4], [0.0, 0.2, -2.68, 2.9]]}],
  "actors": [{"id": "maya", "at": [0.3, -1.5], "face": [[180, 0], [-20, 2.6]], "anim": [["holdUp", 0], ["jump", 1.7], ["celebrate", 2.28]], "expr": [["determined", 0], ["happy", 2.3]]}],
  "camera": {"keys": [{"t": 0, "pos": [-2.6, 2.4, 3.6], "look": [0.1, 2.3, -2.2], "fov": 58}, {"t": "end", "pos": [-2.3, 2.3, 3.0], "look": [0.1, 2.1, -1.9], "fov": 58}]},
  "fx": [{"type": "coin", "on": "maya", "at": 2.4}], "sfx": [{"name": "ding", "at": 2.45, "gain": -8}]},
 {"name": "אבל אני הראל", "set": "street", "time": "sunset", "music": False, "lines": [{"text": "אבל אני הראל. ואני… קופץ על כל הזדמנות."}], "lead": 0.35, "tail": 0.35,
  "props": [TRAMP], "actors": [{"id": "harel", "at": [0, 0], "y": H, "anim": [["idle", 0], ["jump", "end-0.6"]], "expr": [["smug", 0], ["determined", "W0.3"]]}],
  "camera": {"keys": [{"t": 0, "pos": [0, 2.4, 4.2], "look": "harel", "fov": 48}, {"t": "W0.3", "pos": [0, 2.4, 3.5], "look": "harel", "fov": 48},
                      {"t": "W0.3+0.15", "pos": [0, 2.45, 2.5], "look": "harel", "fov": 46}, {"t": "end", "pos": [0, 2.45, 2.3], "look": "harel", "fov": 46}]},
  "sfx": [{"name": "scratch", "at": 0, "gain": -2}, {"name": "stinger", "at": "W0.3", "gain": 0}], "fx": [{"type": "shake", "at": "W0.3", "dur": 0.35, "amp": 0.05}]},
 {"name": "מונטאז' – על המיטה", "set": "bedroom", "time": "day", "lines": [{"text": "קפצתי על המיטה…"}], "lead": 0.1, "tail": 0.4,
  "props": [{"type": "bed", "at": [0.3, -4.1], "color": "#4c7bd9"}],
  "actors": [{"id": "harel", "at": [0.3, -4.2], "y": 0.62, "anim": "jump", "expr": "laugh"}],
  "camera": {"keys": [{"t": 0, "pos": [0.3, 2.1, 1.6], "look": [0.3, 1.7, -4.2], "fov": 54}, {"t": "end", "pos": [0.3, 2.1, 1.0], "look": [0.3, 1.75, -4.2], "fov": 54}]},
  "fx": [COINS("harel", 0.1, every=0.3), CNT(0, 120)], "sfx": [{"name": "whoosh", "at": 0, "gain": -8}]},
 {"name": "מונטאז' – על הספה", "set": "livingroom", "lines": [{"text": "על הספה…"}, {"who": "mom", "text": "לא על הספה!", "gap": 0.35}], "lead": 0.1, "tail": 0.4,
  "props": [{"type": "tv", "at": [0, -5.45], "screen": [["show", 0]]}, {"type": "couch", "at": [0, -1.6], "rot": 180}],
  "actors": [{"id": "harel", "at": [0, -1.55], "y": 0.45, "face": 180, "anim": "jump", "expr": "laugh"},
             {"id": "mom", "at": [-1.9, -3.2], "face": 70, "anim": [["idle", 0], ["point", "L1"]], "expr": [["surprised", 0], ["angry", "L1"]]}],
  "camera": {"keys": [{"t": 0, "pos": [4.8, 2.6, -2.4], "look": [-0.6, 1.9, -2.2], "fov": 64}, {"t": "end", "pos": [4.6, 2.6, -2.4], "look": [-0.6, 1.9, -2.2], "fov": 62}]},
  "fx": [COINS("harel", 0.05, every=0.28), CNT(120, 600)], "sfx": [{"name": "whoosh", "at": 0, "gain": -8}]},
 {"name": "מונטאז' – בתור לקיוסק", "set": "street", "time": "day", "lines": [{"text": "ואפילו בתור לקיוסק."}, {"who": "kiosk", "text": "הבא בתור… בבקשה.", "gap": 0.2}], "lead": 0.1, "tail": 0.5,
  "props": [{"type": "kiosk", "at": [0, -3.4]}],
  "actors": [{"id": "kiosk", "at": [-0.4, -1.9], "face": 15, "anim": [["idle", 0], ["facepalm", "L1"]], "expr": "angry"},
             {"id": "grandpa", "at": [0.2, -0.6], "face": 180, "anim": "idle"}, {"id": "harel", "at": [0.3, 0.6], "face": 170, "anim": "jump", "expr": "happy"},
             {"id": "e5", "cast": "extra5", "at": [0.4, 1.8], "face": 180, "anim": [["idle", 0], ["shrug", "L1"]]}],
  "camera": {"keys": [{"t": 0, "pos": [4.8, 2.3, 2.6], "look": [0.2, 1.4, -0.1], "fov": 58}, {"t": "end", "pos": [4.5, 2.3, 2.4], "look": [0.2, 1.4, -0.1], "fov": 56}]},
  "fx": [COINS("harel", 0.05, every=0.25), CNT(600, 1580)], "sfx": [{"name": "whoosh", "at": 0, "gain": -8}]},
 {"name": "איתי רוצה לקפוץ", "set": "street", "time": "day", "lines": [{"who": "itay", "text": "הראל, אפשר לקפוץ איתך?"}, {"who": "harel", "vo": False, "text": "לא! זה העסק שלי.", "gap": 0.2}], "lead": 0.6, "tail": 0.6,
  "props": [TRAMP], "actors": [{"id": "harel", "at": [0, 0], "y": H, "face": -30, "anim": "jump", "expr": [["happy", 0], ["smug", "L1"]]},
                               {"id": "itay", "at": [-4.5, 1.2], "move": [[-1.6, 1.1, 0.8]], "face": [[90, 0], [60, 0.8]], "anim": [["walk", 0], ["idle", 0.8], ["sad", "L1.end"]], "expr": [["happy", 0], ["sad", "L1.end"]]}],
  "camera": {"keys": [{"t": 0, "pos": [-0.6, 1.9, 6.2], "look": [-0.6, 1.5, 0], "fov": 52}, {"t": "end", "pos": [-0.7, 1.7, 4.6], "look": [-0.8, 1.3, 0.4], "fov": 52}]},
  "fx": [COINS("harel", 0, every=0.59, gain=-14)]},
 {"name": "הבעיה – כל קפיצה יותר גבוהה", "set": "street", "time": "day",
  "lines": [{"text": "ואז גיליתי בעיה קטנה. כל קפיצה הייתה יותר גבוהה מהקודמת."}, {"text": "עד שפעם אחת… לא ירדתי.", "gap": 0.3}], "lead": 0.2, "tail": 1.4,
  "props": [TRAMP],
  "actors": [{"id": "harel", "at": [0, 0], "y": H,
              "lift": [[H, 0], [1.5, 0.45], [H, 0.9], [2.6, 1.5], [H, 2.1], [3.8, 2.8], [H, 3.5], [5.2, 4.3], [H, 5.1], [H, "L1-0.2"], [12, "end"]],
              "anim": [["bounceAir", 0], ["floatUp", "L1"]], "expr": [["happy", 0], ["surprised", 2.1], ["worried", 3.5], ["scared", "L1"]]}],
  "camera": {"keys": [{"t": 0, "pos": [0, 2.4, 9.0], "look": [0, 2.6, 0], "fov": 58}, {"t": "L1-0.2", "pos": [0, 2.4, 9.5], "look": [0, 3.0, 0], "fov": 60}, {"t": "end", "pos": [0, 1.6, 9.5], "look": [0, 9.0, 0], "fov": 66}]},
  "fx": [{"type": "text", "style": "label", "text": "אלף קפיצות!", "at": 1.0, "dur": 1.8, "x": 0.5, "y": 0.18, "rot": -4}],
  "sfx": [{"name": "boing", "at": 0.9, "gain": -6}, {"name": "boing", "at": 2.1, "gain": -5}, {"name": "boing", "at": 3.5, "gain": -4}, {"name": "boing", "at": 5.1, "gain": -3}, {"name": "rise", "at": "L1-0.2", "gain": -2}]},
 {"name": "מעל העננים", "set": "street", "time": "day", "lines": [{"who": "harel", "vo": False, "text": "איתי! תציל אותי!"}], "lead": 0.5, "tail": 0.8,
  "props": [{"type": "cloudshape", "at": [-2.2, 0.0], "y": 9.6, "w": 3.2, "shapes": [["blob", 0]], "seed": 4}, {"type": "cloudshape", "at": [2.4, -1.0], "y": 10.8, "w": 3.6, "shapes": [["blob", 0]], "seed": 9},
            {"type": "cloudshape", "at": [0.4, -3.0], "y": 12.0, "w": 4.2, "shapes": [["blob", 0]], "seed": 13}],
  "actors": [{"id": "harel", "at": [0, 0.4], "lift": [[10.6, 0], [11.0, "end"]], "linear": True, "anim": "floatUp", "expr": "scared"}],
  "camera": {"keys": [{"t": 0, "pos": [0.5, 11.2, 4.6], "look": [0, 11.4, 0], "fov": 56}, {"t": "end", "pos": [0.4, 11.5, 3.8], "look": [0, 11.7, 0], "fov": 54}]}},
 {"name": "איתי והשק", "set": "street", "time": "day", "lines": [{"who": "itay", "text": "אולי צריך משהו כבד?"}], "lead": 0.3, "tail": 1.6,
  "props": [TRAMP, {"type": "coinbag", "at": [-1.3, 1.2], "y": 1.0, "move": [[-1.3, 1.0, 1.2, "L0.end+0.2"], [-0.6, 5.0, 0.8, "L0.end+1.0"], [0.0, 9.0, 0.4, "end"]], "linear": True}],
  "actors": [{"id": "itay", "at": [-1.4, 1.3], "face": [[0, 0], [150, "L0.end"]], "anim": [["think", 0], ["throw", "L0.end"]], "expr": [["think", 0], ["determined", "L0.end"]]}],
  "camera": {"keys": [{"t": 0, "pos": [-1.0, 1.4, 4.4], "look": [-1.3, 1.2, 1.2], "fov": 52}, {"t": "L0.end", "pos": [-1.0, 1.3, 4.6], "look": [-1.2, 1.6, 1.0], "fov": 56}, {"t": "end", "pos": [-0.6, 1.2, 5.2], "look": [-0.5, 6.0, 0.6], "fov": 64}]},
  "sfx": [{"name": "whoosh", "at": "L0.end+0.2", "gain": -2}]},
 {"name": "נחיתה – השק של איתי", "set": "street", "time": "day",
  "lines": [{"who": "itay", "text": "זה השק שלי. אז… גם הכסף שלי.", "at": 3.0}, {"who": "harel", "vo": False, "text": "מה?!", "gap": 0.3}], "tail": 0.6,
  "props": [TRAMP],
  "actors": [{"id": "harel", "at": [0.5, 1.0], "hold": "coinbag", "lift": [[7, 0], [0, 2.2]], "anim": [["floatUp", 0], ["idle", 2.2], ["surprised", "L1"]], "expr": [["surprised", 0], ["happy", 2.3], ["shock", "L1"]]},
             {"id": "itay", "at": [-0.6, 1.3], "face": 50, "anim": [["lookUp", 0], ["offerHand", 2.6], ["armsCross", "L0.end"]], "expr": [["surprised", 0], ["smug", 2.6]]}],
  "camera": {"keys": [{"t": 0, "pos": [0, 2.2, 7.6], "look": [0, 3.6, 0.6], "fov": 60}, {"t": 2.2, "pos": [0, 1.7, 4.8], "look": [0, 1.3, 1.0], "fov": 54}, {"t": "end", "pos": [0, 1.6, 4.0], "look": [0, 1.25, 1.0], "fov": 50}]},
  "sfx": [{"name": "impact", "at": 2.2, "gain": -6}, {"name": "cash", "at": "L0.end", "gain": -8}]},
 {"name": "סיום – איתי קופץ", "set": "street", "time": "sunset", "lines": [{"text": "ואיתי? איתי קפץ על ההזדמנות.", "at": 0.6}], "tail": 1.6,
  "props": [TRAMP, {"type": "bench", "at": [2.6, -0.6], "rot": -20}],
  "actors": [{"id": "itay", "at": [0, 0], "y": H, "anim": "jump", "expr": "laugh"}, {"id": "harel", "at": [2.6, -0.55], "y": 0.05, "face": -30, "anim": "sit", "expr": "sad"}],
  "camera": {"keys": [{"t": 0, "pos": [0.6, 1.6, 5.2], "look": [0.6, 1.5, 0], "fov": 56}, {"t": "end", "pos": [0.8, 2.0, 6.4], "look": [0.8, 1.6, 0], "fov": 56}]},
  "fx": [COINS("itay", 0.2, gain=-10)]},
 card("על מה אתם הכי אוהבים לקפוץ?"),
]

thumb_shot = {"name": "תמונה ממוזערת", "set": "street", "time": "day", "dur": 2.0, "props": [TRAMP, {"type": "coinpile", "at": [1.6, 1.2], "n": 50}],
              "actors": [{"id": "harel", "at": [0, 0], "y": 2.4, "anim": "bounceAir", "expr": "laugh"}, {"id": "itay", "at": [-1.3, 1.6], "face": 25, "anim": "surprised", "expr": "shock"}],
              "camera": {"keys": [{"t": 0, "pos": [0, 1.7, 7.4], "look": [0, 3.4, 0], "fov": 60}]},
              "fx": [{"type": "rain", "from": 0.2, "to": 1.25, "rate": 60, "center": [0, 0.5]},
                     {"type": "text", "style": "label", "text": "בעיר שלי יש חוק:", "at": 0, "dur": 9, "x": 0.5, "y": 0.12, "rot": -3, "size": 46},
                     {"type": "text", "style": "comic", "text": "קפיצה = שקל!", "at": 0, "dur": 9, "x": 0.5, "y": 0.2, "rot": -5, "size": 74}]}

ep = {"id": "16-kfitsa", "title": "בעיר שלי יש חוק: על כל קפיצה – מקבלים שקל", "narrator": "harel", "fps": 30, "music": True,
      "youtube": {"title": "בעיר שלי: על כל קפיצה מקבלים שקל 🦘💰 #shorts",
                  "description": "בעיר שלי יש חוק: על כל קפיצה – מקבלים שקל!\nהראל קופץ בכל מקום… עד שכל קפיצה נהיית יותר גבוהה מהקודמת 😱\n\nעל מה אתם הכי אוהבים לקפוץ? 👇\n\n#בעירשלי #shorts #אנימציה #ילדים #הראל #איתי",
                  "tags": ["בעיר שלי", "אנימציה", "סרטון לילדים", "shorts", "הראל", "איתי", "קפיצה", "טרמפולינה", "שקל"],
                  "categoryId": "1", "privacyStatus": "public", "madeForKids": True, "language": "he"},
      "shots": shots, "thumbnail": {"at": 1.2, "shot": thumb_shot}}
json.dump(ep, open(os.path.join(ROOT, "16-kfitsa", "episode.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("wrote 16-kfitsa v2", len(shots))
