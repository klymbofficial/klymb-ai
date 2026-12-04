"use client";

import clsx from "clsx";
import Link from "next/link";
import { useState, useTransition } from "react";
import { setAutoEmail, type AutoEmail } from "@/app/org/[slug]/(workspace)/insights/actions";
import { sendUpskillReminder } from "@/app/org/[slug]/(workspace)/learning/actions";
import { resendInvite } from "@/app/org/[slug]/(workspace)/people/actions";
import { Badge, BTN_SECONDARY, OrgPageHead, PANEL } from "@/components/company/HiringParts";
import { BarChart, CHART_COLOR, ChartPanel } from "@/components/company/OrgCharts";
import { EmptyPanel } from "@/components/company/OrgPanels";
import type { CompanyJourneys, WeekCount } from "@/lib/company/insights-data";
import {
  ACTIVE_DAYS, agoWords, atRisk, headline, journeyFunnel, PROBLEM_HINT, PROBLEM_LABEL, teamBreakdown, type Journey,
} from "@/lib/company/journey";

const pct = (n: number, of: number) => (of > 0 ? `${Math.round((n / of) * 100)}%` : "—");
const SHOW_AT_RISK = 12;

/**
 * Insights for a company admin (user, 4 Dec 2026): who has signed in since
 * the welcome email, who is learning, who needs a nudge, how each team is
 * doing, and the two automatic emails. One page, read top to bottom; the
 * only actions are the nudges themselves and the CSV.
 */
export function InsightsView({ slug, data, weekly, now: nowIso }: { slug: string; data: CompanyJourneys; weekly: WeekCount[] | null; now: string }) {
  const now = new Date(nowIso);
  const h = headline(data.people);
  const risky = atRisk(data.people);
  const [allRisk, setAllRisk] = useState(false);
  const base = `/org/${slug}`;

  return (
    <>
      <OrgPageHead
        title="Insights"
        meta={<span className="nums">{h.people} {h.people === 1 ? "person" : "people"} in {data.companyName}</span>}
        actions={h.people > 0 ? <a href={`${base}/insights/export`} download className={BTN_SECONDARY}>Download CSV</a> : undefined}
      />

      {h.people === 0 ? (
        <EmptyPanel title="Nobody to show yet" action={<Link href={`${base}/teams`} className={BTN_SECONDARY}>Add people</Link>}>
          Add people on the Team page. Once they get their welcome email you&apos;ll see who signs in and who starts learning here.
        </EmptyPanel>
      ) : (
        <div className="flex flex-col gap-6">
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Tile label="Signed in" value={pct(h.joined, h.people)} note={`${h.joined} of ${h.people}`} />
            <Tile label="Active this week" value={String(h.activeThisWeek)} note={`in the last ${ACTIVE_DAYS} days`} />
            <Tile label="Completed" value={String(h.completed)} note="every lesson passed" />
            <Tile label="Needs attention" value={String(h.needsAttention)} note={h.needsAttention ? "see the list below" : "nobody right now"} warn={h.needsAttention > 0} />
          </dl>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartPanel title="From invite to finished" note="How many people reached each step.">
              <BarChart
                label="People at each step"
                total={h.people}
                items={journeyFunnel(data.people).map((s, i) => ({ label: s.label, value: s.count, color: [CHART_COLOR.slate, CHART_COLOR.slate, CHART_COLOR.blue, CHART_COLOR.blue, CHART_COLOR.green][i] }))}
              />
            </ChartPanel>
            <ChartPanel title="Active each week" note="People who signed in or worked on an assigned course, Monday to Sunday.">
              {weekly ? <WeekBars weeks={weekly} of={h.people} /> : <p className="text-sm text-muted">This chart can&apos;t be loaded right now.</p>}
            </ChartPanel>
          </div>

          <section aria-labelledby="risk-title" className={PANEL}>
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line/25 px-4 py-3">
              <h2 id="risk-title" className="text-base font-semibold nums">Needs attention ({risky.length})</h2>
              <p className="text-xs text-muted">Most urgent first</p>
            </div>
            {risky.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted">Everyone has signed in and is keeping up.</p>
            ) : (
              <>
                <ul className="divide-y divide-line/15">
                  {(allRisk ? risky : risky.slice(0, SHOW_AT_RISK)).map((p) => <RiskRow key={p.email} slug={slug} person={p} now={now} />)}
                </ul>
                {risky.length > SHOW_AT_RISK && (
                  <button type="button" onClick={() => setAllRisk(!allRisk)} className="w-full border-t border-line/25 px-4 py-2.5 text-sm font-semibold hover:bg-paper">
                    {allRisk ? "Show fewer" : `Show all ${risky.length}`}
                  </button>
                )}
              </>
            )}
          </section>

          <TeamsTable people={data.people} />

          <section aria-labelledby="auto-title" className={clsx(PANEL, "p-5")}>
            <h2 id="auto-title" className="text-base font-semibold">Automatic emails</h2>
            <div className="mt-4 flex flex-col divide-y divide-line/15">
              <AutoToggle slug={slug} which="auto_invite_reminders" on={data.autoReminders} title="Remind people who haven't signed in"
                body="3 days after the invite, and again 3 days later. Each reminder has a fresh setup link. Never more than 2." />
              <AutoToggle slug={slug} which="weekly_summary" on={data.weeklySummary} title="Monday summary for admins"
                body="Every Monday morning: who signed in, who's active and who needs a nudge, emailed to each admin." />
            </div>
          </section>

          <p className="text-xs text-muted">
            We record the days someone signs in or opens the workspace, and their progress in courses your company assigned. Not the pages they visit, how long they stay, or courses they bought themselves.
          </p>
        </div>
      )}
    </>
  );
}

