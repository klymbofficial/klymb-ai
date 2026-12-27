import { LibraryCard, type OrgCard } from "@/components/catalog/LibraryCard";
import type { LibraryCourse } from "@/data/course-cards";
import { previewHref, type CourseDisplay } from "@/lib/company/course-display";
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

/** A card's button, on a path and in the Upskill page's list: a public course opens its own page, a company-only one its outline in the workspace. */
export function cardFor(c: LibraryCourse, display: CourseDisplay, slug: string): OrgCard {
  if (display === "soon") return { cta: "Coming soon" };
  return { href: previewHref(c, slug), cta: "Preview course", newTab: c.href !== null };
}

function Steps({ steps, label, slug }: { steps: TeamPath["steps"]; label: string; slug: string }) {
  return (
    <ol aria-label={label} className={`${GRID} mt-4`}>
      {steps.map(({ course, display }, i) => (
        <li key={course.slug} className="flex flex-col">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Step {i + 1}</p>
          <LibraryCard course={course} org={cardFor(course, display, slug)} />
        </li>
      ))}
    </ol>
  );
}

/** An employee's own path: their department's courses, in order. */
export function MyPath({ path, slug }: { path: TeamPath; slug: string }) {
  return (
    <section aria-labelledby="my-path-title" className="mt-10">
      <h2 id="my-path-title" className="text-lg font-semibold">Your learning path</h2>
      <p className="mt-1 text-sm text-muted">
        {path.path.department}: {path.path.summary}
      </p>
      <Steps steps={path.steps} label="Your learning path" slug={slug} />
    </section>
  );
}
