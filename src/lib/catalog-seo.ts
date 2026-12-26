import { availableIn, type Industry, type Program, type Role } from "@/data/catalog";
import { listed } from "@/data/course-cards";

/** Use the same eligibility check for category metadata and sitemap inclusion. */
export function openPrograms(programs: Program[]) {
  return availableIn(listed(programs));
}

export function categoryMetadata({ name, slug }: Role | Industry, programs: Program[]) {
  const open = openPrograms(programs);
  const title = slug === "any-industry" ? "Courses for All Industries" : `${name} courses`;
  if (!open.length) {
    return { title, description: `No courses are currently open for ${name.toLowerCase()}.`, robots: { index: false, follow: true } };
  }
  const examples = open.slice(0, 3).map((p) => p.name).join(", ");
  return {
    title,
    description: `Explore ${title.toLowerCase()} on Klymb.ai, including ${examples}. Review the syllabus, course format and enrollment options.`,
  };
}
