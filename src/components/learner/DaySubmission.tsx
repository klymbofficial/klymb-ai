"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { submitDay } from "@/app/(learn)/learn/actions";
import { track } from "@/lib/analytics";
import Link from "next/link";
import { learnerButton } from "@/components/learner/learner-ui";
import type { Submission } from "@/lib/learner/data";
import { Celebrate } from "./Celebrate";
import { submitOrQueue } from "@/lib/offlineQueue";

export function DaySubmission({
  day, checklist, submission, needsLinkedinPost, nextDay, trackSlug,
}: { day: number; checklist?: string[]; submission: Submission | null; needsLinkedinPost?: boolean; nextDay?: number; trackSlug: string }) {
  const [saved, setSaved] = useState(!!submission);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [burst, setBurst] = useState(0);
  const [queued, setQueued] = useState(false);
  const [checked, setChecked] = useState<boolean[]>(() => (checklist ?? []).map(() => false));

  async function onSubmit(formData: FormData) {
    setError("");
    setPending(true);
    const result = await submitOrQueue(day, formData, submitDay);
    setQueued("queued" in result && !!result.queued);
    setPending(false);
    if (result.ok) {
      setSaved(true);
      setBurst((b) => b + 1);
      track("day_submit", { day, updated: !!submission });
    }
    else setError(result.message);
  }

  return (
    <div className="flex flex-1 flex-col">
      {checklist && (
        <fieldset className="mb-6">
          <legend className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">Before you submit</legend>
          <ul className="mt-3 space-y-2">
            {checklist.map((c, i) => (
              <li key={c} className="flex items-start gap-3">
                <input
                  id={`check-${day}-${i}`} type="checkbox" className="mt-1 size-4 accent-red-strong"
                  checked={checked[i]}
                  onChange={(e) => setChecked((prev) => prev.map((v, j) => (j === i ? e.target.checked : v)))}
                />
                <label htmlFor={`check-${day}-${i}`} className="text-sm">{c}</label>
              </li>
            ))}
          </ul>
        </fieldset>
      )}

      {/* onSubmit, not `action`: React resets a form after its action runs, which
          wiped the link, note and answers (Q boxes join via form=) whenever a
          submit was refused. Here nothing is reset, so a learner fixes the one
          thing the error names and sends again. */}
      <form
        id={`day-form-${day}`}
        onSubmit={(e) => {
          e.preventDefault();
          if (!pending) void onSubmit(new FormData(e.currentTarget));
        }}
        className="flex flex-1 flex-col gap-5"
      >
        {/* Which of their tracks this day belongs to; it travels with a queued offline submit too. */}
        <input type="hidden" name="track" value={trackSlug} />
        <div>
          <label htmlFor={`url-${day}`} className="block text-[15px] font-semibold">Link to today&apos;s work</label>
          <p className="mt-1 text-xs text-muted">A file, folder or commit in your own GitHub repository, not the repository home. Each day needs its own link.</p>
          <input
            id={`url-${day}`} name="deliverable_url" type="url" inputMode="url" spellCheck={false}
            defaultValue={submission?.deliverable_url ?? ""}
            required placeholder="https://github.com/your-name/your-repo/blob/main/day-05/..."
            className="mt-2 block w-full rounded-md border border-line/40 bg-card px-3 py-2.5 text-sm transition-[border-color,box-shadow] duration-200 placeholder:text-muted/70 hover:border-line/70 focus:border-ink/60 focus:ring-4 focus:ring-ink/5 focus:outline-none"
          />
        </div>
        {needsLinkedinPost && (
          <div>
            <label htmlFor={`li-${day}`} className="block text-[15px] font-semibold">Your LinkedIn post</label>
            <p className="mt-1 text-xs text-muted">
              Post about a decision you made this week and what you would do differently. Open the post, choose
              “Copy link to post”, and paste it here (a short lnkd.in link works too). It must be from your own profile.
            </p>
            <input
              id={`li-${day}`} name="linkedin_post_url" type="url" inputMode="url" spellCheck={false}
              defaultValue={submission?.linkedin_post_url ?? ""}
              placeholder="https://www.linkedin.com/posts/yourname_…"
              className="mt-2 block w-full rounded-md border border-line/40 bg-card px-3 py-2.5 text-sm transition-[border-color,box-shadow] duration-200 placeholder:text-muted/70 hover:border-line/70 focus:border-ink/60 focus:ring-4 focus:ring-ink/5 focus:outline-none"
            />
          </div>
        )}
        <div>
          <label htmlFor={`note-${day}`} className="block text-[15px] font-semibold">What you did, and why</label>
          <textarea
            id={`note-${day}`} name="note" rows={3} defaultValue={submission?.note ?? ""}
            placeholder="Your approach, the call you made, and what you would change..."
            className="mt-2 block w-full rounded-md border border-line/40 bg-card px-3 py-2.5 text-sm transition-[border-color,box-shadow] duration-200 placeholder:text-muted/70 hover:border-line/70 focus:border-ink/60 focus:ring-4 focus:ring-ink/5 focus:outline-none"
          />
        </div>

        {error && (
          <div role="alert" className="border-2 border-error bg-error-tint p-3 text-sm text-error">
            <p className="font-extrabold">{submission ? "Your changes were not saved" : `Day ${day} was not submitted`}</p>
            <p className="mt-1 font-semibold">{error}</p>
          </div>
        )}

        <div className="mt-auto flex flex-col gap-4">
          <button type="submit" className={learnerButton("primary", "w-full sm:w-auto sm:self-start")} disabled={pending} aria-busy={pending}>
            {pending ? "Saving…" : submission ? "Update submission" : `Submit Day ${day}`}
          </button>
          <AnimatePresence>
            {saved && !pending && (queued || burst > 0) && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="relative flex flex-col gap-3 rounded-lg bg-red-tint p-4"
              >
                <Celebrate burstKey={burst} />
                <p role="status" className="text-sm font-bold text-red-deep">
                  {queued
                    ? "Saved on this device, not sent yet. It sends when you are back online."
                    : nextDay ? `Day ${day} submitted. Day ${nextDay} is open.` : `Day ${day} submitted. That's every day of the track.`}
                </p>
                {/* Somewhere to go: the next day, or back to the track's days once the last one is in. */}
                {!queued && (nextDay
                  ? <Link href={`/learn/tracks/${trackSlug}/day/${nextDay}`} className={learnerButton("primary", "w-full sm:w-auto sm:self-start")}>Start Day {nextDay}</Link>
                  : <Link href={`/learn/tracks/${trackSlug}#your-days`} className={learnerButton("primary", "w-full sm:w-auto sm:self-start")}>Back to your track</Link>)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </form>

      {submission && (
        submission.reviewer_note ? (
          <div className="mt-6 border-l-2 border-red-strong bg-red-tint p-4">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-red-deep">Reviewer feedback</p>
            <p className="mt-1 text-sm">{submission.reviewer_note}</p>
          </div>
        ) : (
          <p className="mt-6 text-sm text-muted">Your submission is saved. Feedback will appear here if a reviewer adds it.</p>
        )
      )}
    </div>
  );
}
