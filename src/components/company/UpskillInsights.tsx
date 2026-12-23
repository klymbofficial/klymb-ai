import clsx from "clsx";
import { OpenPerson } from "@/components/company/OpenPerson";
import { PANEL } from "@/components/company/HiringParts";
import { unitWord } from "@/lib/company/person-detail";
import {
  ATTENTION_LABEL, DEADLINE_DAYS, REPEAT_TRIES, STOPPED_DAYS,
  activityByDay, checkResults, difficulties, finalResults, hardest, measure, needsAttention, overview, recentActivity, topPerformers,
  type InsightPerson, type ActivityDay, type ActivityItem, type AttentionItem, type AttentionKind, type CheckResults, type FinalResults,
  type InsightCourse, type Overview, type Performer, type UnitDifficulty,
} from "@/lib/company/upskill-insights";

/**
 * The admin's view of one Upskill course (user, 14 Dec), in six sections:
 * overview, top performers, who needs attention, the progress table (the
 * People table, passed in), recent activity and course difficulties. Server
 * rendered; every chart prints its numbers, and each person opens PR 304's
 * panel. The same for System Design and AI Engineering.
 */

// Chart colours (checked with the dataviz validator; the words always carry the meaning too).
const C = {
  blue: "#1f4fd1",
  green: "#0aac23",
  grey: "#c2c2c2",
  red: "#dc3c3d",
  orange: "#f18a59",
  yellow: "#f2a600",
  track: "#efefef",
  grid: "#e7e7e7",
  axis: "#c2c2c2",
} as const;

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
const dayText = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const stamp = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The six sections for one course, from its assigned people's records. `table` is the People table. */
export function CourseInsights({ course, people, now, showTeam, table }: { course: InsightCourse; people: InsightPerson[]; now: Date; showTeam: boolean; table: React.ReactNode }) {
  const ms = people.map((p) => measure(p, course, now));
  const attention = needsAttention(ms, course, now);
  const ds = difficulties(people);
  return (
    <>
      <SectionNav counts={{ attention: attention.items.length }} />
      <div className="flex flex-col gap-12">
        <OverviewSection course={course} o={overview(ms, course)} final={course.final ? finalResults(ms, course.final) : null} checks={course.final ? null : checkResults(ms)} />
        <TopSection course={course} top={topPerformers(ms, course)} showTeam={showTeam} />
        <AttentionSection course={course} items={attention.items} counts={attention.counts} />
        <ProgressSection>{table}</ProgressSection>
        <ActivitySection days={activityByDay(people, now)} items={recentActivity(people, course)} />
        <DifficultySection course={course} ds={ds} assigned={people.length} />
      </div>
    </>
  );
}

export const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "top", label: "Top performers" },
  { id: "attention", label: "Needs attention" },
  { id: "people", label: "Progress" },
  { id: "activity", label: "Activity" },
  { id: "difficulties", label: "Difficulties" },
] as const;

/** Jump links to the six sections, a row of chips that scrolls on a phone. */
export function SectionNav({ counts }: { counts?: Partial<Record<(typeof SECTIONS)[number]["id"], number>> }) {
  return (
    <nav aria-label="Sections" className="-mt-2 mb-6 flex gap-1 overflow-x-auto border-b border-line/40">
      {SECTIONS.map((s) => (
        <a key={s.id} href={`#${s.id}`} className="-mb-px whitespace-nowrap border-b-[3px] border-transparent px-3 py-3 text-sm font-semibold text-ink hover:border-red-strong hover:text-red-strong">
          {s.label}{counts?.[s.id] ? <span className="ml-1.5 rounded-full bg-[#fdf1e7] px-1.5 text-xs font-bold text-[#6b3300]">{counts[s.id]}</span> : null}
        </a>
      ))}
    </nav>
  );
}

