import type { DailyRegistrations as Day } from "@/lib/admin/hackathon";

const short = (day: string) => new Date(`${day}T00:00:00+05:30`).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });

/** One colour per event, in the order the events are given. */
const COLOURS = ["bg-red/85", "bg-ink/70", "bg-amber-500/80", "bg-sky-600/80"];

/**
 * New people per IST day across every hackathon: one bar a day, split by event,
 * then a table with each event, new teams and the running total, newest first.
 */
export function DailyRegistrations({ days, events }: { days: Day[]; events: { id: string; name: string }[] }) {
  if (days.length === 0) return <p className="text-sm text-muted">No registrations yet.</p>;
  const max = Math.max(1, ...days.map((d) => d.people));
  const today = days[days.length - 1];
  const last7 = days.slice(-7).reduce((n, d) => n + d.people, 0);
  const best = days.reduce((a, b) => (b.people > a.people ? b : a));
  const width = Math.max(days.length * 22, 100);
  const totals = events.map((e) => days.reduce((n, d) => n + (d.byEvent[e.id] ?? 0), 0));

  return (
    <div>
      <p className="mb-3 text-sm text-muted">
        Today <span className="font-bold text-ink">{today.people}</span> · last 7 days <span className="font-bold text-ink">{last7}</span> · best day <span className="font-bold text-ink">{best.people}</span> on {short(best.day)} · all time <span className="font-bold text-ink">{today.total}</span>
      </p>
      <ul className="mb-4 flex flex-wrap gap-4 text-xs font-bold">
        {events.map((e, i) => (
          <li key={e.id} className="flex items-center gap-1.5"><span className={`inline-block h-3 w-3 rounded-sm ${COLOURS[i % COLOURS.length]}`} />{e.name} <span className="font-normal text-muted">{totals[i]}</span></li>
        ))}
      </ul>
      <div className="overflow-x-auto">
        <div className="flex h-44 min-w-full items-end gap-1" style={{ width }} role="img" aria-label={`New people per day across ${events.length} hackathons, ${days.length} days`}>
          {days.map((d) => (
            <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end"
              title={`${short(d.day)}: ${events.map((e) => `${e.name} ${d.byEvent[e.id] ?? 0}`).join(", ")} · ${d.teams} new teams`}>
              {d.people > 0 && <span className="mb-1 text-[10px] font-bold nums text-muted">{d.people}</span>}
              <div className="flex w-full flex-col-reverse overflow-hidden rounded-t" style={{ height: `${(d.people / max) * 85}%`, minHeight: d.people ? 3 : 0 }}>
                {events.map((e, i) => {
                  const n = d.byEvent[e.id] ?? 0;
                  return n ? <div key={e.id} className={COLOURS[i % COLOURS.length]} style={{ height: `${(n / d.people) * 100}%` }} /> : null;
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="flex min-w-full gap-1 border-t border-line/30 pt-1" style={{ width }}>
          {days.map((d, i) => (
            <span key={d.day} className="flex-1 text-center text-[10px] text-muted">{i % Math.ceil(days.length / 10) === 0 || i === days.length - 1 ? short(d.day) : ""}</span>
          ))}
        </div>
      </div>

      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-bold">Day-by-day table</summary>
        <div className="mt-3 max-h-80 overflow-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="sticky top-0 border-b border-line/30 bg-card text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="py-2 pr-4 font-bold">Date (IST)</th>
                {events.map((e) => <th key={e.id} className="py-2 pr-4 text-right font-bold">{e.name}</th>)}
                <th className="py-2 pr-4 text-right font-bold">New people</th>
                <th className="py-2 pr-4 text-right font-bold">New teams</th>
                <th className="py-2 text-right font-bold">Total people</th>
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map((d) => (
                <tr key={d.day} className="border-b border-line/20">
                  <td className="py-2 pr-4">{short(d.day)}</td>
                  {events.map((e) => <td key={e.id} className="py-2 pr-4 text-right nums">{d.byEvent[e.id] ?? 0}</td>)}
                  <td className="py-2 pr-4 text-right font-bold nums">{d.people}</td>
                  <td className="py-2 pr-4 text-right nums">{d.teams}</td>
                  <td className="py-2 text-right nums">{d.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
