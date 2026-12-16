import { LibraryCard, type OrgCard } from "@/components/catalog/LibraryCard";
import type { LibraryCourse } from "@/data/course-cards";
import type { CourseDisplay } from "@/lib/company/course-display";
import type { LearningPath } from "@/lib/company/learning-paths";
import type { PathTeam } from "@/lib/company/learning-paths-data";

/** One team's path, ready to draw: its courses in order, each with how the company shows it. */
export interface TeamPath {
  path: LearningPath;
  team: PathTeam;
  steps: { course: LibraryCourse; display: CourseDisplay }[];
}

/** The Upskill page's grid (learning/page.tsx). */
const GRID = "grid gap-6 [grid-template-columns:repeat(auto-fill,minmax(max(280px,calc((100%-48px)/3)),1fr))]";

/** A card's button, as the Upskill page's course list gives it. */
function cardFor(c: LibraryCourse, display: CourseDisplay): OrgCard {
  if (display === "soon") return { cta: "Coming soon" };
  return c.href ? { href: c.href, cta: "Preview course", newTab: true } : { cta: "Preview course", solid: true };
}

function Steps({ steps, label }: { steps: TeamPath["steps"]; label: string }) {
  return (
    <ol aria-label={label} className={`${GRID} mt-4`}>
      {steps.map(({ course, display }, i) => (
        <li key={course.slug} className="flex flex-col">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Step {i + 1}</p>
          <LibraryCard course={course} org={cardFor(course, display)} />
        </li>
      ))}
    </ol>
  );
}

/**
 * Department learning paths (user, 16 Dec), for whoever looks after people:
 * one block per team that has a path, its courses as numbered steps.
 */
export function TeamPaths({ paths }: { paths: TeamPath[] }) {
  if (!paths.length) return null;
  return (
    <section aria-labelledby="paths-title" className="mb-10">
      <h2 id="paths-title" className="text-lg font-semibold">Learning paths</h2>
      <p className="mt-1 text-sm text-muted">Each department&apos;s courses, in the order to take them.</p>
      {paths.map(({ path, team, steps }) => (
        <div key={team.id} className="mt-6 border-t border-line/25 pt-5">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 className="font-semibold">{path.department}</h3>
            <span className="text-sm text-muted">
              {team.name !== path.department && <>{team.name} team · </>}
              <span className="tabular-nums">{team.people}</span> {team.people === 1 ? "person" : "people"}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted">{path.summary}</p>
          <Steps steps={steps} label={`${path.department} path`} />
        </div>
      ))}
    </section>
  );
}

/** An employee's own path: their department's courses, in order. */
export function MyPath({ path }: { path: TeamPath }) {
  return (
    <section aria-labelledby="my-path-title" className="mt-10">
      <h2 id="my-path-title" className="text-lg font-semibold">Your learning path</h2>
      <p className="mt-1 text-sm text-muted">
        {path.path.department}: {path.path.summary}
      </p>
      <Steps steps={path.steps} label="Your learning path" />
    </section>
  );
}
