"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  approveAction, assessAction, outlineAction, removeCourseAction, saveOutlineAction,
} from "@/app/org/[slug]/(workspace)/learning/custom/actions";
import { BTN_PRIMARY, BTN_SECONDARY, PANEL } from "@/components/company/HiringParts";
import { FIELD } from "@/components/custom-course/Parts";
import { parseOutline } from "@/lib/custom-course/rules";

function ErrorLine({ text }: { text: string | null }) {
  return text ? <p role="alert" className="rounded-md bg-error-tint px-3 py-2 text-sm font-semibold text-error">{text}</p> : null;
}

/** The outline, as lesson cards; editable as Markdown until it is approved. */
export function OutlinePanel({ slug, id, outline, gaps, editable, approved }: { slug: string; id: string; outline: string; gaps: string[]; editable: boolean; approved: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(outline);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<"approve" | "regenerate" | null>(null);
  const [pending, start] = useTransition();
  const parsed = parseOutline(editing ? draft : outline);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, after?: () => void) =>
    start(async () => {
      setError(null);
      const r = await fn();
      if (!r.ok) setError(r.error ?? "Something went wrong.");
      else { after?.(); router.refresh(); }
    });

  return (
    <section className={PANEL} aria-labelledby="outline-title">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/20 px-5 py-4 sm:px-6">
        <div>
          <h2 id="outline-title" className="text-base font-semibold">Outline</h2>
          <p className="text-sm text-muted">{parsed ? `${parsed.lessons.length} video${parsed.lessons.length === 1 ? "" : "s"}` : "No lessons found"}{approved ? " · approved" : " · check it before production starts"}</p>
        </div>
        {editable && !approved && !editing && (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { setDraft(outline); setEditing(true); }} className={BTN_SECONDARY}>Edit</button>
            <button type="button" onClick={() => setConfirm("regenerate")} className={BTN_SECONDARY}>Regenerate</button>
            <button type="button" onClick={() => setConfirm("approve")} className={BTN_PRIMARY}>Approve and start production</button>
          </div>
        )}
      </div>

      {confirm && (
        <div role="alertdialog" aria-labelledby="confirm-title" className="border-b border-line/20 bg-[#fdf1e7] px-5 py-4 sm:px-6">
          <p id="confirm-title" className="text-sm font-semibold text-[#6b3300]">
            {confirm === "approve"
              ? "Approve this outline? Klymb starts producing the videos, and the brief, documents and outline can no longer change."
              : "Design a new outline from the brief and documents? This one, including your edits, will be replaced."}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => (confirm === "approve" ? approveAction(slug, id) : outlineAction(slug, id)), () => setConfirm(null))}
              className={BTN_PRIMARY}
            >
              {confirm === "approve" ? "Yes, approve" : "Yes, regenerate"}
            </button>
            <button type="button" onClick={() => setConfirm(null)} className={BTN_SECONDARY}>Cancel</button>
          </div>
        </div>
      )}

      <div className="px-5 py-5 sm:px-6">
        <ErrorLine text={error} />
        {gaps.length > 0 && !approved && (
          <div className="mb-5 rounded-md border border-[#6b3300]/20 bg-[#fdf1e7] px-4 py-3">
            <p className="text-sm font-bold text-[#6b3300]">Not covered by your documents</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-[#6b3300]">
              {gaps.map((g) => <li key={g}>{g}</li>)}
            </ul>
            <p className="mt-2 text-xs text-[#6b3300]/80">These will be taught as general good practice. Add a document and regenerate if they should follow your own rules.</p>
          </div>
        )}

        {editing ? (
          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <label htmlFor="outline-md" className="mb-1.5 block text-sm font-semibold">Markdown</label>
              <textarea id="outline-md" value={draft} onChange={(e) => setDraft(e.target.value)} rows={24} className={`${FIELD} font-mono text-xs leading-relaxed`} spellCheck />
              <p className="mt-1 text-xs text-muted">Each video starts with &ldquo;## &rdquo;. Under it: Objective:, Covers:, Key facts: (a list) and Sources:.</p>
              <div className="mt-3 flex gap-2">
                <button type="button" disabled={pending} onClick={() => run(() => saveOutlineAction(slug, id, draft), () => setEditing(false))} className={BTN_PRIMARY}>Save outline</button>
                <button type="button" onClick={() => setEditing(false)} className={BTN_SECONDARY}>Cancel</button>
              </div>
            </div>
            <div className="min-w-0">
              <p className="mb-1.5 text-sm font-semibold">Preview</p>
              {parsed ? <Lessons lessons={parsed.lessons} /> : <p className="text-sm text-error">No lessons found. Start each one with &ldquo;## &rdquo;.</p>}
            </div>
          </div>
        ) : parsed ? (
          <Lessons lessons={parsed.lessons} />
        ) : (
          <p className="text-sm text-muted">The outline has no lessons yet.</p>
        )}
      </div>
    </section>
  );
}

