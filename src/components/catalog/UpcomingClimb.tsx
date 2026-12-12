"use client";

import clsx from "clsx";
import { useEffect, useMemo, useState, useSyncExternalStore, useTransition } from "react";
import {
  PATHS, UPCOMING, daysBetween, fmtDay, istDay, phaseOf,
  type PathId, type Phase, type UpcomingCourse,
} from "@/data/upcoming-courses";
import { myReminders, remindMe } from "@/lib/upcoming/actions";

/*
 * "The climb": the nine upcoming courses as camps on one mountain, Dec → Feb.
 * Left to right is the calendar (each camp sits on its kick-off Saturday);
 * height is how far up the skills go, the Forward Deployed programme at the
 * summit. The three suggested paths are trails between camps, a flag marks
 * today, and the strip under the ridge shows the 10-day runs overlapping.
 * Picking a camp opens its plan below, with "Remind me".
 */

const W = 1000;
const H = 400;
const BASE = 360;
const FROM = "2026-11-29";
const TO = "2027-02-12";
const xOf = (day: string) => 24 + (daysBetween(FROM, day) / daysBetween(FROM, TO)) * (W - 48);

/** Camp height by course number: easy foothills first, the capstone at the summit. */
const ALT: Record<number, number> = { 1: 300, 2: 262, 3: 214, 4: 238, 5: 206, 6: 160, 7: 176, 8: 128, 9: 54 };

const camps = UPCOMING.map((c) => ({ c, x: xOf(c.start), y: ALT[c.n] }));

/** Catmull-Rom through the points, as cubic Béziers: a ridge rather than a zig-zag. */
function smooth(pts: [number, number][]) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const t = 0.18;
    d += ` C${p1[0] + (p2[0] - p0[0]) * t},${p1[1] + (p2[1] - p0[1]) * t} ${p2[0] - (p3[0] - p1[0]) * t},${p2[1] - (p3[1] - p1[1]) * t} ${p2[0]},${p2[1]}`;
  }
  return d;
}

// The ridge passes through every camp, dipping into a saddle between each pair.
const ridgePts: [number, number][] = [[0, BASE - 20]];
camps.forEach((p, i) => {
  ridgePts.push([p.x, p.y]);
  const q = camps[i + 1];
  if (q) ridgePts.push([(p.x + q.x) / 2, Math.max(p.y, q.y) + 34]);
});
ridgePts.push([W - 70, 210], [W, 280]);
const RIDGE = smooth(ridgePts);
const BACK = smooth([[0, 250], [120, 190], [260, 230], [400, 120], [520, 170], [640, 90], [760, 140], [900, 30], [W, 120]]);

const campOf = (n: number) => camps[n - 1];
const trail = (route: number[], dy: number) => smooth(route.map((n) => [campOf(n).x, campOf(n).y + dy]));

const MONTHS = [
  { label: "DEC", day: "2026-12-01" },
  { label: "JAN", day: "2027-01-01" },
  { label: "FEB", day: "2027-02-01" },
];

const PHASE_TEXT: Record<Phase, string> = { done: "Finished", live: "Running now", next: "Next up", later: "Scheduled" };

function status(c: UpcomingCourse, today: string) {
  const p = phaseOf(c, today);
  if (p === "done") return "Finished";
  if (p === "live") return `Running · day ${daysBetween(c.start, today) + 1} of 10`;
  const d = daysBetween(today, c.start);
  return d === 1 ? "Starts tomorrow" : `Starts in ${d} days`;
}

// Visitors' reminders are remembered in this browser only, so the button stays "On your list".
const noop = () => () => {};
const LOCAL_KEY = "klymb.courseReminders";
export const readLocal = (): string[] => {
  try { return JSON.parse(window.localStorage.getItem(LOCAL_KEY) ?? "[]"); } catch { return []; }
};
export const writeLocal = (slugs: string[]) => {
  try { window.localStorage.setItem(LOCAL_KEY, JSON.stringify(slugs)); } catch { /* private mode: fine */ }
};

