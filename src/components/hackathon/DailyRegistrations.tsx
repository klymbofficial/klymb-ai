import type { DailyRegistrations as Day } from "@/lib/admin/hackathon";

const short = (day: string) => new Date(`${day}T00:00:00+05:30`).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });

/** New people per IST day as bars, then a table with teams and the running total, newest first. */
export function DailyRegistrations({ days }: { days: Day[] }) {
  if (days.length === 0) return <p className="text-sm text-muted">No registrations yet.</p>;
  const max = Math.max(1, ...days.map((d) => d.people));
  const today = days[days.length - 1];
  const last7 = days.slice(-7).reduce((n, d) => n + d.people, 0);
  const best = days.reduce((a, b) => (b.people > a.people ? b : a));

  return (
    <div>
      <p className="mb-4 text-sm text-muted">
        Today <span className="font-bold text-ink">{today.people}</span> · last 7 days <span className="font-bold text-ink">{last7}</span> · best day <span className="font-bold text-ink">{best.people}</span> on {short(best.day)}
      </p>
      <div className="overflow-x-auto">
        <div className="flex h-44 min-w-full items-end gap-1" style={{ width: Math.max(days.length * 22, 100) }} role="img" aria-label={`New people per day, ${days.length} days`}>
          {days.map((d) => (
            <div key={d.day} className="group relative flex h-full flex-1 flex-col items-center justify-end" title={`${short(d.day)}: ${d.people} people, ${d.teams} teams`}>
              {d.people > 0 && <span className="mb-1 text-[10px] font-bold nums text-muted">{d.people}</span>}
              <div className="w-full rounded-t bg-red/80 group-hover:bg-red" style={{ height: `${(d.people / max) * 85}%`, minHeight: d.people ? 3 : 0 }} />
            </div>
          ))}
        </div>
        <div className="flex min-w-full gap-1 border-t border-line/30 pt-1" style={{ width: Math.max(days.length * 22, 100) }}>
          {days.map((d, i) => (
            <span key={d.day} className="flex-1 text-center text-[10px] text-muted">{i % Math.ceil(days.length / 10) === 0 || i === days.length - 1 ? short(d.day) : ""}</span>
          ))}
        </div>
      </div>

      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-bold">Day-by-day table</summary>
        <div className="mt-3 max-h-80 overflow-auto">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead className="sticky top-0 border-b border-line/30 bg-card text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="py-2 pr-4 font-bold">Date (IST)</th>
                <th className="py-2 pr-4 text-right font-bold">New people</th>
                <th className="py-2 pr-4 text-right font-bold">New teams</th>
                <th className="py-2 text-right font-bold">Total people</th>
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map((d) => (
                <tr key={d.day} className="border-b border-line/20">
                  <td className="py-2 pr-4">{short(d.day)}</td>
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