function Section({ id, title, note, action, children }: { id: string; title: string; note?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <h2 id={`${id}-h`} className="text-xl font-bold">{title}</h2>
          {note && <p className="mt-1 text-sm text-muted">{note}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Tile({ label, value, note, tone }: { label: string; value: React.ReactNode; note?: React.ReactNode; tone?: "bad" }) {
  return (
    <div className="bg-white p-4 sm:p-5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={clsx("mt-1 text-3xl font-semibold", tone === "bad" && "text-error")}>{value}</dd>
      {note && <dd className="mt-1 text-xs text-muted">{note}</dd>}
    </div>
  );
}

/** One whole in parts, each part its share inside when it fits; the legend names them. */
function SegmentBar({ parts, label }: { parts: { label: string; value: number; color: string; dark?: boolean }[]; label: string }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  return (
    <div>
      <div role="img" aria-label={`${label}: ${parts.map((p) => `${p.label} ${p.value}`).join(", ")}`} className="flex h-7 w-full gap-0.5 overflow-hidden rounded bg-[#efefef]">
        {total > 0 && parts.filter((p) => p.value > 0).map((p) => {
          const share = pct(p.value, total);
          return (
            <div key={p.label} title={`${p.label}: ${p.value} (${share}%)`} className="flex min-w-0 items-center rounded px-2 text-xs font-bold" style={{ width: `${(p.value / total) * 100}%`, backgroundColor: p.color, color: p.dark ? "#0b0b0b" : "#ffffff" }}>
              {share >= 12 && <span className="truncate">{p.value}</span>}
            </div>
          );
        })}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-sm" style={{ backgroundColor: p.color }} />
            {p.label} <strong className="tabular-nums">{p.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ── 1. Course overview ───────────────────────────────────────

export function OverviewSection({ course, o, final, checks }: { course: InsightCourse; o: Overview; final: FinalResults | null; checks: CheckResults | null }) {
  const unit = unitWord(course.unit, 2);
  return (
    <Section id="overview" title="Course overview" note={`Where the ${o.assigned === 1 ? "1 person assigned stands" : `${o.assigned} people assigned stand`}, ${final || checks ? `and how ${final ? "the final assessment" : course.unit === "module" ? "their module checks" : "their GitHub checks"} went.` : "from the days they have submitted."}`}>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className={clsx(PANEL, "overflow-hidden")}>
          <dl className="grid grid-cols-2 gap-px bg-line/20 sm:grid-cols-4">
            <Tile label="Assigned" value={o.assigned} note={`${o.avgProgress}% average progress`} />
            <Tile label="Progressing" value={o.progressing} note={`${pct(o.progressing, o.assigned)}% of assigned`} />
            <Tile label={course.unit === "day" ? "Every day done" : `Passed every ${course.unit}`} value={o.finished} note={o.finished ? `${pct(o.finished, o.assigned)}% of assigned` : "Nobody yet"} />
            <Tile label="Overdue" value={o.overdue} tone={o.overdue ? "bad" : undefined} note={o.overdue ? "Required, past the due date" : "Nobody is late"} />
          </dl>
          <div className="border-t border-line/20 p-4 sm:p-5">
            <p className="mb-3 text-sm font-semibold">Everyone assigned, by where they are</p>
            <SegmentBar
              label="People by stage"
              parts={[
                { label: `Finished all ${unit}`, value: o.stages.finished, color: C.green },
                { label: "Progressing", value: o.stages.progressing, color: C.blue },
                { label: "Not started", value: o.stages.not_started, color: C.grey, dark: true },
                { label: "Overdue", value: o.stages.overdue, color: C.red },
              ]}
            />
          </div>
        </div>
        {final ? <FinalPanel f={final} /> : checks && course.unit === "day" ? <ChecksPanel c={checks} /> : null}
      </div>
    </Section>
  );
}

/** System Design's final, apart from lessons: tiles and the spread of best scores against the pass mark. */
function FinalPanel({ f }: { f: FinalResults }) {
  const max = Math.max(1, ...f.bands);
  return (
    <div className={clsx(PANEL, "flex flex-col p-4 sm:p-5")}>
      <h3 className="text-base font-bold">Final assessment</h3>
      <p className="mt-0.5 text-xs text-muted">{f.mark}% to pass, {f.tries} tries. Best score per person.</p>
      <dl className="mt-4 grid grid-cols-3 gap-3">
        <div><dt className="text-xs text-muted">Taken</dt><dd className="text-2xl font-semibold">{f.taken}</dd></div>
        <div><dt className="text-xs text-muted">Passed</dt><dd className="text-2xl font-semibold">{f.passed}</dd></div>
        <div><dt className="text-xs text-muted">Average best</dt><dd className="text-2xl font-semibold">{f.avgBest === null ? "—" : `${f.avgBest}%`}</dd></div>
      </dl>
      {f.taken === 0 ? (
        <p className="mt-6 rounded-md bg-paper px-4 py-6 text-center text-sm text-muted">Nobody has taken the final yet.</p>
      ) : (
        <>
          <div role="img" aria-label={`Best final scores: ${f.bands.map((n, i) => `${i * 10}–${i === 9 ? 100 : i * 10 + 9}%: ${n}`).join(", ")}. Pass mark ${f.mark}%.`} className="relative mt-5 h-32 border-b" style={{ borderColor: C.axis }}>
            <div className="absolute inset-0 flex items-end gap-0.5">
              {f.bands.map((n, i) => (
                <div key={i} className="group relative flex h-full flex-1 items-end justify-center">
                  {/* 80% of the height at most, so the count above the tallest bar stays inside. */}
                  {n > 0 && <span className="absolute text-xs font-semibold tabular-nums text-ink" style={{ bottom: `calc(${(n / max) * 80}% + 2px)` }}>{n}</span>}
                  <div className="w-full max-w-6 rounded-t" style={{ height: `${(n / max) * 80}%`, backgroundColor: C.blue }} />
                  <span className="pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded bg-ink px-2 py-1 text-xs text-white group-hover:block">{i * 10}–{i === 9 ? 100 : i * 10 + 9}%: {plural(n, "person", "people")}</span>
                </div>
              ))}
            </div>
            <div aria-hidden="true" className="absolute inset-y-0 border-l-[1.5px] border-dashed border-muted" style={{ left: `${f.mark}%` }} />
          </div>
          <div aria-hidden="true" className="relative mt-1 h-4 text-xs tabular-nums text-muted">
            <span className="absolute left-0">0%</span>
            <span className="absolute -translate-x-1/2 font-semibold text-ink" style={{ left: `${f.mark}%` }}>Pass {f.mark}%</span>
            <span className="absolute right-0">100%</span>
          </div>
          <p className="mt-4 text-xs text-muted">
            {plural(f.firstTry, "person")} passed on the first try
            {f.retrying > 0 && <> · {f.retrying} can try again</>}
            {f.outOfTries > 0 && <> · <strong className="text-error">{f.outOfTries} used every try</strong></>}
          </p>
        </>
      )}
    </div>
  );
}

/** AI Engineering has no quiz: how its days were passed stands in for an assessment. */
function ChecksPanel({ c }: { c: CheckResults }) {
  return (
    <div className={clsx(PANEL, "flex flex-col p-4 sm:p-5")}>
      <h3 className="text-base font-bold">GitHub checks</h3>
      <p className="mt-0.5 text-xs text-muted">Each day is passed by a push whose files pass the day&apos;s check.</p>
      <dl className="mt-4 grid grid-cols-3 gap-3">
        <div><dt className="text-xs text-muted">First-try rate</dt><dd className="text-2xl font-semibold">{c.firstTryRate === null ? "—" : `${c.firstTryRate}%`}</dd></div>
        <div><dt className="text-xs text-muted">Checks run</dt><dd className="text-2xl font-semibold">{c.checks}</dd></div>
        <div><dt className="text-xs text-muted">Failed</dt><dd className="text-2xl font-semibold">{c.failed}</dd></div>
      </dl>
      {c.checks === 0 ? (
        <p className="mt-6 rounded-md bg-paper px-4 py-6 text-center text-sm text-muted">No pushes checked yet.</p>
      ) : (
        <div className="mt-6">
          <p className="mb-3 text-sm font-semibold">Every day someone pushed</p>
          <SegmentBar
            label="Days by how they were passed"
            parts={[
              { label: "Passed first try", value: c.firstTry, color: C.blue },
              { label: "Passed after fixes", value: c.afterFixes, color: C.yellow, dark: true },
              { label: "Still failing", value: c.stillFailing, color: C.red },
            ]}
          />
        </div>
      )}
    </div>
  );
}

// ── 2. Top performers ────────────────────────────────────────

export function TopSection({ course, top, showTeam }: { course: InsightCourse; top: Performer[]; showTeam: boolean }) {
  const lesson = course.unit !== "day";
  return (
    <Section id="top" title="Top course performers" note={course.unit === "module" ? "Ranked by the final, then modules complete, average check score and fewest tries." : lesson ? "Ranked by the final, then lessons passed, quiz average and fewest tries." : "Ranked by days complete, then first-check passes and fewest failed checks."}>
      <div className={PANEL}>
        {top.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted">Shows once someone passes a {course.unit}.</p>
        ) : (
          <ol>
            {top.map(({ m, evidence }, i) => {
              // The bar: the final (or quiz average before it) for System Design; days done for AI Engineering.
              const score = lesson ? (m.finalBest ?? m.quizAvg ?? 0) : pct(m.done, course.total);
              const scoreLabel = lesson ? (m.finalBest !== null ? "Final" : course.unit === "module" ? "Check avg" : "Quiz avg") : "Done";
              return (
                <li key={m.person.email} className="grid grid-cols-[1.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 border-b border-line/15 px-4 py-3 last:border-0 sm:grid-cols-[2rem_minmax(0,1fr)_14rem] sm:px-5">
                  <span className="text-lg font-semibold tabular-nums text-muted">{i + 1}</span>
                  <div className="min-w-0">
                    <OpenPerson email={m.person.email} className="font-semibold hover:underline">{m.person.name ?? m.person.email.split("@")[0]}</OpenPerson>
                    {showTeam && m.person.teamName && <span className="ml-2 text-xs text-muted">{m.person.teamName}</span>}
                    <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted">
                      {evidence.map((e) => <li key={e}>{e}</li>)}
                    </ul>
                  </div>
                  <div className="col-start-2 flex items-center gap-2 sm:col-start-3">
                    <span className="w-14 shrink-0 text-xs text-muted">{scoreLabel}</span>
                    <span aria-hidden="true" className="h-2 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: C.track }}>
                      <span className="block h-full rounded-full" style={{ width: `${score}%`, backgroundColor: m.finalPassed || (!lesson && m.finished) ? C.green : C.blue }} />
                    </span>
                    <strong className="w-11 text-right text-sm tabular-nums">{score}%</strong>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </Section>
  );
}

// ── 3. Needs attention ───────────────────────────────────────

const KIND_ORDER: AttentionKind[] = ["overdue", "deadline", "repeated", "stopped", "no_activity"];
const SHOW = 8;

export function AttentionSection({ course, items, counts }: { course: InsightCourse; items: AttentionItem[]; counts: Record<AttentionKind, number> }) {
  const max = Math.max(1, ...Object.values(counts));
  const rules: Record<AttentionKind, string> = {
    overdue: "Required and past the due date",
    deadline: `Due within ${DEADLINE_DAYS} days and behind pace`,
    repeated: `${REPEAT_TRIES}+ tries on one ${course.unit}${course.final ? ", or 2+ failed finals" : ""}`,
    stopped: `Started, then nothing for ${STOPPED_DAYS}+ days`,
    no_activity: "Nothing done, assigned 3+ days ago",
  };
  const row = ({ m, reasons }: AttentionItem) => (
    <li key={m.person.email} className="flex flex-col gap-1.5 border-b border-line/15 px-4 py-3 last:border-0 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
      <div className="min-w-0 sm:w-48 sm:shrink-0">
        <OpenPerson email={m.person.email} className="block truncate text-left font-semibold hover:underline">{m.person.name ?? m.person.email.split("@")[0]}</OpenPerson>
        <span className="block text-xs tabular-nums text-muted">{m.done}/{course.total} {unitWord(course.unit, 2)}</span>
      </div>
      <ul className="flex min-w-0 flex-col gap-1 text-sm">
        {reasons.map((r) => (
          <li key={r.kind} className="flex flex-wrap items-baseline gap-x-2">
            <span className={clsx("rounded px-1.5 py-0.5 text-xs font-bold", r.kind === "overdue" ? "bg-error-tint text-error" : "bg-[#fdf1e7] text-[#6b3300]")}>{ATTENTION_LABEL[r.kind]}</span>
            <span className="text-muted">{r.text}</span>
          </li>
        ))}
      </ul>
    </li>
  );
  return (
    <Section id="attention" title="Employees needing attention" note={items.length ? `${plural(items.length, "person", "people")} could use a nudge or some help.` : undefined}>
      <div className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <div className={clsx(PANEL, "p-4 sm:p-5")}>
          <h3 className="text-sm font-bold">Why</h3>
          <ul aria-label="People needing attention, by reason" className="mt-4 space-y-4">
            {KIND_ORDER.map((k) => (
              <li key={k}>
                <div className="flex items-baseline justify-between gap-3 text-sm"><span>{ATTENTION_LABEL[k]}</span><strong className="tabular-nums">{counts[k]}</strong></div>
                <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden rounded-full" style={{ backgroundColor: C.track }}>
                  <div className="h-full rounded-full" style={{ width: `${(counts[k] / max) * 100}%`, backgroundColor: k === "overdue" ? C.red : C.orange }} />
                </div>
                <p className="mt-1 text-xs text-muted">{rules[k]}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className={PANEL}>
          {items.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted">Everyone is on track.</p>
          ) : (
            <>
              <ul>{items.slice(0, SHOW).map(row)}</ul>
              {items.length > SHOW && (
                <details className="border-t border-line/15">
                  <summary className="cursor-pointer px-5 py-3 text-sm font-semibold text-[#1f4fd1]">Show {items.length - SHOW} more</summary>
                  <ul className="border-t border-line/15">{items.slice(SHOW).map(row)}</ul>
                </details>
              )}
            </>
          )}
        </div>
      </div>
    </Section>
  );
}

// ── 4. Progress table ────────────────────────────────────────

export function ProgressSection({ children }: { children: React.ReactNode }) {
  return (
    <Section id="people" title="Employee progress" note="Everyone with the course. Open a person for their pace, calendar, every try and a timeline.">
      {children}
    </Section>
  );
}

// ── 5. Recent activity ───────────────────────────────────────

/** Entries shown at first: about the chart's height beside it (user, 14 Dec); the rest, up to FEED_MAX, behind "Show more". */
const FEED = 3;
const FEED_MAX = 52;
const TONE_DOT = { good: C.green, bad: C.red, neutral: C.grey } as const;

export function ActivitySection({ days, items }: { days: ActivityDay[]; items: ActivityItem[] }) {
  const max = Math.max(1, ...days.map((d) => d.people));
  const active = days.filter((d) => d.people > 0).length;
  const peak = days.reduce((a, d) => (d.people > a.people ? d : a), days[0]);
  const lastWeek = days.slice(-7).reduce((s, d) => s + d.events, 0);
  const weekBefore = days.slice(-14, -7).reduce((s, d) => s + d.events, 0);
  const feedRow = (e: ActivityItem, i: number) => (
    <li key={`${e.email}-${e.at}-${i}`} className="flex gap-3 border-b border-line/15 px-4 py-3 last:border-0 sm:px-5">
      <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full" style={{ backgroundColor: TONE_DOT[e.tone] }} />
      <div className="min-w-0 flex-1 text-sm">
        <p><OpenPerson email={e.email} className="font-semibold hover:underline">{e.who}</OpenPerson> <span>{e.text}</span></p>
        {e.sub && <p className="mt-0.5 break-words text-xs text-muted">{e.sub}</p>}
      </div>
      <time dateTime={e.at} className="shrink-0 whitespace-nowrap text-xs text-muted">{stamp(e.at)}</time>
    </li>
  );
  return (
    <Section id="activity" title="Recent learning activity" note={`${active} of the last ${days.length} days had someone learning. ${lastWeek} ${lastWeek === 1 ? "thing" : "things"} done this week${weekBefore || lastWeek ? `, ${weekBefore} the week before` : ""}.`}>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className={clsx(PANEL, "self-start p-4 sm:p-5")}>
          <h3 className="text-sm font-bold">People learning each day</h3>
          <p className="mt-0.5 text-xs text-muted">Last {days.length / 7} weeks{peak && peak.people > 0 ? `. Busiest: ${dayText(peak.date)}, ${plural(peak.people, "person", "people")}.` : "."}</p>
          <div role="img" aria-label={`People learning each day, last ${days.length} days: ${days.filter((d) => d.people).map((d) => `${dayText(d.date)} ${d.people}`).join(", ") || "none"}`} className="relative mt-6 h-36">
            <div aria-hidden="true" className="absolute inset-x-0 top-0 border-t" style={{ borderColor: C.grid }}><span className="absolute -top-4 right-0 text-xs tabular-nums text-muted">{max}</span></div>
            <div className="absolute inset-0 flex items-end gap-px border-b" style={{ borderColor: C.axis }}>
              {days.map((d) => (
                <div key={d.date} className="group relative flex h-full flex-1 items-end justify-center">
                  <div className="w-full max-w-3 rounded-t-sm" style={{ height: d.people ? `${Math.max(4, (d.people / max) * 100)}%` : 0, backgroundColor: C.blue }} />
                  <span className="pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded bg-ink px-2 py-1 text-xs text-white group-hover:block">{dayText(d.date)}: {plural(d.people, "person", "people")}, {plural(d.events, "thing")}</span>
                </div>
              ))}
            </div>
          </div>
          <div aria-hidden="true" className="mt-1 flex justify-between text-xs text-muted">
            <span>{dayText(days[0].date)}</span><span>{dayText(days[Math.floor(days.length / 2)].date)}</span><span>Today</span>
          </div>
        </div>
        <div className={PANEL}>
          {items.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted">Nothing yet. Lessons passed, scores and pushes show here.</p>
          ) : (
            <>
              <ol>{items.slice(0, FEED).map(feedRow)}</ol>
              {items.length > FEED && (
                <details className="border-t border-line/15">
                  <summary className="cursor-pointer px-5 py-3 text-sm font-semibold text-[#1f4fd1]">Show {Math.min(FEED_MAX, items.length) - FEED} more</summary>
                  <ol className="border-t border-line/15">{items.slice(FEED, FEED_MAX).map(feedRow)}</ol>
                </details>
              )}
            </>
          )}
        </div>
      </div>
    </Section>
  );
}

// ── 6. Course difficulties ───────────────────────────────────

export function DifficultySection({ course, ds, assigned }: { course: InsightCourse; ds: UnitDifficulty[]; assigned: number }) {
  const lesson = course.unit !== "day";
  const top = hardest(ds);
  const name = (d: UnitDifficulty) => (lesson ? `${course.unit === "module" ? "Module" : "Lesson"} ${d.no}: ${d.title}` : `Day ${d.no}: ${d.title}`);
  const groups = [...new Set(ds.map((d) => d.group))];
  return (
    <Section id="difficulties" title="Course difficulties" note={`Where several people get stuck or need many tries, so you can arrange help. Stuck: tried and not passed yet.`}>
      {top.length > 0 ? (
        <ol className="mb-4 grid gap-4 md:grid-cols-3">
          {top.map((d) => (
            <li key={d.id} className={clsx(PANEL, "flex flex-col gap-2 p-4")}>
              <p className="text-sm font-bold">{name(d)}</p>
              <p className="text-sm">
                <strong className="tabular-nums">{d.stuck}</strong> stuck
                {d.avgTries !== null && <> · <strong className="tabular-nums">{d.avgTries}</strong> tries to pass</>}
                {d.avgScore !== null && <> · <strong className="tabular-nums">{d.avgScore}%</strong> average score</>}
              </p>
              {d.missing.length > 0 && (
                <p className="text-xs text-muted">Most often missing: {d.missing.slice(0, 2).map((x) => `${x.label} (${x.people})`).join("; ")}</p>
              )}
              {d.stuckPeople.length > 0 && (
                <p className="text-xs text-muted">
                  Stuck:{" "}
                  {d.stuckPeople.slice(0, 5).map((p, i) => (
                    <span key={p.email}>{i > 0 && ", "}<OpenPerson email={p.email} className="font-semibold text-ink hover:underline">{p.who}</OpenPerson> ({plural(p.tries, "try", "tries")})</span>
                  ))}
                  {d.stuckPeople.length > 5 && ` and ${d.stuckPeople.length - 5} more`}
                </p>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p className={clsx(PANEL, "mb-4 px-5 py-6 text-center text-sm text-muted")}>No {course.unit} is tripping up more than one person yet.</p>
      )}
      <div className={clsx(PANEL, "p-4 sm:p-5")}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold">{course.unit === "module" ? "Module by module" : lesson ? "Lesson by lesson" : "Day by day"}, out of {plural(assigned, "person", "people")}</h3>
          <ul className="flex gap-4 text-xs text-muted">
            <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2.5 rounded-sm" style={{ backgroundColor: C.blue }} />Passed</li>
            <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2.5 rounded-sm" style={{ backgroundColor: C.orange }} />Stuck</li>
          </ul>
        </div>
        <div className="flex flex-col gap-4">
          {groups.map((g) => (
            <div key={g ?? "days"}>
              {g && <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">{g}</p>}
              <ol className="flex flex-col gap-1.5">
                {ds.filter((d) => d.group === g).map((d) => (
                  <li key={d.id} className={clsx("grid grid-cols-[minmax(0,1fr)_4rem] items-center gap-x-3 gap-y-1 rounded px-1 py-1 text-sm sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)_6rem] sm:py-0.5", d.hard && "bg-[#fdf1e7]")}>
                    <span className="col-span-2 truncate sm:col-span-1" title={name(d)}><span className="tabular-nums text-muted">{d.no}</span> {d.title}</span>
                    <span role="img" aria-label={`${name(d)}: ${d.passed} passed, ${d.stuck} stuck`} className="flex h-3 gap-0.5 overflow-hidden rounded-sm" style={{ backgroundColor: C.track }}>
                      {d.passed > 0 && <span title={`${d.passed} passed`} className="h-full rounded-sm" style={{ width: `${pct(d.passed, assigned)}%`, backgroundColor: C.blue }} />}
                      {d.stuck > 0 && <span title={`${d.stuck} stuck`} className="h-full rounded-sm" style={{ width: `${pct(d.stuck, assigned)}%`, backgroundColor: C.orange }} />}
                    </span>
                    <span className="whitespace-nowrap text-right text-xs tabular-nums text-muted">
                      {d.passed}{d.stuck > 0 && <> · <span className="font-semibold text-[#6b3300]">{d.stuck}</span></>}
                      <span className="hidden sm:inline">{d.avgTries !== null ? ` · ${d.avgTries}×` : ""}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted">Numbers: passed · stuck{" "}<span className="hidden sm:inline">· average tries to pass</span>. Shaded rows are where several people struggle.</p>
      </div>
    </Section>
  );
}
