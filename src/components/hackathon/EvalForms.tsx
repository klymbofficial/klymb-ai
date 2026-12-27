"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { markCheckCase, markRubricCase, runAiReview, runApiCases, uploadHackathonCases, type RunOutcome } from "@/app/admin/hackathon-eval-actions";

/**
 * The evaluation screens' controls (user, 22 Dec): uploading the hidden
 * cases, running a team's API cases, marking judge-run cases, and the AI's
 * draft. Long runs go in batches, with progress, so each server call stays
 * short and a closed tab loses at most one batch.
 */

const BATCH = 3;
const btn = "rounded-md bg-ink px-3 py-2 text-xs font-bold text-paper disabled:opacity-50";
const btnLine = "rounded-md border border-line/50 px-3 py-2 text-xs font-bold disabled:opacity-50";

function Status({ msg }: { msg: { ok: boolean; text: string } | null }) {
  if (!msg) return null;
  return <p role="status" className={`text-xs font-semibold ${msg.ok ? "" : "text-error"}`}>{msg.text}</p>;
}

/** Picks the event's case file from disk and uploads it. The file never leaves this browser except to the server. */
export function CaseUpload({ eventSlug, fileName }: { eventSlug: string; fileName: string }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-bold">
        Case file <span className="font-normal text-muted">(private/hackathon-cases/{fileName})</span>
        <input
          type="file"
          accept="application/json,.json"
          disabled={pending}
          className="mt-1 block text-sm"
          onChange={(e) => {
            const file = e.currentTarget.files?.[0];
            e.currentTarget.value = "";
            if (!file) return;
            if (file.size > 900_000) { setMsg({ ok: false, text: "That file is over 900 KB." }); return; }
            start(async () => {
              const r = await uploadHackathonCases(eventSlug, await file.text());
              setMsg({ ok: r.ok, text: r.message ?? "Saved." });
              if (r.ok) router.refresh();
            });
          }}
        />
      </label>
      {pending && <p className="text-xs text-muted">Uploading…</p>}
      <Status msg={msg} />
    </div>
  );
}

/** Sends a team's cases to its API in batches of three and shows the running total. */
export function ApiRunner({ teamId, cases }: { teamId: string; cases: { id: string; kind: string; done: boolean }[] }) {
  const [log, setLog] = useState<RunOutcome[]>([]);
  const [progress, setProgress] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const run = async (ids: string[]) => {
    if (!ids.length) { setMsg({ ok: true, text: "Nothing to run." }); return; }
    setBusy(true); setMsg(null); setLog([]);
    let n = 0;
    for (let i = 0; i < ids.length; i += BATCH) {
      setProgress(`Running ${Math.min(i + BATCH, ids.length)} of ${ids.length}…`);
      const r = await runApiCases(teamId, ids.slice(i, i + BATCH));
      if (!r.ok) { setMsg({ ok: false, text: r.message }); break; }
      n += r.results.length;
      setLog((l) => [...l, ...r.results]);
    }
    setProgress(null); setBusy(false);
    setMsg((m) => m ?? { ok: true, text: `Ran ${n} case${n === 1 ? "" : "s"}.` });
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn} disabled={busy} onClick={() => run(cases.filter((c) => !c.done).map((c) => c.id))}>Run cases not yet run ({cases.filter((c) => !c.done).length})</button>
        <button type="button" className={btnLine} disabled={busy} onClick={() => run(cases.filter((c) => c.kind === "qualifying").map((c) => c.id))}>Re-run qualifying</button>
        <button type="button" className={btnLine} disabled={busy} onClick={() => run(cases.filter((c) => c.kind === "live").map((c) => c.id))}>Re-run live</button>
        <button type="button" className={btnLine} disabled={busy} onClick={() => run(cases.map((c) => c.id))}>Re-run all</button>
      </div>
      {progress && <p className="text-xs font-semibold" role="status">{progress} Keep this tab open.</p>}
      <Status msg={msg} />
      {log.length > 0 && (
        <p className="text-xs text-muted nums">
          Just now: {log.map((r) => `${r.caseId} ${r.error ? "✗" : Math.round(r.score)}`).join(" · ")}
        </p>
      )}
    </div>
  );
}

