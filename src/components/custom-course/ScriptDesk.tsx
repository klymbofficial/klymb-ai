"use client";

import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import {
  adminAssessAction, confirmFileAction, removeFileAction, saveScriptAction, uploadTargetAction, writeAllScriptsAction, writeScriptAction,
} from "@/app/admin/custom-course-actions";
import { Badge, BTN_PRIMARY, BTN_SECONDARY } from "@/components/company/HiringParts";
import { FIELD, QuestionList } from "@/components/custom-course/Parts";
import type { LessonStatus, Question } from "@/lib/custom-course/rules";

export interface DeskLesson {
  id: string;
  no: number;
  title: string;
  objective: string;
  facts: string[];
  status: LessonStatus;
  statusLabel: string;
  scriptText: string;
  scriptStatus: "none" | "draft" | "approved";
  scriptError: string | null;
  lines: number;
  sourced: number;
  videoUrl: string | null;
  srtUrl: string | null;
  quiz: Question[];
  quizError: string | null;
}

const TONE = { planned: "grey", script_draft: "amber", script_approved: "blue", ready: "green" } as const;

function Note({ msg }: { msg: { ok: boolean; text: string } | null }) {
  if (!msg) return null;
  return <p role={msg.ok ? "status" : "alert"} className={clsx("text-sm font-semibold", msg.ok ? "text-[#14532d]" : "text-error")}>{msg.text}</p>;
}

/** Puts a file straight into storage with progress, then attaches it. */
function Uploader({ lessonId, which, label, accept, disabled }: { lessonId: string; which: "video" | "srt"; label: string; accept: string; disabled?: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [pct, setPct] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function send(file: File) {
    const ext = which === "video" ? "mp4" : file.name.toLowerCase().endsWith(".vtt") ? "vtt" : "srt";
    if (which === "video" && !file.name.toLowerCase().endsWith(".mp4")) return setMsg({ ok: false, text: "Upload an MP4." });
    setMsg(null);
    const target = await uploadTargetAction(lessonId, ext);
    if (!target.ok) return setMsg({ ok: false, text: target.message });
    setPct(0);
    const ok = await new Promise<boolean>((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", target.url);
      for (const [k, v] of Object.entries(target.headers)) xhr.setRequestHeader(k, v);
      xhr.upload.onprogress = (e) => { if (e.lengthComputable) setPct(Math.round((e.loaded / e.total) * 100)); };
      xhr.onload = () => resolve(xhr.status >= 200 && xhr.status < 300);
      xhr.onerror = () => resolve(false);
      xhr.send(file);
    });
    if (!ok) { setPct(null); return setMsg({ ok: false, text: "The upload failed. If this is production, check the R2 bucket allows PUT from this site (CORS)." }); }
    const done = await confirmFileAction(lessonId, which, target.key);
    setPct(null);
    setMsg({ ok: done.ok, text: done.message ?? (done.ok ? "Uploaded." : "Failed.") });
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <button type="button" disabled={disabled || pct !== null} onClick={() => input.current?.click()} className={BTN_SECONDARY}>
        {pct !== null ? `Uploading ${pct}%` : label}
      </button>
      <input ref={input} type="file" accept={accept} className="sr-only" tabIndex={-1} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void send(f); }} />
      {pct !== null && <div className="h-1 w-48 overflow-hidden rounded-full bg-surface"><div className="h-full bg-red-strong" style={{ width: `${pct}%` }} /></div>}
      <Note msg={msg} />
    </div>
  );
}

