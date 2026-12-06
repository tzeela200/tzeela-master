import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { anthropic } from "@/lib/ai/anthropic";
import { MODELS } from "@/lib/ai/models";
import CODES from "@/lib/codes.json";

export const runtime = "nodejs";
export const maxDuration = 60;

export type AdvicePick = { id: string; why: string };
export type Advice = { picks: AdvicePick[]; prompt: string };

/** Suggests 2–3 codes or skills for a task the user describes in Hebrew. */
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { kind, task } = (await req.json().catch(() => ({}))) as { kind?: string; task?: string };
  const text = (task ?? "").trim().slice(0, 1000);
  if (!text || (kind !== "codes" && kind !== "skills")) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  let catalog: { id: string; line: string }[];
  if (kind === "codes") {
    catalog = CODES.map((c) => ({ id: c.code, line: `${c.code} — ${c.he} (${c.cat})` }));
  } else {
    const { data } = await supabase.from("skills").select("id, name_he, description").eq("is_enabled", true);
    catalog = (data ?? []).map((s) => ({ id: s.id, line: `${s.id} — ${s.name_he}: ${s.description}` }));
  }
  if (!catalog.length) return NextResponse.json({ error: "empty" }, { status: 400 });

  const what = kind === "codes" ? "קודים (קיצורים שכותבים בתחילת בקשה לבינה מלאכותית)" : "סקילים";
  try {
    const res = await anthropic().messages.create({
      model: MODELS.fast,
      max_tokens: 800,
      system:
        `את/ה יועץ/ת. בחר/י 2 עד 3 ${what} מהרשימה בלבד שהכי מתאימים למשימה. ` +
        `החזר/י JSON בלבד בצורה {"picks":[{"id":"...","why":"משפט קצר בעברית פשוטה"}],"prompt":"..."}. ` +
        (kind === "codes"
          ? `ב-prompt כתוב/י בקשה מוכנה להעתקה בעברית שמשלבת את הקודים לפי הסדר, עם [המשימה] במקום התוכן.`
          : `ב-prompt כתוב/י משפט קצר בעברית: באיזה סדר להשתמש בסקילים.`) +
        `\n\nהרשימה:\n` +
        catalog.map((c) => c.line).join("\n"),
      messages: [{ role: "user", content: text }],
    });
    const raw = res.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    const json = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)) as Advice;
    const ids = new Set(catalog.map((c) => c.id));
    // Model output is untrusted: keep only ids that exist in the catalog.
    const picks = (json.picks ?? []).filter((p) => ids.has(p.id)).slice(0, 3).map((p) => ({ id: p.id, why: String(p.why ?? "") }));
    if (!picks.length) return NextResponse.json({ error: "no_match" }, { status: 502 });
    return NextResponse.json<Advice>({ picks, prompt: String(json.prompt ?? "") });
  } catch {
    return NextResponse.json({ error: "advise_failed" }, { status: 502 });
  }
}
