"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logActivity } from "@/lib/niches";
import { useToast } from "../Toast";
import { VoiceButton } from "../workspace/VoiceButton";

type Kind = "task" | "note" | "idea";
const KINDS: { id: Kind; label: string }[] = [
  { id: "task", label: "משימה" },
  { id: "note", label: "הערה" },
  { id: "idea", label: "רעיון" },
];

/**
 * "רישום מהיר": a task goes to the task list; a note or an idea goes to the notes of the
 * ideas niche (notes always belong to a niche).
 */
export function QuickCapture({ ideasNiche }: { ideasNiche: { id: string; name: string } | null }) {
  const router = useRouter();
  const toast = useToast();
  const [text, setText] = useState("");
  const [kind, setKind] = useState<Kind>("task");
  const [busy, setBusy] = useState(false);
  const target = kind === "task" ? "משימות" : (ideasNiche?.name ?? "—");

  async function save() {
    const body = text.trim();
    if (!body) return;
    if (kind !== "task" && !ideasNiche) return toast("אין נישת רעיונות לשמור בה.", "error");
    setBusy(true);
    const supabase = createClient();
    const res =
      kind === "task"
        ? await supabase.from("tasks").insert({ title: body.slice(0, 200) }).select("id").single()
        : await supabase.from("niche_notes").insert({ niche_id: ideasNiche!.id, body, kind: "note" }).select("id").single();
    setBusy(false);
    if (res.error || !res.data) return toast("לא נשמר. כדאי לנסות שוב.", "error");
    await logActivity(supabase, {
      action: kind === "task" ? "create_task" : "create_note",
      entity_type: kind === "task" ? "task" : "note",
      entity_id: res.data.id,
      title: `${kind === "task" ? "הוספת משימה" : kind === "idea" ? "רשמת רעיון" : "רשמת הערה"}: ${body.slice(0, 80)}`,
      niche_id: kind === "task" ? null : ideasNiche!.id,
    });
    setText("");
    toast("נשמר");
    router.refresh();
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="mb-4 rounded-card border border-border-strong bg-surface p-2 shadow-soft"
    >
      <div className="flex items-center gap-1.5">
        <label htmlFor="quick" className="sr-only">
          רישום מהיר
        </label>
        <input
          id="quick"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="רשמי משהו…"
          className="h-11 min-w-0 flex-1 bg-transparent ps-1.5 text-[16px] outline-none"
        />
        <VoiceButton
          onText={(t) => setText((p) => (p.trim() ? `${p.trimEnd()} ${t}` : t))}
          onMessage={(m, k) => toast(m, k)}
        />
        <button
          type="submit"
          disabled={busy || !text.trim()}
          aria-label="שמירה"
          className="flex size-11 items-center justify-center rounded-button bg-primary text-white disabled:opacity-50"
        >
          <Plus className="size-[22px]" aria-hidden />
        </button>
      </div>
      <div role="radiogroup" aria-label="סוג הרישום" className="flex items-center gap-1.5 px-1 pt-1.5">
        {KINDS.map((k) => (
          <button
            key={k.id}
            type="button"
            role="radio"
            aria-checked={kind === k.id}
            onClick={() => setKind(k.id)}
            className={`h-8 rounded-full border px-3 text-[14px] ${
              kind === k.id ? "border-primary bg-primary text-white" : "border-border-strong bg-surface"
            }`}
          >
            {k.label}
          </button>
        ))}
        <span className="flex-1 text-end text-[13px] text-secondary">יישמר ב: {target}</span>
      </div>
    </form>
  );
}