export function UpcomingClimb() {
  // Today is read in the browser (null on the server): the library page is static, so a build-time date would go stale.
  const today = useSyncExternalStore(noop, istDay, () => null);
  const [picked, setPicked] = useState<string | null>(null);
  const [path, setPath] = useState<PathId | null>(null);
  const [reminded, setReminded] = useState<Set<string>>(new Set());

  useEffect(() => {
    const local = readLocal();
    myReminders()
      .then((mine) => setReminded(new Set([...local, ...mine])))
      .catch(() => setReminded(new Set(local)));
  }, []);

  const firstOpen = useMemo(() => (today ? UPCOMING.find((c) => c.end >= today) : UPCOMING[0]), [today]);
  const sel = UPCOMING.find((c) => c.slug === picked) ?? firstOpen ?? UPCOMING[0];

  // After the last course ends the climb has nothing left to show.
  if (today && !firstOpen) return null;

  const onPath = (n: number) => !path || PATHS.find((p) => p.id === path)!.route.includes(n);
  const todayX = today ? Math.min(Math.max(xOf(today), 12), W - 12) : null;
  const step = (dir: 1 | -1) => setPicked(UPCOMING[(sel.n - 1 + dir + UPCOMING.length) % UPCOMING.length].slug);

  return (
    <section aria-labelledby="climb-title" className="climb overflow-hidden rounded-card bg-card shadow-card">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 px-5 pt-6 sm:px-8 sm:pt-8">
        <div className="min-w-0">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-red-deep">Coming up · Dec – Feb</p>
          <h2 id="climb-title" className="display mt-2 text-[clamp(1.6rem,3.2vw,2.3rem)]">The climb</h2>
          <p className="mt-1.5 max-w-[46ch] text-[15px] text-muted">Nine 10-day courses, a new one every Saturday. Pick a camp.</p>
        </div>
        <div role="group" aria-label="Suggested paths" className="flex flex-wrap gap-2 max-sm:-mx-5 max-sm:w-[calc(100%+2.5rem)] max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-5 max-sm:pb-1">
          {PATHS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={path === p.id}
              onClick={() => setPath(path === p.id ? null : p.id)}
              className={clsx(
                "inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[13px] font-semibold whitespace-nowrap transition-colors",
                path === p.id ? "border-ink bg-ink text-white" : "border-ink/15 bg-card hover:border-ink/40",
              )}
            >
              <span aria-hidden="true" className="h-0.5 w-4 rounded-full" style={{ background: path === p.id ? "#fff" : p.color }} />
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* The mountain. The SVG draws; the camps on top are real buttons, placed in percentages of the same box. */}
      <div className="relative mt-2 select-none">
        <div className="relative aspect-[1000/400] w-full max-sm:aspect-[1000/640]">
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full" aria-hidden="true" preserveAspectRatio="none">
            <defs>
              <linearGradient id="climb-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff2ef" />
                <stop offset="1" stopColor="#ffffff" />
              </linearGradient>
              <linearGradient id="climb-rock" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#3a3634" />
                <stop offset="1" stopColor="#201e1d" />
              </linearGradient>
              <linearGradient id="climb-far" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#d9d6d5" />
                <stop offset="1" stopColor="#efedec" />
              </linearGradient>
            </defs>
            <rect width={W} height={H} fill="url(#climb-sky)" />
            <path d={`${BACK} L${W},${H} L0,${H} Z`} fill="url(#climb-far)" />
            <path d={`${RIDGE} L${W},${H} L0,${H} Z`} fill="url(#climb-rock)" className="climb-rock" />
            {/* Snow on the summit. */}
            <path d={`M${campOf(9).x - 38},${campOf(9).y + 30} L${campOf(9).x},${campOf(9).y} L${campOf(9).x + 42},${campOf(9).y + 34} L${campOf(9).x + 18},${campOf(9).y + 26} L${campOf(9).x + 2},${campOf(9).y + 40} L${campOf(9).x - 14},${campOf(9).y + 24} Z`} fill="#f3f2f2" opacity="0.9" />
            <path d={RIDGE} fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.5" className="climb-ridge" />

            {PATHS.map((p, i) => (
              <path
                key={p.id}
                d={trail(p.route, 6 + i * 5)}
                fill="none"
                stroke={p.color === "#83050b" ? "#f0868b" : p.id === "ml" ? "#8fb6ee" : "#7fd1b0"}
                strokeWidth={path === p.id ? 3.5 : 2}
                strokeDasharray="2 7"
                strokeLinecap="round"
                opacity={path && path !== p.id ? 0.12 : 0.9}
                className="climb-trail transition-opacity"
              />
            ))}

            {MONTHS.map((m) => (
              <g key={m.label}>
                <line x1={xOf(m.day)} x2={xOf(m.day)} y1={BASE + 6} y2={H} stroke="#ffffff" strokeOpacity="0.18" />
              </g>
            ))}

            {/* Each course's 10 days along the foot of the mountain, in two lanes, so the overlaps show. */}
            {camps.map(({ c, x }) => (
              <rect
                key={c.slug}
                x={x}
                y={c.n % 2 ? BASE + 8 : BASE + 17}
                width={xOf(c.end) - x + 6}
                height="5"
                rx="2.5"
                fill={c.slug === sel.slug ? "#f0868b" : "#ffffff"}
                fillOpacity={c.slug === sel.slug ? 1 : onPath(c.n) ? 0.3 : 0.08}
              />
            ))}

            {todayX !== null && (
              <g>
                <line x1={todayX} x2={todayX} y1={BASE + 30} y2="48" stroke="#83050b" strokeWidth="1.5" strokeDasharray="3 4" />
                <circle cx={todayX} cy="48" r="3.5" fill="#83050b" />
              </g>
            )}
          </svg>

          {MONTHS.map((m) => (
            <span key={m.label} aria-hidden="true" className="absolute bottom-[1.5%] ml-1.5 text-[11px] font-extrabold tracking-[0.15em] text-white/55 max-sm:text-[9px]" style={{ left: `${(xOf(m.day) / W) * 100}%` }}>
              {m.label}
            </span>
          ))}

          {todayX !== null && (
            <span
              className={clsx(
                "absolute top-[6%] rounded-full bg-red-deep px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-white shadow-sm max-sm:text-[10px]",
                todayX > W / 2 ? "-translate-x-full" : "-translate-x-1",
              )}
              style={{ left: `${(todayX / W) * 100}%` }}
            >
              You are here · {fmtDay(today!)}
            </span>
          )}

          {camps.map(({ c, x, y }) => {
            const phase = today ? phaseOf(c, today) : "later";
            const active = c.slug === sel.slug;
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => setPicked(c.slug)}
                aria-pressed={active}
                aria-label={`${c.n}. ${c.name}, ${fmtDay(c.start)}. ${PHASE_TEXT[phase]}`}
                className={clsx(
                  "group absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center transition-opacity",
                  !onPath(c.n) && "opacity-25",
                )}
                style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}
              >
                {phase === "next" && <span aria-hidden="true" className="climb-pulse absolute size-8 rounded-full bg-red-soft" />}
                <span
                  aria-hidden="true"
                  className={clsx(
                    "relative grid place-items-center rounded-full border-2 font-heading font-black transition-all nums",
                    active ? "size-9 text-[15px] sm:size-10" : "size-7 text-[12px] group-hover:scale-110 sm:size-8 sm:text-[13px]",
                    phase === "done" && "border-white/40 bg-[#5a5757] text-white/70",
                    phase === "live" && "border-white bg-red-deep text-white",
                    phase === "next" && "border-white bg-red-deep text-white",
                    phase === "later" && (active ? "border-red-deep bg-white text-red-deep" : "border-white bg-white text-ink"),
                    active && "ring-4 ring-red-soft/60",
                  )}
                >
                  {phase === "done" ? "✓" : c.n}
                </span>
                <span
                  aria-hidden="true"
                  className={clsx(
                    "pointer-events-none absolute bottom-full mb-0.5 w-max max-w-[120px] text-center text-[11px] leading-tight font-bold max-lg:hidden",
                    c.n === 9 ? "text-ink" : "text-ink/80",
                    active && "text-red-deep",
                  )}
                >
                  {c.short}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <CampDetail course={sel} today={today} reminded={reminded.has(sel.slug)} onReminded={(slug) => {
        setReminded((s) => {
          const next = new Set(s).add(slug);
          writeLocal([...next]);
          return next;
        });
      }} step={step} />
    </section>
  );
}

function CampDetail({ course: c, today, reminded, onReminded, step }: {
  course: UpcomingCourse;
  today: string | null;
  reminded: boolean;
  onReminded: (slug: string) => void;
  step: (dir: 1 | -1) => void;
}) {
  const leads = PATHS.filter((p) => p.route.includes(c.n));
  const phase = today ? phaseOf(c, today) : "later";

  return (
    <div key={c.slug} className="climb-detail grid gap-8 border-t border-ink/10 px-5 py-7 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-red-deep">
            Camp {c.n} · {fmtDay(c.start)} – {fmtDay(c.end)}
          </p>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => step(-1)} aria-label="Previous course" className="grid size-9 place-items-center rounded-full border border-ink/15 hover:border-ink/40">←</button>
            <button type="button" onClick={() => step(1)} aria-label="Next course" className="grid size-9 place-items-center rounded-full border border-ink/15 hover:border-ink/40">→</button>
          </div>
        </div>
        <div>
          <h3 className="display display-soft text-[clamp(1.4rem,2.6vw,1.9rem)] leading-tight">{c.name}</h3>
          <p className="mt-2 text-sm text-muted">{c.area} · {c.level} · {c.time}</p>
        </div>
        {today && (
          <p className={clsx("inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-[13px] font-semibold", phase === "done" ? "bg-surface text-muted" : "bg-red-tint text-red-deep")}>
            {(phase === "live" || phase === "next") && <span aria-hidden="true" className="size-1.5 rounded-full bg-red-deep" />}
            {status(c, today)}
          </p>
        )}
        <dl className="grid gap-3 text-sm">
          <div><dt className="font-bold">Who it&rsquo;s for</dt><dd className="text-muted">{c.who}</dd></div>
          <div><dt className="font-bold">You need</dt><dd className="text-muted">{c.prereq}</dd></div>
          <div><dt className="font-bold">Leads to</dt><dd className="text-muted">{c.roles.join(" · ")}</dd></div>
        </dl>
        <ul aria-label="Tech stack" className="flex flex-wrap gap-1.5">
          {c.stack.map((s) => <li key={s} className="rounded-md bg-surface px-2 py-1 text-xs font-semibold">{s}</li>)}
        </ul>
        {leads.length > 0 && (
          <p className="text-[13px] text-muted">
            On the {leads.map((p, i) => <span key={p.id}>{i > 0 && " and "}<b className="font-semibold" style={{ color: p.color }}>{p.name}</b></span>)} path
          </p>
        )}
        {phase !== "done" && <RemindButton key={c.slug} slug={c.slug} reminded={reminded} onReminded={onReminded} />}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">The 10-day route</p>
        <ol className="relative mt-3 flex flex-col">
          {c.plan.map((p, i) => (
            <li key={p.days} className="relative grid grid-cols-[52px_1fr] gap-3 pb-4 last:pb-0">
              {i < c.plan.length - 1 && <span aria-hidden="true" className="absolute top-8 bottom-0 left-[25px] w-px border-l border-dashed border-ink/25" />}
              <span className="nums z-10 grid h-8 place-items-center rounded-full bg-ink text-[11px] font-bold text-white">D{p.days}</span>
              <div className="pt-1">
                <p className="text-[15px] font-semibold">{p.title}</p>
                <p className="text-sm text-muted">{p.text}</p>
              </div>
            </li>
          ))}
          <li className="relative mt-2 grid grid-cols-[52px_1fr] gap-3">
            <span aria-hidden="true" className="z-10 grid h-8 place-items-center text-lg">⚑</span>
            <div className="rounded-xl border border-red-deep/30 bg-red-tint px-4 py-3">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-red-deep">Summit · capstone</p>
              <p className="mt-1 text-sm">{c.capstone}</p>
            </div>
          </li>
        </ol>
      </div>
    </div>
  );
}

