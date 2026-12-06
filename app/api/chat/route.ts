import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { attachmentsOf, type Agent, type Attachment, type Message, type Session } from "@/lib/types";
import { MAX_TEXT_CHARS } from "@/lib/files";
import { GENERATED_BUCKET, type ChatEvent, type ChatRequest } from "@/lib/chat-protocol";
import { anthropic } from "@/lib/ai/anthropic";
import { buildMessages, buildSystem, skillsContext } from "@/lib/ai/context";
import { masterContext, masterOutputs } from "@/lib/ai/master";
import { buildImagePrompt, generateImage } from "@/lib/ai/image";
import { generateTitle } from "@/lib/ai/title";
import { MODELS } from "@/lib/ai/models";
import { newMessage, titleFrom } from "@/lib/sessions";

export const runtime = "nodejs";
export const maxDuration = 300;

const MAX_MESSAGE_CHARS = 100_000;

/** Accepts only well-formed attachments: storage paths inside attachments/, text within the cap. */
function validAttachment(a: unknown): Attachment | null {
  if (!a || typeof a !== "object") return null;
  const { name, kind, path, text, textPath } = a as Record<string, unknown>;
  const kinds = ["txt", "csv", "pdf", "docx", "xlsx", "image"];
  const inBucket = (p: unknown) => typeof p === "string" && p.startsWith("attachments/") && !p.includes("..");
  if (typeof name !== "string" || !name || typeof kind !== "string" || !kinds.includes(kind)) return null;
  if (path !== undefined && !inBucket(path)) return null;
  if (textPath !== undefined && !inBucket(textPath)) return null;
  if (text !== undefined && (typeof text !== "string" || text.length > MAX_TEXT_CHARS)) return null;
  if (!path && !text && !textPath) return null;
  return {
    name: name.slice(0, 300),
    kind: kind as Attachment["kind"],
    ...(typeof path === "string" ? { path } : {}),
    ...(typeof text === "string" ? { text } : {}),
    ...(typeof textPath === "string" ? { textPath } : {}),
  };
}

/** Any number of files; a single malformed one rejects the request (never silently dropped). */
function validAttachments(body: ChatRequest): Attachment[] | null {
  const raw = Array.isArray(body.attachments) ? body.attachments : [];
  const list = raw.map(validAttachment);
  return list.every(Boolean) ? (list as Attachment[]) : null;
}

/** The model rejected the request because the thread + files exceed its context window. */
function isTooLong(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  return /prompt is too long|too many tokens|context (window|length)|maximum context|too many (images|documents)|request too large|request_too_large/i.test(msg);
}

/**
 * Niche/project for a new thread. Only ids that exist (RLS: owner) are kept, and a project
 * always brings its own niche, so a thread can never point at a project of another niche.
 */