/** For the leaderboard: one button that works through every team in turn. */
export function BulkRunner({ teams, label, kind }: { teams: { teamId: string; label: string; caseIds: string[] }[]; label: string; kind: "api" | "ai" }) {
  const [progress, setProgress] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const total = kind === "api" ? teams.reduce((n, t) => n + t.caseIds.length, 0) : teams.length;

  const go = async () => {
    setBusy(true); setErrors([]);
    let done = 0;
    for (const t of teams) {
      if (kind === "ai") {
        setProgress(`AI review ${done + 1} of ${teams.length}: ${t.label}…`);
        const r = await runAiReview(t.teamId);
        if (!r.ok) {
          setErrors((e) => [...e, `${t.label}: ${r.message}`]);
          if (/rate limit|daily limit|OPENROUTER_API_KEY/.test(r.message)) break;
        }
        done += 1;
        continue;
      }
      for (let i = 0; i < t.caseIds.length; i += BATCH) {
        setProgress(`${t.label}: ${done + 1}–${Math.min(done + BATCH, total)} of ${total} cases…`);
        const r = await runApiCases(t.teamId, t.caseIds.slice(i, i + BATCH));
        if (!r.ok) { setErrors((e) => [...e, `${t.label}: ${r.message}`]); break; }
        done += r.results.length;
      }
    }
    setProgress(`Finished ${done} ${kind === "api" ? "cases" : "reviews"}.`);
    setBusy(false);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-1">
      <button type="button" className={btnLine} disabled={busy || total === 0} onClick={go}>{label} ({total})</button>
      {progress && <p role="status" className="text-xs font-semibold">{progress}{busy ? " Keep this tab open." : ""}</p>}
      {errors.map((e, i) => <p key={i} className="text-xs text-error">{e}</p>)}
    </div>
  );
}

/** The case text, with a button that copies it to paste into the team's app. */
export function CopyBlock({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => { void navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }); }}
        className="absolute right-2 top-2 rounded border border-line/50 bg-card px-2 py-0.5 text-xs font-bold"
      >
        {copied ? "Copied" : "Copy"}
      </button>
      <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-md border border-line/30 bg-paper p-3 pr-16 text-xs leading-relaxed">{text}</pre>
    </div>
  );
}

/** One rubric case's marks. */
export function RubricForm({ teamId, caseId, parts, saved }: { teamId: string; caseId: string; parts: { key: string; label: string; max: number }[]; saved: Record<string, unknown> | null }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        start(async () => { const r = await markRubricCase(teamId, caseId, form); setMsg({ ok: r.ok, text: r.message ?? "Saved." }); if (r.ok) router.refresh(); });
      }}
    >
      {parts.map((p) => (
        <label key={p.key} className="text-xs font-bold">
          {p.label} <span className="font-normal text-muted">/{p.max}</span>
          <input name={p.key} type="number" min={0} max={p.max} step={1} required defaultValue={typeof saved?.[p.key] === "number" ? (saved[p.key] as number) : ""} className="mt-1 block w-20 rounded-md border border-line/50 px-2 py-1.5 text-sm" />
        </label>
      ))}
      <label className="min-w-48 flex-1 text-xs font-bold">
        Note <span className="font-normal text-muted">(optional)</span>
        <input name="note" maxLength={300} defaultValue={typeof saved?.note === "string" ? saved.note : ""} className="mt-1 block w-full rounded-md border border-line/50 px-2 py-1.5 text-sm" />
      </label>
      <button type="submit" disabled={pending} className={btn}>{pending ? "Saving…" : saved ? "Update" : "Save"}</button>
      <Status msg={msg} />
    </form>
  );
}

/** One test's pass or fail on each check it covers. */
export function ChecksForm({ teamId, caseId, checks, saved }: { teamId: string; caseId: string; checks: { n: number; label: string }[]; saved: Record<string, unknown> | null }) {
  const [passed, setPassed] = useState<number[]>(checks.filter((c) => saved?.[String(c.n)] === true).map((c) => c.n));
  const [note, setNote] = useState(typeof saved?.note === "string" ? saved.note : "");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => { const r = await markCheckCase(teamId, caseId, passed, note); setMsg({ ok: r.ok, text: r.message ?? "Saved." }); if (r.ok) router.refresh(); });
      }}
    >
      <fieldset className="flex flex-wrap gap-x-5 gap-y-2">
        <legend className="mb-1 text-xs font-bold">Tick each check the workflow passed</legend>
        {checks.map((c) => (
          <label key={c.n} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={passed.includes(c.n)} onChange={(e) => setPassed((p) => (e.target.checked ? [...p, c.n] : p.filter((x) => x !== c.n)))} />
            {c.n}. {c.label}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-48 flex-1 text-xs font-bold">
          Note <span className="font-normal text-muted">(optional)</span>
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} className="mt-1 block w-full rounded-md border border-line/50 px-2 py-1.5 text-sm" />
        </label>
        <button type="submit" disabled={pending} className={btn}>{pending ? "Saving…" : saved ? "Update" : "Save"}</button>
        <Status msg={msg} />
      </div>
    </form>
  );
}

/** Runs (or re-runs) the AI's first read of one entry. */
export function AiReviewButton({ teamId, again }: { teamId: string; again: boolean }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" disabled={pending} className={again ? btnLine : btn} onClick={() => start(async () => { const r = await runAiReview(teamId); setMsg({ ok: r.ok, text: r.message ?? "Done." }); if (r.ok) router.refresh(); })}>
        {pending ? "Reading the repo and asking the model… (up to 2 minutes)" : again ? "Run the AI review again" : "Run the AI review"}
      </button>
      <Status msg={msg} />
    </div>
  );
}
