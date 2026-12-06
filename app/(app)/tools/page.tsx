import { createClient } from "@/lib/supabase/server";
import { ToolsTabs } from "@/components/tools/ToolsTabs";
import { SkillsLibrary, type LibrarySkill, type LibraryFolder } from "@/components/tools/SkillsLibrary";

export default async function ToolsPage() {
  const supabase = await createClient();
  const [skillsRes, foldersRes, linksRes, runnableRes] = await Promise.all([
    supabase
      .from("skills")
      .select("id, name_he, name_en, description, when_to_use")
      .eq("is_enabled", true)
      .order("name_he"),
    supabase.from("skill_folders").select("id, name_he, sort").is("parent_id", null).order("sort"),
    supabase.from("skill_folder_links").select("skill_id, folder_id"),
    // Only which skills HAVE instructions: the texts themselves are large and stay on the server.
    supabase.from("skills").select("id").eq("is_enabled", true).neq("instructions", ""),
  ]);

  const folderOf = new Map<string, string>();
  for (const l of linksRes.data ?? []) folderOf.set(l.skill_id, l.folder_id.split("/")[0]);
  const runnable = new Set((runnableRes.data ?? []).map((r) => r.id));
  const skills: LibrarySkill[] = (skillsRes.data ?? []).map((s) => ({
    ...s,
    folder: folderOf.get(s.id) ?? null,
    runnable: runnable.has(s.id),
  }));
  const used = new Set(skills.map((s) => s.folder));
  // Empty folders (left over from older catalogs) are hidden.
  const folders: LibraryFolder[] = (foldersRes.data ?? []).filter((f) => used.has(f.id));

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-10">
      <h1 className="mb-4 text-[24px] md:text-[28px]">כלים</h1>
      <ToolsTabs active="/tools" />
      {skillsRes.error ? (
        <p role="alert" className="rounded-card bg-surface p-6 text-error shadow-soft">
          לא הצלחנו לטעון את הסקילים. כדאי לרענן את העמוד.
        </p>
      ) : (
        <SkillsLibrary skills={skills} folders={folders} />
      )}
    </main>
  );
}
