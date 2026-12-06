import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { anthropic } from "@/lib/ai/anthropic";
import { MODELS } from "@/lib/ai/models";

export const runtime = "nodejs";
export const maxDuration = 300;

/** Runs one skill on one task and returns only that skill's output. */
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { skillId, task } = (await req.json().catch(() => ({}))) as { skillId?: string; task?: string };
  const text = (task ?? "").trim().slice(0, 20_000);
  if (!skillId || !text) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  const { data: skill } = await supabase.from("skills").select("name_he, instructions").eq("id", skillId).single();
  if (!skill?.instructions?.trim()) return NextResponse.json({ error: "no_instructions" }, { status: 400 });

  try {
    const res = await anthropic().messages.create({
      model: MODELS.text,
      max_tokens: 8000,
      system: `Follow this skill exactly ("${skill.name_he}"). Reply in Hebrew unless the task asks otherwise.\n\n<skill>\n${skill.instructions}\n</skill>`,
      messages: [{ role: "user", content: text }],
    });
    const output = res.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
    await supabase.from("activity_log").insert({ actor: "user", action: "skill_run", entity_type: "skill", entity_id: skillId, title: `הרצת סקיל: ${skill.name_he}` });
    return NextResponse.json({ output });
  } catch {
    return NextResponse.json({ error: "run_failed" }, { status: 502 });
  }
}