export function RemindButton({ slug, reminded, onReminded }: { slug: string; reminded: boolean; onReminded: (slug: string) => void }) {
  const [pending, start] = useTransition();
  const [askEmail, setAskEmail] = useState(false);
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  if (reminded) {
    return (
      <p className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white">
        <span aria-hidden="true">✓</span> On your list. We&rsquo;ll email you at kick-off.
      </p>
    );
  }

  const send = () => start(async () => {
    setMsg(null);
    const r = await remindMe(slug, askEmail ? email : undefined, trap);
    if (r.ok) onReminded(slug);
    else { if (r.needEmail) setAskEmail(true); setMsg(askEmail || !r.needEmail ? r.message : null); }
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex flex-col gap-2">
      <input type="text" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} className="hidden" aria-hidden="true" />
      <div className="flex flex-wrap gap-2">
        {askEmail && (
          <input
            type="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-label="Your email"
            className="h-11 min-w-0 flex-[1_1_200px] rounded-full border border-ink/20 bg-card px-4 text-[15px] outline-none focus:border-red-deep"
          />
        )}
        <button type="submit" disabled={pending} className="inline-flex h-11 items-center gap-2 rounded-full bg-red-deep px-5 text-sm font-semibold text-white hover:bg-red-press disabled:opacity-60">
          <span aria-hidden="true">🔔</span>{pending ? "Saving…" : "Remind me at kick-off"}
        </button>
      </div>
      {msg && <p role="alert" className="text-[13px] text-red-deep">{msg}</p>}
    </form>
  );
}
