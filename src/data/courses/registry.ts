import type { Course } from "./types";
import { agenticAiCourse } from "./agentic-ai/course";
import { dataStewardCourse } from "./data-steward/course";

/** All published courses. Add a new course by adding its folder, one line here, and its overview page at src/app/(site)/courses/<slug>/page.tsx. */
export const COURSES: Course[] = [agenticAiCourse, dataStewardCourse];

export function getCourse(slug: string): Course | null {
  return COURSES.find((c) => c.slug === slug) ?? null;
}
