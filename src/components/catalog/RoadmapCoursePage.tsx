import Link from "next/link";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { libraryCourses, roadmapHref } from "@/data/course-cards";
import { PATHS, UPCOMING, fmtDay, type UpcomingCourse } from "@/data/upcoming-courses";
import { CourseArt } from "./CourseArt";
import { TINTS } from "./tints";
import { RoadmapRemind } from "./RoadmapRemind";

/** 12400 → "12.4k". */
const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n));

/**
 * The page of one roadmap course (/courses/<slug>): what the library card and
 * the climb's camp say, laid out as a course page. Everything is read from
 * data/upcoming-courses; the card's level, hours and placeholder rating from
 * data/course-cards.
 */
export function RoadmapCoursePage({ course: c }: { course: UpcomingCourse }) {
  const card = libraryCourses.find((l) => l.slug === c.slug)!;
  const t = TINTS[card.tint];
  const d = card.card!;
  const onClimb = c.n <= UPCOMING.length;
  // A course off the climb carries on from one path: that path's camps, then this course.
  const paths = onClimb
    ? PATHS.filter((p) => p.route.includes(c.n)).map((p) => ({ ...p, names: p.route.map((n) => UPCOMING[n - 1].short) }))
    : PATHS.filter((p) => p.id === c.continues).map((p) => ({ ...p, names: [...p.route.map((n) => UPCOMING[n - 1].short), c.short] }));
  const before = onClimb ? UPCOMING[c.n - 2] : paths[0] && UPCOMING[paths[0].route.at(-1)! - 1];
  const next = onClimb ? UPCOMING[c.n] : undefined;

  return (
    <>
      <section aria-labelledby="course-title" className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
        <div className="card grid overflow-hidden rounded-slab shadow-float lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="p-8 sm:p-12">
            <nav aria-label="Breadcrumb" className="text-sm font-semibold text-muted">
              <Link href="/courses" className="hover:text-red-deep hover:underline">Courses</Link> <span aria-hidden="true">/</span> {c.name}
            </nav>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Eyebrow>{c.area} · 10-day course</Eyebrow>
              <span className="rounded-lg bg-surface px-2.5 py-1 text-xs font-bold">{onClimb ? `Course ${c.n} of ${UPCOMING.length} on the climb` : "New course"}</span>
            </div>
            <h1 id="course-title" className="display mt-4 max-w-3xl text-[clamp(2.2rem,5.4vw,3.9rem)] text-balance">{c.name}</h1>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">{c.who}</p>
            {d.rating !== undefined && d.reviews !== undefined && d.learners !== undefined && (
              <p className="mt-3 flex flex-wrap items-center gap-x-1.5 text-sm">
                <svg width="15" height="15" viewBox="0 0 24 24" className="shrink-0 fill-[#b4461f]" aria-hidden="true"><path d="m12 2.5 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" /></svg>
                <strong className="nums font-bold">{d.rating.toFixed(1)}</strong>
                <span className="nums text-muted">({compact(d.reviews)})</span>
                <span aria-hidden="true" className="text-line">·</span>
                <span className="nums text-muted">{compact(d.learners)} learners</span>
              </p>
            )}
            <div className="mt-7"><RoadmapRemind slug={c.slug} /></div>
          </div>
          <div
            className="relative grid place-items-center max-lg:aspect-[19/10]"
            style={{
              backgroundColor: t.bg,
              backgroundImage: `linear-gradient(${t.grid} 1px, transparent 1px), linear-gradient(90deg, ${t.grid} 1px, transparent 1px)`,
              backgroundSize: "26px 26px",
            }}
          >
            <div className="relative aspect-[19/10] w-full"><CourseArt slug={c.slug} /></div>
          </div>
        </div>
      </section>

      <section aria-label="At a glance" className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
          {[
            [fmtDay(c.start), "kick-off"],
            ["10", "days"],
            [c.time.replace(" a day", ""), "a day"],
            [c.level, "level"],
          ].map(([value, label]) => (
            <div key={label} className="flex flex-col gap-0.5">
              <dd className="display order-1 text-2xl text-red-strong nums sm:text-3xl">{value}</dd>
              <dt className="order-2 text-xs font-extrabold uppercase tracking-[0.12em] text-muted">{label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-12 sm:px-6 sm:pb-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <section aria-labelledby="route">
          <Eyebrow>The 10-day route</Eyebrow>
          <h2 id="route" className="display mt-2 text-[clamp(1.5rem,3vw,2.1rem)]">What you build, day by day.</h2>
          <ol className="relative mt-6 flex flex-col">
            {c.plan.map((p, i) => (
              <li key={p.days} className="relative grid grid-cols-[56px_1fr] gap-4 pb-6 last:pb-0">
                {i < c.plan.length - 1 && <span aria-hidden="true" className="absolute top-9 bottom-0 left-[27px] w-px border-l border-dashed border-ink/25" />}
                <span className="nums z-10 grid h-9 place-items-center rounded-full bg-ink text-xs font-bold text-white">D{p.days}</span>
                <div className="pt-1">
                  <p className="text-base font-semibold">{p.title}</p>
                  <p className="mt-0.5 text-[15px] text-muted">{p.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 rounded-card border border-red-deep/30 bg-red-tint px-5 py-4">
            <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-red-deep">⚑ Summit · capstone</p>
            <p className="mt-1.5 text-[15px]">{c.capstone}</p>
          </div>
        </section>

        <aside className="flex flex-col gap-8">
          <dl className="grid gap-5 text-[15px]">
            <div><dt className="font-bold">Who it&rsquo;s for</dt><dd className="mt-0.5 text-muted">{c.who}</dd></div>
            <div><dt className="font-bold">You need</dt><dd className="mt-0.5 text-muted">{c.prereq}</dd></div>
            <div><dt className="font-bold">Leads to</dt><dd className="mt-0.5 text-muted">{c.roles.join(" · ")}</dd></div>
          </dl>
          <div>
            <p className="font-bold">Tech stack</p>
            <ul aria-label="Tech stack" className="mt-2 flex flex-wrap gap-1.5">
              {c.stack.map((s) => <li key={s} className="rounded-md bg-surface px-2.5 py-1 text-[13px] font-semibold">{s}</li>)}
            </ul>
          </div>
          {paths.length > 0 && (
            <div>
              <p className="font-bold">On the path to</p>
              <ul className="mt-2 flex flex-col gap-2">
                {paths.map((p) => (
                  <li key={p.id} className="text-sm">
                    <span className="flex items-center gap-2">
                      <span aria-hidden="true" className="h-0.5 w-4 rounded-full" style={{ background: p.color }} />
                      <b className="font-semibold" style={{ color: p.color }}>{p.name}</b>
                    </span>
                    <span className="mt-0.5 block pl-6 text-muted">{p.names.join(" → ")}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <nav aria-label="More courses" className="mx-auto grid max-w-7xl gap-4 px-4 pb-16 sm:grid-cols-2 sm:px-6 sm:pb-24">
        {before ? (
          <Link href={roadmapHref(before.slug)} className="card rounded-card p-5 transition-shadow hover:shadow-float">
            <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted">← {onClimb ? "Before" : "Take first"} · {fmtDay(before.start)}</p>
            <p className="mt-1 font-semibold">{before.name}</p>
          </Link>
        ) : <span className="max-sm:hidden" />}
        {next ? (
          <Link href={roadmapHref(next.slug)} className="card rounded-card p-5 text-right transition-shadow hover:shadow-float">
            <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted">Next · {fmtDay(next.start)} →</p>
            <p className="mt-1 font-semibold">{next.name}</p>
          </Link>
        ) : (
          <Link href="/courses" className="card rounded-card p-5 text-right transition-shadow hover:shadow-float">
            <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted">{onClimb ? "The summit →" : "The library →"}</p>
            <p className="mt-1 font-semibold">{onClimb ? "See the whole climb in the library" : "See every course"}</p>
          </Link>
        )}
      </nav>
    </>
  );
}
