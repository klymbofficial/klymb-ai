import Link from "next/link";
import { PageTitle } from "@/components/admin/PageTitle";
import { StatTile } from "@/components/admin/StatTile";
import { SalesSheet } from "@/components/admin/sales/SalesSheet";
import { RepTabs } from "@/components/admin/sales/SalesTabs";
import { requireSalesUser } from "@/lib/admin/auth";
import { getLeads } from "@/lib/admin/sales";
import { getMyDay } from "@/lib/admin/sales-today";
import { monthLabel } from "@/lib/internship";
import { istToday } from "@/lib/sales";
import { targetPace } from "@/lib/sales-team";

/** A bar that fills towards a target; full and green once it's met. */
function Progress({ done, of, label }: { done: number; of: number; label: string }) {
  const met = done >= of;
  return (
    <div className="mt-3 h-2.5 w-full bg-surface" role="img" aria-label={label}>
      <div className={`h-full ${met ? "bg-emerald-700" : "bg-ink"}`} style={{ width: `${Math.min(100, (done / of) * 100)}%` }} />
    </div>
  );
}

/**
 * An intern's day: today's targets (outreach, sign-ups, and the monthly target
 * an owner set), then their follow-ups, overdue first and then due today.
 */
export default async function RepTodayPage() {
  const user = await requireSalesUser();
  const today = istToday();
  const [rows, day] = await Promise.all([getLeads({ due: true }), getMyDay()]);
  const first = (user.name ?? "").split(" ")[0];
  const overdue = rows.filter((r) => r.next_follow_up !== null && r.next_follow_up < today);
  const dueToday = rows.filter((r) => r.next_follow_up === today);
  const pace = day ? targetPace(day.signedInMonth, day.monthTarget, day.dayOfMonth, day.daysInMonth) : null;
  const month = day ? monthLabel(day.month.slice(0, 7)) : "";

  return (
    <>
      <PageTitle
        eyebrow="Today"
        title={first ? `Hi ${first}, here's your day` : "Your day"}
        intro="Your targets for today, then your follow-ups. Tap WhatsApp or Call (it's logged for you). After a call, pick how it went and the next date is set."
      />
      <RepTabs current="today" />

      {day && (
        <section aria-labelledby="targets" className="mb-6">
          <h2 id="targets" className="sr-only">Today&apos;s targets</h2>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="card p-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">Outreach today</p>
              <p className="display nums mt-1 text-4xl">
                {day.outreach}
                {day.dailyOutreach !== null && <span className="text-xl text-muted"> / {day.dailyOutreach}</span>}
              </p>
              {day.dailyOutreach !== null ? (
                <>
                  <Progress done={day.outreach} of={day.dailyOutreach} label={`${day.outreach} of ${day.dailyOutreach} messages and calls`} />
                  <p className={`mt-2 text-xs font-semibold ${day.outreach >= day.dailyOutreach ? "text-emerald-800" : "text-muted"}`}>
                    {day.outreach >= day.dailyOutreach ? "Daily target met." : `${day.dailyOutreach - day.outreach} more messages or calls to go.`}
                  </p>
                </>
              ) : <p className="mt-2 text-xs text-muted">Messages and calls today. No daily target set yet.</p>}
            </div>

            <div className="card p-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">Sign-ups today</p>
              <p className="display nums mt-1 text-4xl">
                {day.signedToday}
                {day.signupsNeeded !== null && <span className="text-xl text-muted"> / {day.signupsNeeded}</span>}
              </p>
              {day.signupsNeeded !== null ? (
                day.signupsNeeded === 0
                  ? <p className="mt-2 text-xs font-semibold text-emerald-800">Monthly target already met. Anything more is a bonus.</p>
                  : (
                    <>
                      <Progress done={day.signedToday} of={day.signupsNeeded} label={`${day.signedToday} of ${day.signupsNeeded} sign-ups today`} />
                      <p className={`mt-2 text-xs font-semibold ${day.signedToday >= day.signupsNeeded ? "text-emerald-800" : "text-muted"}`}>
                        {day.signedToday >= day.signupsNeeded ? "Today's sign-ups done." : "What you need today to stay on your monthly target."}
                      </p>
                    </>
                  )
              ) : <p className="mt-2 text-xs text-muted">Leads you moved to Signed today.</p>}
            </div>

            <div className="card p-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">Monthly target · {month}</p>
              {pace ? (
                <>
                  <p className="display nums mt-1 text-4xl">{day.signedInMonth}<span className="text-xl text-muted"> / {pace.target} signed</span></p>
                  <Progress done={day.signedInMonth} of={pace.target} label={`${day.signedInMonth} of ${pace.target} signed this month`} />
                  <p className={`mt-2 text-xs font-semibold ${pace.done || pace.onPace ? "text-emerald-800" : "text-red-deep"}`}>
                    {pace.done ? "Target met." : pace.onPace ? `On pace: ${pace.expected} expected by now.` : `Behind: ${pace.expected} expected by now.`}
                    {" "}{day.daysInMonth - day.dayOfMonth} days left after today.
                  </p>
                </>
              ) : (
                <>
                  <p className="display nums mt-1 text-4xl">{day.signedInMonth}<span className="text-xl text-muted"> signed</span></p>
                  <p className="mt-2 text-xs text-muted">No monthly target set yet.</p>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="follow-ups">
        <h2 id="follow-ups" className="display mb-3 text-2xl">Follow-ups</h2>
        <div className="mb-4 grid grid-cols-3 gap-3">
          <StatTile label="Overdue" value={overdue.length} hint="Missed their date" tone={overdue.length ? "red" : "muted"} />
          <StatTile label="Due today" value={dueToday.length} hint="Reach them today" />
          <StatTile label="Done today" value={day?.followedUp ?? 0} hint="Leads you reached again" tone="ink" />
        </div>

        {rows.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="display text-2xl">Nothing due right now</p>
            <p className="mt-2 text-sm text-muted">Open <Link href="/sales/list" className="font-bold underline">My leads</Link> to reach out to someone new.</p>
          </div>
        ) : (
          <>
            {overdue.length > 0 && (
              <div className="mb-6">
                <h3 className="mb-2 text-sm font-extrabold uppercase tracking-[0.14em] text-error">Overdue · {overdue.length}</h3>
                <SalesSheet rows={overdue} today={today} owners={[]} base="/sales" canAssign={false} quickAdd={false} />
              </div>
            )}
            {dueToday.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-extrabold uppercase tracking-[0.14em] text-muted">Due today · {dueToday.length}</h3>
                <SalesSheet rows={dueToday} today={today} owners={[]} base="/sales" canAssign={false} quickAdd={false} />
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
