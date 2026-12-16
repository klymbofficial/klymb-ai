import clsx from "clsx";
import Link from "next/link";
import { personHref } from "@/lib/person-href";
import { daysSince, standingLabel, type LearnerRow, type Standing } from "@/lib/learner-standing";

const TONE: Record<Standing, string> = {
  "on-track": "bg-[#e6f4ea] text-[#1e6b34]",
  behind: "bg-red/10 text-red-deep",
  stopped: "bg-red-deep text-white",
  finished: "bg-ink text-paper",
  "not-started": "bg-surface text-muted",
};

const date = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "2-digit" });

export function StandingChip({ s }: { s: Standing }) {
  return <span className={clsx("inline-block whitespace-nowrap px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider", TONE[s])}>{standingLabel(s)}</span>;
}

export function Progress({ r }: { r: LearnerRow }) {
  // The All-Access subscription has nothing of its own to finish.
  if (!r.total) return <span className="text-sm font-bold">All courses</span>;
  const pct = r.total ? Math.min(100, Math.round((100 * r.done) / r.total)) : 0;
  return (
    <span className="flex flex-col gap-1">
      <span className="nums text-sm font-bold">
        {r.day !== null && r.unit !== "days" ? `Day ${r.day} · ` : ""}{r.done}<span className="text-muted">/{r.total} {r.unit}</span>
      </span>
      <span className="block h-1.5 w-28 bg-line" aria-hidden="true"><span className="block h-full bg-ink" style={{ width: `${pct}%` }} /></span>
    </span>
  );
}

export function LastActive({ at }: { at: string | null }) {
  const idle = daysSince(at);
  if (!at || idle === null) return <span className="text-muted">Never</span>;
  return (
    <span className="flex flex-col">
      <span>{date(at)}</span>
      <span className={clsx("text-xs", idle > 7 ? "font-bold text-red-deep" : "text-muted")}>{idle === 0 ? "today" : idle === 1 ? "1 day ago" : `${idle} days ago`}</span>
    </span>
  );
}

/** Admin › Learners & progress: one row per person per course. */
export function LearnerRows({ rows, counts }: { rows: LearnerRow[]; counts: Record<string, number> }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[980px] text-left text-sm">
        <thead className="sticky top-0 z-10 bg-ink text-paper">
          <tr>
            {["Learner", "Course", "Progress", "Standing", "Last active", "Enrolled"].map((h) => (
              <th key={h} scope="col" className="p-3 text-xs font-extrabold uppercase tracking-[0.1em]">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const more = (counts[r.email] ?? 1) - 1;
            return (
              <tr key={r.key} className={clsx("border-t border-line align-top", i % 2 && "bg-surface/60")}>
                <th scope="row" className="max-w-[16rem] p-3 font-bold break-words">
                  <Link href={personHref(r.email)} className="underline underline-offset-2 hover:text-red-deep">{r.name ?? r.email}</Link>
                  {r.name && <span className="block text-xs font-normal text-muted">{r.email}</span>}
                  {r.phone && <span className="block text-xs font-normal text-muted">{r.phone}</span>}
                </th>
                <td className="p-3">
                  {r.courseName}
                  {more > 0 && <Link href={personHref(r.email)} className="mt-1 block w-fit bg-surface px-1.5 py-0.5 text-[10px] font-bold text-muted hover:text-ink">+{more} more course{more > 1 ? "s" : ""}</Link>}
                </td>
                <td className="p-3"><Progress r={r} /></td>
                <td className="p-3">
                  <StandingChip s={r.standing} />
                  {r.note && <span className="mt-1 block text-xs text-muted">{r.note}</span>}
                </td>
                <td className="p-3"><LastActive at={r.lastActive} /></td>
                <td className="p-3 text-xs">
                  <span className="block text-sm">{date(r.enrolledAt)}</span>
                  <span className="text-muted">{r.source}{r.coupon ? ` · ${r.coupon}` : ""}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
