import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 120;

type SkillText = { id: string; name_en: string; description: string; instructions: string; source: string; md5: string };

/**
 * Loads full skill instructions from a skill-texts.json file (Settings). Existing skills get the
 * instructions only (a description they already have is kept); missing skills are added.
 * One upsert statement, so the load is all-or-nothing.
 */
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { kind?: string; skills?: SkillText[] } | null;
  if (body?.kind !== "skill-texts" || !Array.isArray(body.skills) || !body.skills.length)
    return NextResponse.json({ error: "bad_bundle" }, { status: 400 });

  const damaged = body.skills.filter(
    (s) =>
      typeof s?.id !== "string" ||
      typeof s.instructions !== "string" ||
      createHash("md5").update(s.instructions).digest("hex") !== s.md5,
  );
  if (damaged.length) return NextResponse.json({ error: "damaged_file" }, { status: 400 });

  const { data: rows, error: readErr } = await supabase
    .from("skills")
    .select("id, name_en, description, sources")
    .in("id", body.skills.map((s) => s.id));
  if (readErr) return NextResponse.json({ error: "import_failed", step: "read" }, { status: 500 });
  const existing = new Map((rows ?? []).map((r) => [r.id as string, r]));

  const { error } = await supabase.from("skills").upsert(
    body.skills.map((s) => {
      const old = existing.get(s.id);
      return {
        id: s.id,
        instructions: s.instructions,
        name_en: old?.name_en ?? s.name_en,
        description: old?.description || s.description,
        sources: old?.sources ?? [s.source],
      };
    }),
    { onConflict: "id" },
  );
  if (error) return NextResponse.json({ error: "import_failed", step: "write" }, { status: 500 });

  return NextResponse.json({ ok: true, updated: existing.size, inserted: body.skills.length - existing.size });
}