function LessonDesk({ l }: { l: DeskLesson }) {
  const router = useRouter();
  const [text, setText] = useState(l.scriptText);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const dirty = text !== l.scriptText;
  const act = (fn: () => Promise<{ ok: boolean; message?: string }>) =>
    start(async () => { const r = await fn(); setMsg({ ok: r.ok, text: r.message ?? (r.ok ? "Done." : "Failed.") }); router.refresh(); });

  return (
    <details className="group border border-line/30 bg-white" open={l.status === "script_draft"}>
      <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 hover:bg-paper/60">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-paper">{l.no}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{l.title}</span>
          <span className="block truncate text-xs text-muted">{l.objective}</span>
        </span>
        <Badge tone={TONE[l.status]}>{l.statusLabel}</Badge>
        <span className="text-muted transition-transform group-open:rotate-180" aria-hidden="true">▾</span>
      </summary>

      <div className="grid gap-6 border-t border-line/20 p-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold">
              Script {l.lines > 0 && <span className="font-normal text-muted">· {l.lines} lines · {l.sourced} with a company source</span>}
            </p>
            <button type="button" disabled={pending} onClick={() => act(() => writeScriptAction(l.id))} className="text-sm font-bold underline underline-offset-4 hover:text-red-deep disabled:opacity-50">
              {pending ? "Working…" : l.scriptStatus === "none" ? "Write script" : "Write again"}
            </button>
          </div>
          {l.scriptError && <p className="text-sm text-error">{l.scriptError}</p>}
          {l.scriptStatus === "none" && !text ? (
            <p className="rounded-md border-2 border-dashed border-line/40 p-5 text-sm text-muted">No script yet. Write it from the outline and the company&apos;s documents, or paste one.</p>
          ) : null}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={text ? 18 : 4}
            placeholder="One spoken line per paragraph. Put “EDITOR: source: file, where” on the line under any line stating a company fact."
            className={`${FIELD} font-mono text-xs leading-relaxed`}
            aria-label={`Script for video ${l.no}`}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" disabled={pending || !text.trim() || (!dirty && l.scriptStatus !== "none")} onClick={() => act(() => saveScriptAction(l.id, text, false))} className={BTN_SECONDARY}>Save</button>
            <button type="button" disabled={pending || !text.trim() || (l.scriptStatus === "approved" && !dirty)} onClick={() => act(() => saveScriptAction(l.id, text, true))} className={BTN_PRIMARY}>
              {l.scriptStatus === "approved" && !dirty ? "Approved" : "Approve script"}
            </button>
          </div>
          <Note msg={msg} />
        </div>

        <div className="min-w-0 space-y-5">
          {l.facts.length > 0 && (
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted">Facts the outline promised</p>
              <ul className="mt-2 space-y-1 border-l-2 border-line/30 pl-3 text-sm">{l.facts.map((f, i) => <li key={i}>{f}</li>)}</ul>
            </div>
          )}
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted">Video</p>
            {l.videoUrl ? (
              <div className="mt-2 space-y-2">
                <video controls preload="metadata" src={l.videoUrl} className="aspect-video w-full bg-night" />
                <div className="flex gap-4 text-sm">
                  <Uploader lessonId={l.id} which="video" label="Replace video" accept=".mp4,video/mp4" />
                  <button type="button" onClick={() => act(() => removeFileAction(l.id, "video"))} className="self-start pt-2.5 text-xs font-bold text-muted hover:text-error">Remove</button>
                </div>
              </div>
            ) : (
              <div className="mt-2"><Uploader lessonId={l.id} which="video" label="Upload MP4" accept=".mp4,video/mp4" disabled={l.scriptStatus !== "approved"} />
                {l.scriptStatus !== "approved" && <p className="mt-1 text-xs text-muted">Approve the script first.</p>}
              </div>
            )}
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted">Subtitles</p>
            <div className="mt-2 flex flex-wrap items-start gap-4">
              {l.srtUrl && <a href={l.srtUrl} className="pt-2.5 text-sm font-bold underline underline-offset-4">Download</a>}
              <Uploader lessonId={l.id} which="srt" label={l.srtUrl ? "Replace SRT" : "Upload SRT / VTT"} accept=".srt,.vtt" />
            </div>
          </div>
          {l.videoUrl && (
            <details>
              <summary className="cursor-pointer text-sm font-semibold">Quiz {l.quiz.length ? `· ${l.quiz.length} questions` : ""}</summary>
              <div className="mt-3">
                {l.quiz.length ? <QuestionList questions={l.quiz} /> : <p className="text-sm text-muted">{l.quizError ?? "Being written from the narration…"}</p>}
              </div>
            </details>
          )}
        </div>
      </div>
    </details>
  );
}

export function ScriptDesk({ requestId, lessons }: { requestId: string; lessons: DeskLesson[] }) {
  const router = useRouter();
  const [auto, setAuto] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const missing = lessons.filter((l) => l.scriptStatus === "none").length;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 border border-line/30 bg-white px-5 py-4">
        <button
          type="button"
          disabled={pending || missing === 0}
          onClick={() => start(async () => { const r = await writeAllScriptsAction(requestId, auto); setMsg({ ok: r.ok, text: r.message ?? "" }); router.refresh(); })}
          className={BTN_PRIMARY}
        >
          Write {missing || "all"} missing script{missing === 1 ? "" : "s"}
        </button>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="size-4" />
          Auto-approve
        </label>
        <button
          type="button"
          disabled={pending}
          onClick={() => start(async () => { const r = await adminAssessAction(requestId, true); setMsg({ ok: r.ok, text: r.message ?? "" }); router.refresh(); })}
          className={clsx(BTN_SECONDARY, "ml-auto")}
        >
          Rewrite all quizzes
        </button>
        <div className="basis-full"><Note msg={msg} /></div>
      </div>
      {lessons.map((l) => <LessonDesk key={l.id} l={l} />)}
    </div>
  );
}
