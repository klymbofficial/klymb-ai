"use client";

import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createCourseAction, outlineAction } from "@/app/org/[slug]/(workspace)/learning/custom/actions";
import { ACCEPT, uploadDoc } from "@/components/custom-course/DocManager";

const MAX_FILES = 25;
const MAX_MB = 4;

const IDEAS = [
  "Teach new store staff our returns and refunds policy, step by step, with real counter situations.",
  "A short course on spotting phishing emails and reporting them, for everyone in the company.",
  "Onboard new sales reps on our three product plans and how to handle the usual objections.",
];

function Paperclip() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9" />
    </svg>
  );
}

function FileChip({ file, onRemove }: { file: File; onRemove?: () => void }) {
  const ext = file.name.split(".").pop()?.toUpperCase().slice(0, 4) ?? "";
  return (
    <li className="flex max-w-full items-center gap-2.5 rounded-xl border border-line/30 bg-paper/60 py-1.5 pl-1.5 pr-2">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-[0.55rem] font-extrabold tracking-wide text-ink shadow-sm">{ext}</span>
      <span className="min-w-0">
        <span className="block max-w-[14rem] truncate text-xs font-semibold">{file.name}</span>
        <span className="block text-[0.65rem] text-muted">{file.size >= 1024 * 1024 ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`}</span>
      </span>
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove ${file.name}`} className="ml-1 grid size-6 place-items-center rounded-full text-muted hover:bg-white hover:text-ink">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      )}
    </li>
  );
}

/**
 * Starting a course the way you'd ask Claude: one message saying what your
 * people should learn, with documents attached if you like. Klymb names the
 * course, picks its level and length, and designs the outline from it; every
 * setting can still be changed under "Edit brief" before approval.
 */
export function Composer({ slug, libraryCount }: { slug: string; libraryCount: number }) {
  const router = useRouter();
  const box = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [started, setStarted] = useState<string | null>(null);

  // Grow with the message, up to about half the screen.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, window.innerHeight * 0.5)}px`;
  }, [text]);

  function attach(more: File[]) {
    setError(null);
    const tooBig = more.filter((f) => f.size > MAX_MB * 1024 * 1024);
    const ok = more.filter((f) => f.size <= MAX_MB * 1024 * 1024);
    if (tooBig.length) setError(`${tooBig.map((f) => f.name).join(", ")}: files can be up to ${MAX_MB} MB each.`);
    setFiles((cur) => [...cur, ...ok].slice(0, MAX_FILES));
  }

  async function send() {
    const goal = text.trim();
    if (!goal || busy) return;
    setError(null);
    setBusy("Starting your course…");
    const r = await createCourseAction(slug, { goal });
    if (!r.ok || !r.id) { setBusy(null); setError(r.ok ? "The course couldn't be started. Try again." : r.error); return; }
    const failed: string[] = [];
    for (const [i, f] of files.entries()) {
      setBusy(`Reading ${f.name}${files.length > 1 ? ` · ${i + 1} of ${files.length}` : ""}`);
      const e = await uploadDoc(slug, r.id, f);
      if (e) failed.push(e);
    }
    setBusy("Designing your outline…");
    await outlineAction(slug, r.id);
    const href = `/org/${slug}/learning/custom/${r.id}`;
    if (!failed.length) return router.push(href);
    // Say which files couldn't be read before moving on; they can be added again on the course page.
    setBusy(null);
    setStarted(href);
    setError(`${failed.join(" ")} The outline is being designed from the rest.`);
  }

  const canSend = text.trim().length > 0 && !busy;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div
        onDragOver={(e) => { e.preventDefault(); if (!busy) setOver(true); }}
        onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false); }}
        onDrop={(e) => { e.preventDefault(); setOver(false); if (!busy) attach([...e.dataTransfer.files]); }}
        className={clsx(
          "relative rounded-2xl border bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_28px_rgba(0,0,0,0.06)] transition-[border-color,box-shadow]",
          over ? "border-red-strong ring-4 ring-red-strong/10" : "border-line/30 focus-within:border-line/60",
        )}
      >
        {over && (
          <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-2xl bg-white/90 text-sm font-semibold text-red-strong">
            Drop to attach
          </div>
        )}
        <label htmlFor="course-prompt" className="sr-only">What should your people learn?</label>
        <textarea
          id="course-prompt"
          ref={box}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(); }
          }}
          onPaste={(e) => { const pasted = [...e.clipboardData.files]; if (pasted.length) { e.preventDefault(); attach(pasted); } }}
          rows={3}
          maxLength={4000}
          disabled={!!busy}
          autoFocus
          placeholder="Describe the course you need: what your people should learn, who they are, anything to include or avoid…"
          className="block max-h-[50vh] min-h-[6.5rem] w-full resize-none bg-transparent px-5 pt-5 text-[0.95rem] leading-relaxed outline-none placeholder:text-muted/70 disabled:opacity-60"
        />

        {files.length > 0 && (
          <ul className="flex flex-wrap gap-2 px-4 pb-1 pt-3" aria-label="Attached documents">
            {files.map((f, i) => <FileChip key={`${f.name}-${i}`} file={f} onRemove={busy ? undefined : () => setFiles(files.filter((_, j) => j !== i))} />)}
          </ul>
        )}

        <div className="flex items-center gap-2 px-3 pb-3 pt-2">
          <button
            type="button"
            onClick={() => picker.current?.click()}
            disabled={!!busy || files.length >= MAX_FILES}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-muted hover:bg-paper hover:text-ink disabled:opacity-50"
          >
            <Paperclip />
            Attach
          </button>
          <input ref={picker} type="file" multiple accept={ACCEPT} className="sr-only" tabIndex={-1} onChange={(e) => { attach([...(e.target.files ?? [])]); e.target.value = ""; }} />
          <span className="hidden truncate text-xs text-muted sm:inline">
            {libraryCount > 0 ? `+ ${libraryCount} from your document library` : "PDF, Word, PowerPoint, Excel, text · up to 4 MB"}
          </span>
          <button
            type="button"
            onClick={() => void send()}
            disabled={!canSend}
            aria-label="Start the course"
            className="ml-auto grid size-9 place-items-center rounded-lg bg-red-strong text-white transition-opacity hover:bg-red-press disabled:opacity-30"
          >
            {busy ? (
              <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
            )}
          </button>
        </div>
      </div>

      <div className="mt-3 min-h-5 px-1 text-xs" aria-live="polite">
        {busy ? <p className="font-semibold text-ink">{busy}</p>
          : error ? (
            <p role="alert" className="font-semibold text-error">
              {error}
              {started && <a href={started} className="ml-2 whitespace-nowrap text-ink underline underline-offset-2">Open the course →</a>}
            </p>
          )
          : <p className="text-muted">Enter to send · Shift + Enter for a new line. You&apos;ll check the outline before anything is produced.</p>}
      </div>

      {!text && !busy && (
        <div className="mt-6">
          <p className="px-1 text-xs font-semibold text-muted">Try one of these</p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-3">
            {IDEAS.map((idea) => (
              <li key={idea}>
                <button
                  type="button"
                  onClick={() => { setText(idea); box.current?.focus(); }}
                  className="h-full w-full rounded-xl border border-line/25 bg-white/60 p-3 text-left text-[0.8rem] leading-snug text-ink/80 transition-colors hover:border-line/60 hover:bg-white hover:text-ink"
                >
                  {idea}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
