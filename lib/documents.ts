import type { SupabaseClient } from "@supabase/supabase-js";

/** Which AI a document came from (Tzeela's closed list, 21.12.2026). */
export const DOC_SOURCES = ["Claude", "ChatGPT", "Gemini", "NotebookLM", "Perplexity", "אני (ידני)", "אחר"] as const;

/** niche_links rows of this kind are documents; other kinds are the room's system links. */
export const DOC_LINK_KIND = "docs";

/** A room document: an uploaded file (niche_documents) or a pasted link (niche_links, kind "docs"). */
export type RecentDoc = {
  id: string;
  kind: "file" | "link";
  nicheId: string;
  name: string;
  source: string;
  docDate: string;
  filePath: string | null;
  url: string;
  createdAt: string;
};

type FileRow = { id: string; niche_id: string; name: string; source: string; doc_date: string; file_path: string; url: string; created_at: string };
type LinkRow = { id: string; niche_id: string; label: string; source: string; doc_date: string; url: string; created_at: string };

/** Files and links as one list, newest added first. */
export function mergeRecent(files: FileRow[], links: LinkRow[], limit: number): RecentDoc[] {
  const all: RecentDoc[] = [
    ...files.map((f) => ({
      id: f.id,
      kind: "file" as const,
      nicheId: f.niche_id,
      name: f.name,
      source: f.source,
      docDate: f.doc_date,
      filePath: f.file_path || null,
      url: f.url,
      createdAt: f.created_at,
    })),
    ...links.map((l) => ({
      id: l.id,
      kind: "link" as const,
      nicheId: l.niche_id,
      name: l.label,
      source: l.source,
      docDate: l.doc_date,
      filePath: null,
      url: l.url,
      createdAt: l.created_at,
    })),
  ];
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
}

/** Latest documents of the given rooms, or of all rooms when `nicheIds` is null. */
export async function loadRecentDocs(supabase: SupabaseClient, nicheIds: string[] | null, limit: number) {
  let files = supabase
    .from("niche_documents")
    .select("id, niche_id, name, source, doc_date, file_path, url, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  let links = supabase
    .from("niche_links")
    .select("id, niche_id, label, source, doc_date, url, created_at")
    .eq("kind", DOC_LINK_KIND)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (nicheIds) {
    files = files.in("niche_id", nicheIds);
    links = links.in("niche_id", nicheIds);
  }
  const [f, l] = await Promise.all([files, links]);
  return { docs: mergeRecent((f.data ?? []) as FileRow[], (l.data ?? []) as LinkRow[], limit), failed: !!(f.error || l.error) };
}

/** Only web links may be saved or opened. */
export const isWebUrl = (u: string) => /^https?:\/\/\S+$/i.test(u.trim());
