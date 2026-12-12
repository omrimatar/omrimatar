# 🏙️ בעיר שלי – התקנה והמשך עבודה על המחשב (Windows)

## שלב 1: להוריד הכל למחשב (פעם אחת)

פותחים **PowerShell**: לוחצים על כפתור Start, מקלידים `PowerShell` ובוחרים "Windows PowerShell". מדביקים את השורה הזו ולוחצים Enter:

```powershell
irm https://raw.githubusercontent.com/omrimatar/omrimatar/claude/great-keller-0r8nrl/beir-sheli/setup-windows.ps1 | iex
```

הסקריפט עושה לבד את כל אלה:
1. מתקין את מה שחסר: Git, Node.js, Python, ffmpeg. אם Windows שואל אם לאשר, מאשרים.
2. מוריד את כל הפרויקט מ-GitHub לתיקייה:
   `C:\Users\User\Desktop\הראל\סרטוני בעיר שלי`
3. מתקין את הספריות של הפרויקט ואת הדפדפן לרינדור.
4. מתקין את **Claude Code**, כדי שנוכל להמשיך את השיחה בטרמינל.

> אם יש שגיאה באמצע, סוגרים את PowerShell, פותחים חלון חדש ומריצים את אותה שורה שוב. זה בטוח להריץ כמה פעמים.

## מה יש בתיקייה

```
סרטוני בעיר שלי\
└── beir-sheli\
    ├── out\                ← כל הסרטונים המוכנים והתמונות הממוזערות
    ├── episodes\           ← התסריטים (פרק לכל תיקייה) + IDEAS.md עם רעיונות
    ├── cast.json           ← הדמויות (הראל, איתי…) – מראה וקול
    ├── pronunciation.json  ← מילון הגייה
    ├── README.md           ← המדריך המלא למערכת
    └── WINDOWS.md          ← הקובץ הזה
```

## שלב 2: להמשיך את השיחה עם Claude בטרמינל

ב-PowerShell:

```powershell
cd "C:\Users\User\Desktop\הראל\סרטוני בעיר שלי"
claude auth login
claude --teleport
```

- `claude auth login`: מתחברים **לאותו חשבון claude.ai** שבו נוצרה השיחה הזו.
- `claude --teleport`: נפתחת רשימה של השיחות מהענן, ובוחרים את השיחה של "בעיר שלי". כל ההיסטוריה עוברת לטרמינל, והענף הנכון ב-git נטען לבד.
- דרך אחרת: באתר claude.ai/code, בתפריט של השיחה, בוחרים **Open in → Terminal**, מעתיקים את הפקודה ומדביקים ב-PowerShell בתוך התיקייה.

**חשוב לדעת:**
- ההעברה היא חד־כיוונית. מהרגע שעוברים לטרמינל, ממשיכים לעבוד שם, ומה שקורה בטרמינל לא מופיע בשיחה באתר.
- רוצים להמשיך לשלוט מהטלפון? מקלידים `/remote-control` בטרמינל.
- אם התיקייה לא "נקייה" (יש בה שינויים שלא נשמרו), Claude יבקש לשמור או להחביא אותם לפני ההעברה.

## יצירת סרטונים במחשב

בתוך `beir-sheli` (ב-Windows כותבים `python` ולא `python3`):

```powershell
cd "C:\Users\User\Desktop\הראל\סרטוני בעיר שלי\beir-sheli"
python tools\build.py episodes\08-bayit --stills auto   # תמונה מכל שוט – בדיקה מהירה
python tools\build.py episodes\08-bayit                 # סרטון מלא → out\08-bayit.mp4
python tools\build.py episodes\08-bayit --thumbnail     # תמונה ממוזערת
python tools\check_voice.py episodes\08-bayit           # בדיקת הגייה (צריך pip install faster-whisper)
npm run preview                                          # תצוגה מקדימה בדפדפן
```

הכי פשוט: לבקש מ-Claude בטרמינל "תכין פרק חדש על…". Claude כותב את התסריט, בודק תמונות ומרנדר.

## העלאה ליוטיוב (מתוזמן, ימים א'–ה' ב-15:00)

1. מקבלים טוקן: נכנסים ל-https://developers.google.com/oauthplayground. ב-Step 1, בתיבה "Input your own scopes", מקלידים:
   `https://www.googleapis.com/auth/youtube`
   ← לוחצים **Authorize APIs** ← מתחברים ובוחרים את הערוץ **בננה** ← לוחצים **Exchange authorization code for tokens** ← פותחים שוב את **Step 2** ומעתיקים את ה-**Access token** (מתחיל ב-`ya29.`).
2. ב-PowerShell, בתוך `beir-sheli`:

```powershell
$env:YOUTUBE_TOKEN = "ya29...."                    # הטוקן נשאר רק בחלון הזה, תקף לשעה
python tools\youtube_upload.py --check              # מוודאים שזה הערוץ הנכון
python tools\youtube_upload.py --all --dry-run      # רואים מתי כל פרק יעלה
python tools\youtube_upload.py --all                # מעלים הכל מתוזמן + קישורים + פלייליסטים
```

- מה שעלה נשמר ב-`youtube_state.json`, כך ששום פרק לא עולה פעמיים.
- **אף פעם לא לשים את הטוקן בקובץ או ב-git.**
- **קישור לחיץ בין חלק 1 לחלק 2:** בשורטס, קישורים בתיאור לא לחיצים. ביוטיוב סטודיו או באפליקציה עורכים את השורט ← **סרטון קשור (Related video)** ← בוחרים את החלק הבא.

## אם משהו לא עובד

| בעיה | פתרון |
|------|--------|
| `python` פותח את חנות Microsoft | כותבים `py` במקום `python` |
| `ffmpeg` / `node` לא מוכרים | סוגרים את PowerShell ופותחים חלון חדש |
| `claude --teleport` אומר שאין שיחות | `claude auth login` עם אותו חשבון claude.ai |
| שגיאת Teleport על git | ב-PowerShell: `git status`, ואז `git stash` ומנסים שוב |
| רינדור איטי | נורמלי: בערך 2–3 פריימים בשנייה. פרק של דקה לוקח 10–20 דקות |
