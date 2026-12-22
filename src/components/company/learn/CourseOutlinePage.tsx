import { CourseArt } from "@/components/catalog/CourseArt";
import { TINTS } from "@/components/catalog/tints";
import { OrgPageHead } from "@/components/company/HiringParts";
import type { LibraryCourse } from "@/data/course-cards";
import type { CourseOutline } from "@/data/company-outlines";

const H2 = "text-lg font-semibold";

/**
 * A company-only course's outline, where its card's "Preview course" goes
 * (user, 22 Dec): what Forward Deployed Engineer's page shows (the route, the
 * capstone, who it's for), inside the workspace, since these courses aren't public.
 */
export function CourseOutlinePage({ course, outline: o, home }: { course: LibraryCourse; outline: CourseOutline; home: { href: string; label: string } }) {
  const t = TINTS[course.tint];
  return (
    <>
      <OrgPageHead crumbs={[home, { label: course.name }]} title={course.name} meta={<span>{course.category} · Course outline</span>} />

      <div className="grid overflow-hidden rounded-card border border-[#e2e0df] bg-card shadow-card md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="flex flex-col justify-between gap-8 p-6 sm:p-8">
          <p className="max-w-2xl text-base leading-relaxed">{o.intro}</p>
          <dl aria-label="At a glance" className="flex flex-wrap gap-x-8 gap-y-4">
            {o.facts.map(([value, label]) => (
              <div key={label} className="flex flex-col">
                <dd className="display order-1 text-2xl text-red-strong nums">{value}</dd>
                <dt className="order-2 text-sm text-muted">{label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <div
          className="grid place-items-center max-md:order-first"
          style={{
            backgroundColor: t.bg,
            backgroundImage: `linear-gradient(${t.grid} 1px, transparent 1px), linear-gradient(90deg, ${t.grid} 1px, transparent 1px)`,
            backgroundSize: "26px 26px",
          }}
        >
          <div className="relative aspect-[19/10] w-full"><CourseArt slug={course.slug} /></div>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-14">
        <section aria-labelledby="outline-title">
          <h2 id="outline-title" className={H2}>What it covers</h2>
          <ol className="mt-5 flex flex-col">
            {o.modules.map((m, i) => (
              <li key={m.title} className="relative grid grid-cols-[72px_minmax(0,1fr)] gap-4 pb-7 last:pb-0">
                {i < o.modules.length - 1 && <span aria-hidden="true" className="absolute top-9 bottom-0 left-[35px] w-px border-l border-dashed border-ink/25" />}
                <span className="nums z-10 grid h-9 place-items-center rounded-full bg-ink text-xs font-bold text-white">{m.label}</span>
                <div className="pt-1">
                  <h3 className="text-base font-semibold">{m.title}</h3>
                  <p className="mt-0.5 text-[15px] text-muted">{m.text}</p>
                  <details open={i === 0} className="mt-2">
                    <summary className="w-fit cursor-pointer py-1 text-sm font-semibold text-[#1f4fd1] hover:underline">{m.lessons.length} lessons<span className="sr-only"> in {m.title}</span></summary>
                    <ul className="mt-1 divide-y divide-line/20 border-t border-line/20">
                      {m.lessons.map((l) => (
                        <li key={l.title} className="py-2.5 text-sm">
                          <p className="font-semibold">{l.title}</p>
                          <p className="mt-0.5 text-muted">{l.text}</p>
                        </li>
                      ))}
                    </ul>
                  </details>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-7 rounded-card border border-red-deep/30 bg-red-tint px-5 py-4">
            <h3 className="text-base font-semibold"><span className="text-red-deep">Capstone:</span> {o.capstone.title}</h3>
            <p className="mt-1 text-[15px]">{o.capstone.text}</p>
          </div>
        </section>

        <aside className="flex flex-col gap-8 text-[15px]">
          <section aria-labelledby="outcomes-title">
            <h2 id="outcomes-title" className={H2}>What people will be able to do</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">{o.outcomes.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
          <dl className="grid gap-5">
            {[["Who it’s for", o.who], ["You need", o.prereq], ["Tools", o.tools]].map(([label, text]) => (
              <div key={label}><dt className="font-semibold">{label}</dt><dd className="mt-0.5 text-muted">{text}</dd></div>
            ))}
          </dl>
          <p className="border-t border-line/25 pt-5 text-sm text-muted">
            Lessons aren&rsquo;t open yet. To plan this course for your team, write to{" "}
            <a href="mailto:team@klymb.ai" className="font-semibold text-ink underline underline-offset-2">team@klymb.ai</a>.
          </p>
        </aside>
      </div>
    </>
  );
}
