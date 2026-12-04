"use client";

import clsx from "clsx";
import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { companyPersonTimeline } from "@/app/admin/b2b-activity-actions";
import { Badge } from "@/components/company/HiringParts";
import type { ActionItem, B2bOverview, FeedItem } from "@/lib/admin/b2b-activity-data";
import type { OnboardingStep } from "@/lib/company/admin-actions";
import {
  agoWords, JOURNEY_FILTERS, matchesFilter, PROBLEM_LABEL, sendWords, SEND_KIND_LABEL,
  type Journey, type JourneyFilter, type TimelineEvent,
} from "@/lib/company/journey";

/**
 * Klymb admin's view of its B2B clients (user, 4 Dec 2026): every company's
 * sign-ups and activity, what happened lately, and inside a company each
 * person's status and history. Read-only: nothing here emails anyone.
 */

const pct = (n: number, of: number) => (of > 0 ? `${Math.round((n / of) * 100)}%` : "—");
const at = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }) : "—");
export const QUIET_DAYS = 14;

/** Every company, one line each, quietest problems easy to spot. */
export function CompaniesActivityTable({ data }: { data: B2bOverview }) {
  return (
    <section aria-labelledby="clients-title" className="card overflow-hidden">
      <h2 id="clients-title" className="border-b border-line/25 px-5 py-4 text-sm font-extrabold uppercase tracking-[0.14em]">Companies</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line/25 text-xs text-muted">
            <tr>
              <th className="px-5 py-2.5 font-semibold">Company</th>
              <th className="px-3 py-2.5 font-semibold">Company admin</th>
              <th className="px-3 py-2.5 font-semibold">Onboarding</th>
              <th className="px-3 py-2.5 text-right font-semibold">People</th>
              <th className="px-3 py-2.5 text-right font-semibold">Signed in</th>
              <th className="px-3 py-2.5 text-right font-semibold">Active this week</th>
              <th className="px-3 py-2.5 text-right font-semibold">Completed</th>
              <th className="px-3 py-2.5 text-right font-semibold">Need attention</th>
              <th className="px-5 py-2.5 font-semibold">Last active</th>
            </tr>
          </thead>
          <tbody>
            {data.companies.map((c) => {
              const quiet = c.h.people > 0 && (c.daysQuiet === null || c.daysQuiet >= QUIET_DAYS);
              return (
                <tr key={c.id} className="border-b border-line/15 last:border-0 hover:bg-paper">
                  <td className="px-5 py-3">
                    <Link href={`/admin/b2b-activity/${c.slug}`} className="font-bold underline-offset-4 hover:underline">{c.name}</Link>
                    <span className="block font-mono text-xs text-muted">/org/{c.slug}</span>
                  </td>
                  <td className="px-3 py-3 text-xs">
                    {c.admins.length === 0 ? <span className="text-muted">None yet</span> : c.admins.map((a) => (
                      <span key={a.email} className="mb-1 block last:mb-0">
                        <span className="block max-w-48 truncate font-semibold" title={a.email}>{a.name ?? a.email}</span>
                        <Badge tone={a.tone}>{a.label}</Badge>
                      </span>
                    ))}
                  </td>
                  <td className="px-3 py-3"><StepDots steps={c.onboarding} /></td>
                  <td className="px-3 py-3 text-right tabular-nums">{c.h.people}<span className="text-muted"> / {c.seats}</span></td>
                  <td className="px-3 py-3 text-right tabular-nums">{c.h.joined} <span className="text-muted">({pct(c.h.joined, c.h.people)})</span></td>
                  <td className="px-3 py-3 text-right tabular-nums">{c.h.activeThisWeek}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{c.h.completed}</td>
                  <td className={clsx("px-3 py-3 text-right tabular-nums", c.h.needsAttention > 0 && "font-bold text-red-deep")}>{c.h.needsAttention}</td>
                  <td className="whitespace-nowrap px-5 py-3">
                    {c.h.people === 0 ? <span className="text-muted">Nobody added</span> : (
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="nums">{c.daysQuiet === null ? "Never" : c.daysQuiet === 0 ? "Today" : `${c.daysQuiet}d ago`}</span>
                        {quiet && <Badge tone="amber">Going quiet</Badge>}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const FEED_WORDS: Record<FeedItem["kind"], { text: string; tone: "blue" | "green" | "grey" | "red" | "amber" }> = {
  first: { text: "First visit", tone: "blue" },
  signin: { text: "Signed in", tone: "blue" },
  visit: { text: "Opened the workspace", tone: "grey" },
  setup: { text: "Set up their account", tone: "green" },
  invite: { text: "Invite email", tone: "grey" },
  invite_problem: { text: "Invite not delivered", tone: "red" },
  lesson: { text: "Passed a lesson", tone: "green" },
  final: { text: "Took the final", tone: "green" },
  action: { text: "In their workspace", tone: "grey" },
};

/** What happened lately, newest first. */
export function ActivityFeed({ items, showCompany = true }: { items: FeedItem[]; showCompany?: boolean }) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, 25);
  return (
    <section aria-labelledby="feed-title" className="card overflow-hidden">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line/25 px-5 py-4">
        <h2 id="feed-title" className="text-sm font-extrabold uppercase tracking-[0.14em]">Recent activity</h2>
        <p className="text-xs text-muted">Last 14 days, India time</p>
      </div>
      {items.length === 0 ? <p className="px-5 py-8 text-center text-sm text-muted">Nothing in the last 14 days.</p> : (
        <ul className="divide-y divide-line/15">
          {shown.map((f, i) => (
            <li key={`${f.at}-${f.email}-${f.kind}-${i}`} className="flex flex-wrap items-start gap-x-4 gap-y-1 px-5 py-3 text-sm">
              <span className="w-28 shrink-0 text-xs text-muted nums">{at(f.at)}</span>
              <span className="min-w-0 flex-1 basis-56">
                <strong>{f.name ?? f.email}</strong>
                {showCompany && <> · <Link href={`/admin/b2b-activity/${f.companySlug}`} className="underline-offset-4 hover:underline">{f.companyName}</Link></>}
                {f.name && <span className="block truncate text-xs text-muted">{f.email}</span>}
              </span>
              <span className="basis-64 text-right max-sm:basis-full max-sm:text-left">
                <Badge tone={FEED_WORDS[f.kind].tone}>{FEED_WORDS[f.kind].text}</Badge>
                {f.detail && <span className="mt-0.5 block text-xs text-muted">{f.detail}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {items.length > 25 && (
        <button type="button" onClick={() => setAll(!all)} className="w-full border-t border-line/25 px-5 py-2.5 text-sm font-bold hover:bg-paper">
          {all ? "Show fewer" : `Show all ${items.length}`}
        </button>
      )}
    </section>
  );
}

/** Everyone in one company: where they stand, and their history on a click. */
export function CompanyPeopleTable({ companyId, people, nowIso }: { companyId: string; people: Journey[]; nowIso: string }) {
  const now = new Date(nowIso);
  const [filter, setFilter] = useState<JourneyFilter>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const rows = people.filter((p) => matchesFilter(p, filter) && (!q || p.email.includes(q) || (p.name ?? "").toLowerCase().includes(q)));
  const count = (f: JourneyFilter) => people.filter((p) => matchesFilter(p, f)).length;

  return (
    <section aria-labelledby="people-title" className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-line/25 px-5 py-4">
        <h2 id="people-title" className="mr-auto text-sm font-extrabold uppercase tracking-[0.14em] nums">People ({rows.length})</h2>
        <label>
          <span className="sr-only">Search people</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or email" className="min-h-10 w-56 border border-line/50 bg-white px-3 text-sm" />
        </label>
        <label>
          <span className="sr-only">Status</span>
          <select value={filter} onChange={(e) => setFilter(e.target.value as JourneyFilter)} className="min-h-10 border border-line/50 bg-white px-3 text-sm">
            {JOURNEY_FILTERS.map((f) => <option key={f.key} value={f.key}>{f.label} ({count(f.key)})</option>)}
          </select>
        </label>
      </div>
      {rows.length === 0 ? <p className="px-5 py-8 text-center text-sm text-muted">{people.length ? "Nobody matches these filters." : "Nobody added yet."}</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line/25 text-xs text-muted">
              <tr>
                <th className="px-5 py-2.5 font-semibold">Person</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Invite email</th>
                <th className="px-3 py-2.5 font-semibold">Signed in</th>
                <th className="px-3 py-2.5 font-semibold">Last active</th>
                <th className="px-3 py-2.5 text-right font-semibold">Active days</th>
                <th className="px-5 py-2.5 text-right font-semibold">Lessons</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <Fragment key={p.email}>
                  <tr onClick={() => setOpen(open === p.email ? null : p.email)} className={clsx("cursor-pointer border-b border-line/15 hover:bg-paper", open === p.email && "bg-paper")}>
                    <td className="px-5 py-3">
                      <button type="button" aria-expanded={open === p.email} onClick={(e) => { e.stopPropagation(); setOpen(open === p.email ? null : p.email); }} className="text-left font-bold hover:underline">
                        {p.name ?? p.email}
                      </button>
                      <span className="block truncate text-xs text-muted">{p.name ? `${p.email} · ` : ""}{p.teamName ?? "No team"}</span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="flex flex-wrap gap-1">
                        <Badge tone={p.tone}>{p.label}</Badge>
                        {p.problem && p.label !== PROBLEM_LABEL[p.problem] && <Badge tone="amber">{PROBLEM_LABEL[p.problem]}</Badge>}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs">
                      {p.lastSend ? <>{SEND_KIND_LABEL[p.lastSend.kind]} {sendWords(p.lastSend)}<span className="block text-muted nums">{date(p.lastSend.at)}{p.sends > 1 ? ` · ${p.sends} in all` : ""}</span></> : <span className="text-muted">Not recorded</span>}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs nums">
                      {p.firstSeen || p.setupAt ? date([p.firstSeen, p.setupAt].filter(Boolean).sort()[0]!) : <span className="text-muted">Not yet</span>}
                      {p.signins > 0 && <span className="block text-muted">{p.signins} sign-in{p.signins === 1 ? "" : "s"}</span>}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs nums">{agoWords(p.lastActive, now)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{p.activeDays}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{p.assigned ? `${p.lessonsPassed}/${p.totalLessons}` : <span className="text-muted">—</span>}</td>
                  </tr>
                  {open === p.email && (
                    <tr className="border-b border-line/15 bg-paper">
                      <td colSpan={7} className="px-5 pb-4 pt-1"><History companyId={companyId} email={p.email} /></td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

const DOT = { blue: "bg-blue-600", green: "bg-green-700", amber: "bg-amber-600", red: "bg-red-700", grey: "bg-slate-400" } as const;

function History({ companyId, email }: { companyId: string; email: string }) {
  const [events, setEvents] = useState<TimelineEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    companyPersonTimeline(companyId, email)
      .then((r) => { if (live) { if (r.ok) setEvents(r.events); else setError(r.message); } })
      .catch(() => live && setError("This can't be loaded right now."));
    return () => { live = false; };
  }, [companyId, email]);
  if (error) return <p role="alert" className="text-xs font-semibold text-error">{error}</p>;
  if (!events) return <p className="text-xs text-muted">Loading history…</p>;
  return (
    <ol className="ml-1.5 border-l border-line/40">
      {events.map((e, i) => (
        <li key={`${e.at}-${i}`} className="relative pb-2.5 pl-4 last:pb-0">
          <span aria-hidden="true" className={clsx("absolute -left-[5px] top-1.5 size-2.5 rounded-full", DOT[e.tone])} />
          <p className="text-sm font-semibold">{e.title}</p>
          <p className="text-xs text-muted nums">{at(e.at)}{e.detail ? ` · ${e.detail}` : ""}</p>
        </li>
      ))}
    </ol>
  );
}

/** k of n onboarding steps as a row of dots, with the count. */
export function StepDots({ steps }: { steps: OnboardingStep[] }) {
  const done = steps.filter((x) => x.at).length;
  return (
    <span className="flex items-center gap-1.5" title={steps.map((x) => `${x.at ? "✓" : "–"} ${x.label}`).join("\n")}>
      <span aria-hidden="true" className="flex gap-0.5">
        {steps.map((x) => <span key={x.key} className={clsx("size-2 rounded-full", x.at ? "bg-green-700" : "bg-slate-300")} />)}
      </span>
      <span className="text-xs tabular-nums">{done}/{steps.length}</span>
    </span>
  );
}

/**
 * The company's admins after Klymb onboarded them: did they sign in after the
 * welcome email, the first steps they've taken, and what they've done since.
 */
export function CompanyAdminsPanel({ admins, firstIn, onboarding, actions, nowIso }: { admins: Journey[]; firstIn: Record<string, string | null>; onboarding: OnboardingStep[]; actions: ActionItem[] | null; nowIso: string }) {
  const now = new Date(nowIso);
  const [all, setAll] = useState(false);
  const shown = actions ? (all ? actions : actions.slice(0, 12)) : [];
  return (
    <section aria-labelledby="admins-title" className="card overflow-hidden">
      <h2 id="admins-title" className="border-b border-line/25 px-5 py-4 text-sm font-extrabold uppercase tracking-[0.14em]">Company admins</h2>
      <div className="grid gap-0 lg:grid-cols-[1fr_1fr]">
        <div className="border-b border-line/20 p-5 lg:border-r lg:border-b-0">
          {admins.length === 0 ? <p className="text-sm text-muted">No admin yet. Add one on the Companies page.</p> : (
            <ul className="flex flex-col gap-4">
              {admins.map((a) => (
                <li key={a.email}>
                  <p className="font-bold">{a.name ?? a.email}</p>
                  {a.name && <p className="text-xs text-muted">{a.email}</p>}
                  <p className="mt-1.5 flex flex-wrap gap-1">
                    <Badge tone={a.tone}>{a.label}</Badge>
                    {a.problem && a.label !== PROBLEM_LABEL[a.problem] && <Badge tone="amber">{PROBLEM_LABEL[a.problem]}</Badge>}
                  </p>
                  <dl className="mt-2 grid grid-cols-[7.5rem_1fr] gap-y-1 text-xs">
                    <dt className="text-muted">Welcome email</dt>
                    <dd>{a.lastSend ? `${sendWords(a.lastSend)}, ${date(a.lastSend.at)}${a.sends > 1 ? ` (${a.sends} sent)` : ""}` : "Not recorded"}</dd>
                    <dt className="text-muted">First signed in</dt>
                    <dd className="nums">{firstIn[a.email] ? date(firstIn[a.email]) : "Not yet"}</dd>
                    <dt className="text-muted">Last active</dt>
                    <dd className="nums">{agoWords(a.lastActive, now)}{a.signins ? ` · ${a.signins} sign-in${a.signins === 1 ? "" : "s"}` : ""}</dd>
                  </dl>
                </li>
              ))}
            </ul>
          )}
          <h3 className="mt-6 text-xs font-extrabold uppercase tracking-[0.14em] text-muted">Onboarding</h3>
          <ol className="mt-2 flex flex-col gap-1.5 text-sm">
            {onboarding.map((x) => (
              <li key={x.key} className="flex items-center gap-2">
                <span aria-hidden="true" className={clsx("flex size-4 shrink-0 items-center justify-center rounded-full text-[0.6rem] font-black text-white", x.at ? "bg-green-700" : "bg-slate-300")}>{x.at ? "✓" : ""}</span>
                <span className={clsx(!x.at && "text-muted")}>{x.label}</span>
                <span className="ml-auto text-xs text-muted nums">{x.at ? date(x.at) : "Not yet"}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="p-5">
          <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">What they&apos;ve done in their workspace</h3>
          {!actions ? <p className="mt-2 text-sm text-muted">This can&apos;t be loaded right now.</p> : actions.length === 0 ? <p className="mt-2 text-sm text-muted">Nothing yet.</p> : (
            <>
              <ol className="mt-3 flex flex-col gap-2.5">
                {shown.map((x, i) => (
                  <li key={`${x.at}-${i}`} className="text-sm">
                    <span className="font-semibold">{x.title}</span>{x.detail && <span className="text-muted"> · {x.detail}</span>}
                    <span className="block text-xs text-muted nums">{at(x.at)} · {x.actorName ?? x.actor}</span>
                  </li>
                ))}
              </ol>
              {actions.length > 12 && (
                <button type="button" onClick={() => setAll(!all)} className="mt-3 text-xs font-bold underline underline-offset-4">{all ? "Show fewer" : `Show all ${actions.length}`}</button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
