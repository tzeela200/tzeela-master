"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logActivity } from "@/lib/niches";
import { useToast } from "../Toast";

/** One-line "new task" form: title + room (every task belongs to one room). */
export function AddTask({ niches }: { niches: { id: string; name: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function add(form: HTMLFormElement) {
    const data = new FormData(form);
    const title = String(data.get("title") ?? "").trim();
    const nicheId = String(data.get("niche") ?? "");
    if (!title || !nicheId) return toast("צריך לבחור חדר.", "error");
    setBusy(true);
    const supabase = createClient();
    const { data: task, error } = await supabase
      .from("tasks")
      .insert({ title, niche_id: nicheId })
      .select("id")
      .single();
    setBusy(false);
    if (error || !task) return toast("המשימה לא נשמרה.", "error");
    await logActivity(supabase, {
      action: "create_task",
      entity_type: "task",
      entity_id: task.id,
      title: `הוספת משימה: ${title}`,
      niche_id: nicheId,
    });
    form.reset();
    toast("המשימה נוספה");
    router.refresh();
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        add(e.currentTarget);
      }}
      className="mb-6 flex flex-wrap gap-2 rounded-card bg-surface p-3 shadow-soft"
    >
      <label htmlFor="new-task" className="sr-only">
        משימה חדשה
      </label>
      <input
        id="new-task"
        name="title"
        required
        maxLength={200}
        placeholder="משימה חדשה"
        className="h-12 min-w-0 flex-1 basis-56 rounded-input border border-border bg-surface px-3 text-[16px] outline-none focus:border-primary"
      />
      <label htmlFor="new-task-niche" className="sr-only">
        חדר
      </label>
      <select
        id="new-task-niche"
        name="niche"
        defaultValue=""
        required
        className="h-12 rounded-input border border-border bg-surface px-3 text-[15px] outline-none focus:border-primary"
      >
        <option value="" disabled>
          בחירת חדר
        </option>
        {niches.map((n) => (
          <option key={n.id} value={n.id}>
            {n.name}
          </option>
        ))}
      </select>
      <button
        type="submit"
        disabled={busy}
        className="flex h-12 items-center gap-2 rounded-button bg-primary px-5 text-[15px] font-medium text-white disabled:opacity-60"
      >
        <Plus className="size-5" aria-hidden />
        הוספת משימה
      </button>
    </form>
  );
}