async function resolveScope(
  supabase: Awaited<ReturnType<typeof createClient>>,
  nicheId: unknown,
  projectId: unknown,
): Promise<{ niche_id?: string; project_id?: string }> {
  const uuid = /^[0-9a-f-]{36}$/i;
  if (typeof projectId === "string" && uuid.test(projectId)) {
    const { data } = await supabase.from("projects").select("id, niche_id").eq("id", projectId).maybeSingle();
    if (data) return { niche_id: data.niche_id, project_id: data.id };
  }
  if (typeof nicheId === "string" && uuid.test(nicheId)) {
    const { data } = await supabase.from("niches").select("id").eq("id", nicheId).maybeSingle();
    if (data) return { niche_id: data.id };
  }
  return {};
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  let body: ChatRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const text = typeof body.message === "string" ? body.message.trim() : "";
  const attachments = validAttachments(body);
  if (!attachments) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  if (!body.agentId || (!body.retry && !text && !attachments.length) || text.length > MAX_MESSAGE_CHARS) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  if (body.retry && !body.sessionId) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  // 1. Agent exists (RLS: owner only)
  const { data: agent } = await supabase
    .from("agents")
    .select("*")
    .eq("id", body.agentId)
    .maybeSingle<Agent>();
  if (!agent) return NextResponse.json({ error: "not_found" }, { status: 404 });

  // 2. Session exists AND belongs to this agent — or create a fresh one
  let session: Pick<Session, "id" | "title" | "messages">;
  if (body.sessionId) {
    const { data } = await supabase
      .from("sessions")
      .select("id, title, messages")
      .eq("id", body.sessionId)
      .eq("agent_id", agent.id)
      .maybeSingle<Pick<Session, "id" | "title" | "messages">>();
    if (!data) return NextResponse.json({ error: "not_found" }, { status: 404 });
    session = data;
  } else {
    const scope = await resolveScope(supabase, body.nicheId, body.projectId);
    const { data, error } = await supabase
      .from("sessions")
      .insert({ agent_id: agent.id, title: titleFrom(text || attachments[0]?.name || ""), messages: [], ...scope })
      .select("id, title, messages")
      .single<Pick<Session, "id" | "title" | "messages">>();
    if (error || !data) return NextResponse.json({ error: "save_failed" }, { status: 500 });
    session = data;
  }

  // 3. Save the user message first (kept even if the AI call fails)
  let history = session.messages;
  if (body.retry) {
    // Regenerate: drop a trailing answer in memory only. The DB keeps the old answer
    // until a new one completes successfully.
    if (history[history.length - 1]?.role === "assistant") history = history.slice(0, -1);
    if (history[history.length - 1]?.role !== "user") {
      return NextResponse.json({ error: "nothing_to_retry" }, { status: 400 });
    }
  } else {
    const userMsg = newMessage("user", text);
    if (attachments.length) userMsg.attachments = attachments;
    history = [...history, userMsg];
    const { error } = await supabase
      .from("sessions")
      .update({ messages: history })
      .eq("id", session.id)
      .eq("agent_id", agent.id);
    if (error) return NextResponse.json({ error: "save_failed" }, { status: 500 });
  }

  const encoder = new TextEncoder();
  const signal = req.signal;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (e: ChatEvent) => {
        try {
          controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
        } catch {
          // client went away
        }
      };

      emit({ t: "session", id: session.id, title: session.title });

      // Persist a completed assistant message (never a partial one).
      const finish = async (assistant: Message) => {
        const messages = [...history, assistant];
        // Auto-title only while the thread still has its fallback title (never overwrite a rename).
        let title: string | null | undefined;
        const first = messages.find((m) => m.role === "user");
        const files = first ? attachmentsOf(first) : [];
        const firstText = first?.content || files[0]?.name || "";
        if (session.title === titleFrom(firstText)) {
          title = await generateTitle(
            files.length ? `${firstText}\n(קבצים מצורפים: ${files.map((f) => f.name).join(", ")})` : firstText,
          );
        }
        const update: { messages: Message[]; title?: string } = { messages };
        if (title) update.title = title;
        const { error } = await supabase
          .from("sessions")
          .update(update)
          .eq("id", session.id)
          .eq("agent_id", agent.id);
        if (error) throw error;
        emit({ t: "done", message: assistant, title: title ?? undefined });
      };

      try {
        if (agent.is_image_generator) {
          // ---- Image route ----
          const png = await generateImage(buildImagePrompt(agent, history), signal);
          const assistant = newMessage("assistant", "");
          const path = `generated/${session.id}/${assistant.id}.png`;
          const { error } = await supabase.storage
            .from(GENERATED_BUCKET)
            .upload(path, png, { contentType: "image/png" });
          if (error) throw error;
          assistant.imageUrl = path;
          await finish(assistant);
        } else {
          // ---- Text route (streaming) ----
          const messages = await buildMessages(supabase, history);
          // Master Agent: adds summaries of saved outputs in its category — never other threads.
          const skills = await skillsContext(supabase, agent.id);
          const system = [
            buildSystem(agent),
            skills,
            agent.is_master ? masterContext(agent, await masterOutputs(supabase, agent)) : "",
          ]
            .filter(Boolean)
            .join("\n\n");
          const s = anthropic().beta.messages.stream(
            {
              model: MODELS.text,
              max_tokens: 64000,
              system,
              messages,
              output_config: { effort: "medium" },
              // Automatic prompt caching: the growing thread prefix (incl. attached files) is re-read cheaply.
              cache_control: { type: "ephemeral" },
              betas: ["server-side-fallback-2026-07-01"],
              fallbacks: "default",
            },
            { signal },
          );
          s.on("text", (delta) => emit({ t: "delta", text: delta }));
          const final = await s.finalMessage();
          if (final.stop_reason === "refusal") throw new Error("refusal");
          const answer = final.content
            .flatMap((b) => (b.type === "text" ? [b.text] : []))
            .join("")
            .trim();
          if (!answer) throw new Error("empty answer");
          await finish(newMessage("assistant", answer));
        }
      } catch (err) {
        if (!signal.aborted) {
          console.error("[chat]", agent.is_image_generator ? "image" : "text", err);
          emit({ t: "error", kind: agent.is_image_generator ? "image" : isTooLong(err) ? "too_long" : "text" });
        }
      } finally {
        try {
          controller.close();
        } catch {
          // already closed
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
