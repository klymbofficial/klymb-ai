/** A course's three settings on a company's Upskill page (lib/company/course-display), apart so the admin's browser code stays small. */
export const DISPLAYS = ["show", "soon", "hide"] as const;
export type CourseDisplay = (typeof DISPLAYS)[number];
export const DISPLAY_LABEL: Record<CourseDisplay, string> = { show: "Show", soon: "Coming soon", hide: "Hide" };