function Tile({ label, value, note, warn }: { label: string; value: string; note: string; warn?: boolean }) {
  return (
    <div className={clsx(PANEL, "p-4", warn && "border-l-4 border-l-red")}>
      <dt className="text-xs font-semibold text-muted">{label}</dt>
      <dd className="mt-1 text-3xl font-bold tabular-nums">{value}</dd>
      <dd className="mt-0.5 text-xs text-muted nums">{note}</dd>
    </div>
  );
}

const weekLabel = (monday: string) => new Date(`${monday}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** One column per week, the count on top of each, this week last. */
export function WeekBars({ weeks, of }: { weeks: WeekCount[]; of: number }) {
  const max = Math.max(1, of, ...weeks.map((w) => w.active));
  return (
    <div role="img" aria-label={`Active people by week: ${weeks.map((w) => `week of ${weekLabel(w.week)} ${w.active}`).join(", ")}`}>
      <div aria-hidden="true" className="flex h-40 items-end gap-1.5 sm:gap-2">
        {weeks.map((w, i) => (
          <div key={w.week} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
            <span className="text-xs font-bold tabular-nums">{w.active}</span>
            <div className="w-full rounded-t-sm" style={{ height: `${Math.max(2, (w.active / max) * 100)}%`, backgroundColor: i === weeks.length - 1 ? CHART_COLOR.blue : CHART_COLOR.light }} />
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1.5 flex gap-1.5 sm:gap-2">
        {weeks.map((w, i) => (
          <span key={w.week} className={clsx("min-w-0 flex-1 text-center text-[0.65rem] leading-tight text-muted", i % 2 === 1 && i !== weeks.length - 1 && "max-sm:invisible")}>
            {i === weeks.length - 1 ? <>This<br />week</> : <>{weekLabel(w.week).split(" ")[0]}<br />{weekLabel(w.week).split(" ")[1]}</>}
          </span>
        ))}
      </div>
    </div>
  );
}

/** One person who needs something, what, and the one thing to do about it. */
function RiskRow({ slug, person: p, now }: { slug: string; person: Journey; now: Date }) {
  const [pending, start] = useTransition();
  const [note, setNote] = useState<{ ok: boolean; message: string } | null>(null);
  const beforeJoin = p.problem !== "inactive";
  const canRemind = p.problem === "inactive" && p.assigned;

  function act() {
    setNote(null);
    start(async () => setNote(beforeJoin ? await resendInvite(slug, p.email) : await sendUpskillReminder(slug, p.email)));
  }

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
      <div className="min-w-0 flex-1 basis-56">
        <p className="truncate text-sm font-semibold">{p.name ?? p.email}</p>
        <p className="truncate text-xs text-muted">{p.name ? `${p.email} · ` : ""}{p.teamName ?? "No team"}</p>
      </div>
      <div className="basis-48">
        <Badge tone={p.problem === "bounced" || p.problem === "failed" ? "red" : "amber"}>{PROBLEM_LABEL[p.problem!]}</Badge>
        <p className="mt-1 text-xs text-muted">
          {beforeJoin ? `Added ${agoWords(p.addedAt, now).toLowerCase()}` : `Last active ${agoWords(p.lastActive, now).toLowerCase()}`}
          {p.sends > 0 && beforeJoin ? ` · ${p.sends} email${p.sends === 1 ? "" : "s"} sent` : ""}
        </p>
      </div>
      <div className="flex basis-full flex-wrap items-center gap-3 sm:basis-auto">
        {beforeJoin || canRemind ? (
          <button type="button" onClick={act} disabled={pending} className={BTN_SECONDARY}>
            {pending ? "Sending…" : beforeJoin ? "Resend invite" : "Send reminder"}
          </button>
        ) : (
          <Link href={`/org/${slug}/learning`} className="text-sm font-semibold underline underline-offset-4">Assign a course</Link>
        )}
        <span className="text-xs text-muted sm:hidden">{PROBLEM_HINT[p.problem!]}</span>
      </div>
      {note && <p role="status" className={clsx("basis-full text-xs font-semibold", note.ok ? "text-green-700" : "text-error")}>{note.message}</p>}
    </li>
  );
}

function TeamsTable({ people }: { people: Journey[] }) {
  const lines = teamBreakdown(people, "No team");
  return (
    <section aria-labelledby="teams-title" className={PANEL}>
      <h2 id="teams-title" className="border-b border-line/25 px-4 py-3 text-base font-semibold">By team</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line/25 text-xs text-muted">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Team</th>
              <th className="px-4 py-2.5 text-right font-semibold">People</th>
              <th className="px-4 py-2.5 text-right font-semibold">Signed in</th>
              <th className="px-4 py-2.5 text-right font-semibold">Active this week</th>
              <th className="px-4 py-2.5 text-right font-semibold">Completed</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((t) => (
              <tr key={t.teamId ?? "none"} className="border-b border-line/15 last:border-0">
                <td className={clsx("px-4 py-2.5", !t.teamId && "text-muted")}>{t.team}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{t.people}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{t.joined} <span className="text-muted">({pct(t.joined, t.people)})</span></td>
                <td className="px-4 py-2.5 text-right tabular-nums">{t.active}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{t.completed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function AutoToggle({ slug, which, on, title, body }: { slug: string; which: AutoEmail; on: boolean; title: string; body: string }) {
  const [value, setValue] = useState(on);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const id = `auto-${which}`;

  function flip() {
    const next = !value;
    setValue(next);
    setError(null);
    start(async () => {
      const r = await setAutoEmail(slug, which, next);
      if (!r.ok) { setValue(!next); setError(r.message); }
    });
  }

  return (
    <div className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <div>
        <p id={`${id}-label`} className="text-sm font-semibold">{title}</p>
        <p className="mt-0.5 max-w-xl text-xs text-muted">{body}</p>
        {error && <p role="alert" className="mt-1 text-xs font-semibold text-error">{error}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-labelledby={`${id}-label`}
        disabled={pending}
        onClick={flip}
        className={clsx("relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-60", value ? "bg-ink" : "bg-slate-300")}
      >
        <span className={clsx("inline-block h-5 w-5 rounded-full bg-white shadow transition-transform", value ? "translate-x-5" : "translate-x-0.5")} />
      </button>
    </div>
  );
}