function Lessons({ lessons }: { lessons: NonNullable<ReturnType<typeof parseOutline>>["lessons"] }) {
  return (
    <ol className="space-y-3">
      {lessons.map((l, i) => (
        <li key={i} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3 rounded-md border border-line/20 p-4">
          <span className="grid size-7 place-items-center rounded-full bg-ink text-xs font-bold tabular-nums text-paper">{i + 1}</span>
          <div className="min-w-0">
            <p className="font-semibold">{l.title}</p>
            {l.objective && <p className="mt-1 text-sm"><span className="font-semibold">Objective: </span>{l.objective}</p>}
            {l.covers && <p className="mt-1 text-sm text-muted">{l.covers}</p>}
            {l.facts.length > 0 && (
              <ul className="mt-2.5 space-y-1 border-l-2 border-line/30 pl-3 text-sm">
                {l.facts.map((f, j) => <li key={j}>{f}</li>)}
              </ul>
            )}
            {l.sources.length > 0 && (
              <p className="mt-2.5 flex flex-wrap gap-1.5">
                {l.sources.map((s) => <span key={s} className="rounded bg-surface px-2 py-0.5 text-xs">{s}</span>)}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** The draft's next step: design the outline. */
export function DesignOutline({ slug, id, hasDocs, retry }: { slug: string; id: string; hasDocs: boolean; retry?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={pending}
        onClick={() => start(async () => { const r = await outlineAction(slug, id); if (!r.ok) setError(r.error); router.refresh(); })}
        className={BTN_PRIMARY}
      >
        {pending ? "Starting…" : retry ? "Try again" : "Design the outline"}
      </button>
      {!hasDocs && <p className="text-xs text-muted">No documents yet: the outline will teach general good practice only.</p>}
      <ErrorLine text={error} />
    </div>
  );
}

export function RemoveCourse({ slug, id }: { slug: string; id: string }) {
  const router = useRouter();
  const [sure, setSure] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  if (!sure) return <button type="button" onClick={() => setSure(true)} className="text-sm font-semibold text-muted underline-offset-4 hover:text-error hover:underline">Remove this course</button>;
  return (
    <div className="space-y-2">
      <p className="text-sm">Remove this course and its documents? This can&apos;t be undone.</p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => start(async () => { const r = await removeCourseAction(slug, id); if (r.ok) router.push(`/org/${slug}/learning/custom`); else setError(r.error); })}
          className="inline-flex min-h-10 items-center rounded-md border-2 border-error bg-error px-4 text-sm font-bold text-white hover:opacity-90"
        >
          Remove
        </button>
        <button type="button" onClick={() => setSure(false)} className={BTN_SECONDARY}>Keep it</button>
      </div>
      <ErrorLine text={error} />
    </div>
  );
}

export function RewriteAssessments({ slug, id }: { slug: string; id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [note, setNote] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={pending}
        onClick={() => start(async () => { const r = await assessAction(slug, id, true); setNote(r.ok ? "Writing new questions — this takes a minute or two." : r.error); router.refresh(); })}
        className={BTN_SECONDARY}
      >
        Write questions again
      </button>
      {note && <p role="status" className="text-sm text-muted">{note}</p>}
    </div>
  );
}
