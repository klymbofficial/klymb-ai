"use client";

import { useState } from "react";
import { removeLearner, setLearnerStatus, type LearnerStatus } from "@/app/admin/learner-actions";
import type { LearnerProgress } from "@/lib/admin/data";

const STATUSES: LearnerStatus[] = ["active", "paused", "withdrawn", "completed"];

/** A track or Claude bootcamp seat: change its status, or delete it after typing the email. */
export function SeatActions({ learner }: { learner: Pick<LearnerProgress, "id" | "name" | "email" | "status"> }) {
  const [status, setStatus] = useState<string>(learner.status);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const [removed, setRemoved] = useState(false);

  if (removed) return <span className="text-xs font-bold text-muted">Removed</span>;

  return (
    <span className="flex flex-col items-start gap-2">
      <label className="sr-only" htmlFor={`status-${learner.id}`}>Status for {learner.name}</label>
      <select
        id={`status-${learner.id}`}
        value={status}
        disabled={busy}
        onChange={async (e) => {
          const next = e.target.value as LearnerStatus;
          setStatus(next);
          setBusy(true);
          setError("");
          const result = await setLearnerStatus(learner.id, next);
          setBusy(false);
          if (!result.ok) {
            setStatus(learner.status);
            setError(result.message);
          }
        }}
        className="rounded-md border border-line/40 bg-card px-2 py-1 text-xs font-bold focus:border-ink focus:outline-none"
      >
        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>

      {confirming ? (
        <span className="flex flex-col gap-1">
          <label htmlFor={`confirm-${learner.id}`} className="text-xs font-bold text-red-deep">
            Type {learner.email} to delete permanently
          </label>
          <input
            id={`confirm-${learner.id}`} value={typed} onChange={(e) => setTyped(e.target.value)}
            autoComplete="off" spellCheck={false}
            className="w-48 border-2 border-red-deep bg-white px-2 py-1 text-xs focus:outline-none"
          />
          <span className="flex gap-2">
            <button
              type="button" disabled={busy}
              onClick={async () => {
                setBusy(true);
                setError("");
                const result = await removeLearner(learner.id, typed);
                setBusy(false);
                if (result.ok) setRemoved(true);
                else setError(result.message);
              }}
              className="border-2 border-red-deep bg-red-deep px-2 py-1 text-xs font-bold uppercase tracking-wider text-white disabled:opacity-50"
            >
              {busy ? "Deleting…" : "Delete"}
            </button>
            <button
              type="button" onClick={() => { setConfirming(false); setTyped(""); setError(""); }}
              className="rounded-md border border-line/50 px-2 py-1 text-xs font-bold"
            >
              Cancel
            </button>
          </span>
        </span>
      ) : (
        <button
          type="button" onClick={() => setConfirming(true)}
          className="text-xs font-bold uppercase tracking-wider text-muted underline underline-offset-2 hover:text-red-deep"
        >
          Remove…
        </button>
      )}

      {error && <span role="alert" className="max-w-[12rem] text-xs font-semibold text-error">{error}</span>}
    </span>
  );
}
