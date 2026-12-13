"use client";

import clsx from "clsx";
import { useState, useTransition } from "react";
import { resetEmployeeProgress, type ResetResult } from "@/app/org/[slug]/(workspace)/learning/reset-actions";
import { BTN_SECONDARY } from "@/components/company/HiringParts";
import { Overlay } from "@/components/company/Overlay";
import type { PersonDetail } from "@/lib/company/person-detail";
import type { ResetWhat } from "@/lib/company/progress-reset-rules";

/**
 * "Reset progress" in an admin's person panel (user, 13 Dec): choose the
 * whole course, only the final's tries, or some lessons or days, then confirm.
 * The records are deleted, so the dialog says what goes and that it can't be
 * undone, and warns when the person also bought the course themselves.
 */
export function ResetProgress({ slug, course, courseTitle, email, name, ownAccess, detail, disabled, onDone }: {
  slug: string; course: string; courseTitle: string; email: string; name: string; ownAccess: boolean;
  detail: PersonDetail | null; disabled: boolean; onDone: (r: ResetResult) => void;
}) {
  const [open, setOpen] = useState(false);
  const [what, setWhat] = useState<ResetWhat>("all");
  const [ids, setIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const unit = detail?.unit ?? "lesson";
  const touched = detail?.units.filter((u) => u.state !== "todo") ?? [];
  const finalTries = detail?.final?.attempts.length ?? 0;
  const nothing = !touched.length && !finalTries;
  const ready = what !== "units" || ids.length > 0;

  const choices: { key: ResetWhat; label: string; note: string; off?: boolean }[] = [
    {
      key: "all", label: "Whole course",
      note: `Every ${unit} they've done${detail?.final ? ", every final try, and their certificate is revoked" : unit === "day" ? " and every video watched. Their GitHub repository stays connected" : ""}.`,
    },
    ...(detail?.final ? [{ key: "final" as const, label: "Final assessment tries only", note: `Gives back all ${detail.final.tries} tries. Lessons stay done; their certificate is revoked.`, off: !finalTries }] : []),
    { key: "units", label: unit === "day" ? "Choose days" : "Choose lessons", note: unit === "day" ? "Their checks and video for the days you tick." : "Their quiz results for the lessons you tick. Their certificate stays.", off: !touched.length },
  ];

  const submit = () => {
    setError(null);
    start(async () => {
      const r = await resetEmployeeProgress(slug, course, email, { what, ids });
      if (r.ok) { setOpen(false); onDone(r); } else setError(r.message);
    });
  };

  return (
    <>
      <button type="button" disabled={disabled || !detail || nothing} title={nothing ? "Nothing to reset yet" : undefined} onClick={() => { setWhat("all"); setIds([]); setError(null); setOpen(true); }} className={BTN_SECONDARY}>
        Reset progress
      </button>
      <Overlay
        open={open}
        onClose={() => !pending && setOpen(false)}
        title={`Reset ${name}'s progress`}
        description={courseTitle}
        role="alertdialog"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" data-autofocus onClick={() => setOpen(false)} disabled={pending} className={BTN_SECONDARY}>Cancel</button>
            <button type="button" onClick={submit} disabled={pending || !ready} className="inline-flex min-h-10 items-center justify-center rounded-md border-2 border-error bg-error px-4 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50">
              {pending ? "Deleting…" : "Delete progress"}
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-semibold">What to reset</legend>
            {choices.map((c) => (
              <label key={c.key} className={clsx("flex cursor-pointer gap-3 rounded-md border p-3", what === c.key ? "border-[#1f4fd1] bg-[#eef2fd]" : "border-line/40", c.off && "cursor-not-allowed opacity-50")}>
                <input type="radio" name="reset-what" value={c.key} checked={what === c.key} disabled={c.off} onChange={() => setWhat(c.key)} className="mt-1 accent-[#1f4fd1]" />
                <span>
                  <span className="block text-sm font-semibold">{c.label}</span>
                  <span className="block text-xs text-muted">{c.note}</span>
                </span>
              </label>
            ))}
          </fieldset>

          {what === "units" && (
            <fieldset className="max-h-64 overflow-y-auto rounded-md border border-line/40">
              <legend className="sr-only">{unit === "day" ? "Days" : "Lessons"} to reset</legend>
              <label className="flex items-center gap-3 border-b border-line/20 bg-paper px-3 py-2 text-xs font-semibold">
                <input type="checkbox" checked={ids.length === touched.length} onChange={(e) => setIds(e.target.checked ? touched.map((u) => u.id) : [])} className="accent-[#1f4fd1]" />
                All {touched.length} with progress
              </label>
              {touched.map((u) => (
                <label key={u.id} className="flex items-center gap-3 border-b border-line/15 px-3 py-2 text-sm last:border-0">
                  <input type="checkbox" checked={ids.includes(u.id)} onChange={(e) => setIds(e.target.checked ? [...ids, u.id] : ids.filter((x) => x !== u.id))} className="accent-[#1f4fd1]" />
                  <span className="min-w-0 flex-1 truncate">{unit === "day" ? "Day" : "Lesson"} {u.no}: {u.title}</span>
                  <span className={clsx("shrink-0 text-xs", u.state === "done" ? "text-[#14532d]" : "text-[#6b3300]")}>{u.state === "done" ? (unit === "day" ? "Complete" : "Passed") : unit === "day" ? "Started" : "Tried"}</span>
                </label>
              ))}
            </fieldset>
          )}

          <div role="note" className="rounded-md bg-error-tint px-4 py-3 text-sm text-error">
            <strong>This deletes the records and can&apos;t be undone.</strong> {name} starts {what === "all" ? "the course" : "these"} again. They aren&apos;t emailed.
            {ownAccess && course === "system-design" && <span className="mt-1 block font-semibold">{name} also bought System Design themselves: their own course on Klymb.ai is reset too.</span>}
          </div>
          {error && <p role="alert" className="text-sm font-semibold text-error">{error}</p>}
        </div>
      </Overlay>
    </>
  );
}
