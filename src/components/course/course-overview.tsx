import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentEmail } from "@/auth";
import { CourseFrame } from "@/components/course/course-frame";
import { CourseHero } from "@/components/course/course-hero";
import { CourseProgressProvider } from "@/components/course/course-progress";
import { getCourse } from "@/data/courses/registry";
import { isListed } from "@/data/course-cards";
import { dayState, type DayState } from "@/lib/course-pace";
import { readCourseProgress, readDoneDates } from "@/lib/course-progress";
import { frameModules } from "@/lib/course-frame";
import { IST } from "@/lib/timezone";
import { viewerTimeZone } from "@/lib/viewer-tz";

/** "Friday 25 December", for when a day opens. */
const opensOn = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

/**
 * A self-paced course's overview, open to anyone. Signed in, the start button
 * picks up where they left off; reading a module asks them to log in, so their
 * progress is saved to their account. A course the live site does not list
 * sends the visitor to the course list instead.
 *
 * Each course still needs its own static route (src/app/(site)/courses/<slug>)
 * because /courses/[slug] is the catalogue's program page.
 */
export async function CourseOverview({ slug, cta, aboveModules }: { slug: string; cta?: { href: string; label: string }; aboveModules?: React.ReactNode }) {
  const course = getCourse(slug);
  if (!course) notFound();
  if (!isListed(course.slug)) redirect("/courses");
  const email = await currentEmail();
  const progress = email ? await readCourseProgress(email, course.slug) : { done: [], quiz: {} };
  const modules = frameModules(course);
  const totalMinutes = course.modules.reduce((s, m) => s + m.minutes, 0);
  const unit = course.unit ?? "Module";
  const upcoming = course.upcoming ?? [];
  const count = course.modules.length + upcoming.length;
  // A course paced one day at a time: which days are open to this learner, and when the next one opens.
  const paced = course.pacing === "daily";
  const doneAt = paced && email ? await readDoneDates(email, course.slug) : {};
  const tz = paced ? ((await viewerTimeZone()) ?? IST) : IST;
  const states: DayState[] = course.modules.map((_, i) => dayState(course, i, doneAt, new Date(), tz));
  const eyebrow = paced
    ? `Course · ${count} ${unit.toLowerCase()}s · one a day`
    : `Course · ${course.modules.length} modules · ~${Math.round(totalMinutes / 60)} hours`;

  return (
    <CourseProgressProvider course={course.slug} initial={progress}>
      <CourseFrame courseSlug={course.slug} courseTitle={course.title} modules={modules} unit={course.unit} total={course.modules.length + (course.upcoming?.length ?? 0)}>
        <article className="crs-article">
          <CourseHero
            course={course.slug}
            modules={modules.filter((_, i) => states[i].state === "open").map((m) => m.slug)}
            unit={unit}
            eyebrow={eyebrow}
            title={course.title}
            tagline={course.tagline}
            meta={course.level}
            orbit={course.hero}
            cta={cta ?? (course.app ? { href: course.app, label: progress.done.length ? `Continue the course` : `Start ${unit} 1` } : undefined)}
          />
          <p>{course.description}</p>

          {aboveModules}

          <h2 id="outcomes">What you will be able to do</h2>
          <ul>
            {course.outcomes.map((o) => <li key={o}>{o}</li>)}
          </ul>

          <h2 id="modules">{unit}s</h2>
          {paced ? <p>One {unit.toLowerCase()} at a time: pass a {unit.toLowerCase()}&apos;s quiz and the next one opens the following day.</p> : null}
          <ol style={{ listStyle: "none", padding: 0 }}>
            {course.modules.map((m, i) => {
              const s = states[i];
              const done = progress.done.includes(m.slug);
              const label = done ? " · completed" : s.state === "tomorrow" ? ` · opens ${opensOn(s.on)}` : s.state === "locked" ? ` · opens after ${unit} ${m.number - 1}` : "";
              const body = (
                <>
                  <span style={{ fontSize: "0.75rem", color: "var(--c-mu)" }}>{unit} {m.number} · ~{m.minutes} min{label}</span>
                  <span style={{ display: "block", fontWeight: 700, fontSize: "1.08rem", color: s.state === "open" ? "var(--c-pri)" : "var(--c-mu)" }}>{m.title}</span>
                  <span style={{ display: "block", fontSize: "0.92rem", color: "var(--c-fg)" }}>{m.summary}</span>
                </>
              );
              return (
                <li key={m.slug} className="crs-frame" style={{ margin: "12px 0" }}>
                  {s.state === "open" ? <Link href={course.app ?? `/learn/courses/${course.slug}/${m.slug}`} style={{ textDecoration: "none" }}>{body}</Link> : <div aria-disabled="true">{body}</div>}
                </li>
              );
            })}
            {upcoming.map((title, i) => (
              <li key={title} className="crs-frame" style={{ margin: "12px 0", opacity: 0.7 }}>
                <span style={{ fontSize: "0.75rem", color: "var(--c-mu)" }}>{unit} {course.modules.length + i + 1} · coming soon</span>
                <span style={{ display: "block", fontWeight: 700, fontSize: "1.08rem", color: "var(--c-mu)" }}>{title}</span>
              </li>
            ))}
          </ol>
          <h2 id="skills">Skills you will have by the end</h2>
          <p>Complete all {count} {unit.toLowerCase()}s and these are the skills this course builds:</p>
          <ul className="crs-skills">
            {course.skills.map((sk) => <li key={sk}>{sk}</li>)}
          </ul>
        </article>
      </CourseFrame>
    </CourseProgressProvider>
  );
}
