# הטמעת נושא 01 — מצב ונקודת המשך (2026-12-20)

סטטוס: **חסום — לא בוצעה כתיבה ל-Supabase ולא נוצרה תיקיית סקילים.**

## החסם
תיקיית המקור `C:\Users\Allbi\OneDrive\שולחן העבודה\סקילים לקלוד` נמצאת במחשב של צאלה.
הסשן בענן לא מחובר למחשב (אין תיקייה משותפת ב-Remote Control), ולכן אין גישה אליה, ל-OneDrive, ל-Codex או לגיבוי הקודם.

## מה נבדק בפועל
**פרויקט Supabase:** `tzeela master` (`gxualbicmmmqnnkzlzmx`). אומת מול docs/plans בריפו.

**סכימה חיה** (שונה מ-`supabase/migrations` בריפו: יש מיגרציות מ-2026-12-20 שלא נמצאות בריפו —
`skills_rebuild_columns_2026_12_20`, `skill_files_table_2026_12_20`):
- `skill_folders` — 14 נושאים ראשיים קיימים, מזהים `t01`…`t14`. **אין תתי-נושאים** (01.01–01.06 לא קיימים).
- `skills` — **ריקה (0 רשומות).** עמודות: id (slug), name_he, name_en, aliases, description, instructions,
  when_to_use, when_not_to_use, input_schema, output_schema, version, source_url, sources, review_refs,
  is_pack, runtime, availability_status, is_enabled, action_kind (text, בלי אילוץ), created_at, updated_at.
- `skill_files` — ריקה. skill_id → skills, path, file_kind ∈ {instructions, script, reference, template, data, other},
  language, content, size_chars, md5, source_url. ייחודי על (skill_id, path).
- `skill_folder_links` — שיוך סקיל↔תיקייה. `skill_packages` (+kind, provider, source_url) / `skill_package_items`.
- דליים ב-Storage: uploads, outputs בלבד.

## פערים בין המשימה לסכימה (דורשים החלטה או טיפול)
1. **אין טבלת מילון 22 הפעולות.** `action_kind` הוא טקסט חופשי. הצעה: לשמור קוד דו-ספרתי ("05"). טבלת מילון = שינוי סכימה, דורש אישור.
2. **אין עמודות** ל: "מה אסור לו לעשות", כלים ותלויות, פלטפורמות, checksum ברמת הסקיל, סטטוס אישור נפרד מסטטוס הפעלה.
   אפשר: checksum = md5 של SKILL.md ב-`skill_files`; סטטוס הפעלה = `availability_status`. השאר — דורש עמודות חדשות או jsonb, החלטה של צאלה.
3. **שם נושא 12 במסד:** "משפט, זכויות וממשל"; ברשימה המאושרת: "משפט, זכויות וחובות".
4. **קבצים בינאריים (assets)** לא נכנסים ל-`skill_files.content` (טקסט). צריך Storage או סימון הסקיל כלא שלם.
5. האפליקציה עדיין לא קוראת `skill_files` (אין קוד שמשתמש בה). `import-registry` כותב ל-skills/skill_folders — לבדוק שאינו דורס.

## מקורות שנמצאו בסשן הענן (לא ייובאו מכאן)
6 מתוך 40, מתוך עותקי הפלאגינים של החשבון. לחלקם 2 גרסאות שונות (hash שונה) — אי אפשר לקבוע מה הגרסה של צאלה בלי התיקייה שלה:
| slug | עותקים | הערה |
|---|---|---|
| brainstorming | 2 | superpowers מאוגד + עצמאי, md5 שונה |
| writing-plans | 2 | כנ"ל |
| executing-plans | 2 | כנ"ל |
| what-if-oracle | 1 | |
| parallel-web | 1 | |
| learn | 1 | `/mnt/skills/examples/learn` — ייתכן שאינו ה-learn של gstack |
`dream` קיים, אך הסקיל המאושר הוא `dream-skill` — לא מאחדים לפי דמיון שם.
אף סקיל STO לא נמצא.

## נקודת המשך
להריץ את המשימה בסשן Claude Code שרץ במחשב של צאלה (או לחבר את התיקייה ב-Remote Control לסשן הענן),
עם המסמך הזה כבסיס. סדר: גיבוי טבלאות skill_* → סריקה ב-Python → בניית skills-library → יצירת 6 תתי-נושאים תחת t01 →
upsert מרוכז ל-skills, skill_folder_links, skill_files → בקרת איכות → דוח בתיקיית נושא 01.
