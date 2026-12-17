/**
 * Where AI Content Integrity & Trust Operations is being shown (user, 17 Dec):
 * in a company's workspace, for someone signed in to it, or on the private
 * preview link a client opens with no sign-in (/course-preview/<code>).
 * Every link in the course starts from courseHome, so the same pages work in
 * both. Pure and tiny, so the browser can use it without the course data.
 */
export type CourseWhere = { company: string } | { preview: string };

export const PREVIEW_PATH = "/course-preview";

export const courseHome = (w: CourseWhere) =>
  "preview" in w ? `${PREVIEW_PATH}/${w.preview}` : `/org/${w.company}/learning/content-integrity`;

/**
 * On a client's preview link, Klymb sees what they open and score (Admin ›
 * Preview links), so the course never tells them "nothing is recorded" there,
 * only that nothing goes on a learner record. An admin's own preview records nothing.
 */
export const onClientLink = (w: CourseWhere) => "preview" in w;

/** A short name for this place, for keys kept in the browser. */
export const whereKey = (w: CourseWhere) => ("preview" in w ? "preview" : w.company);

/**
 * What a server action was sent, checked. A plain string is a company slug,
 * as pages opened before this change still send.
 */
export function readWhere(raw: unknown): CourseWhere | null {
  if (typeof raw === "string") return raw ? { company: raw } : null;
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.preview === "string" && o.preview) return { preview: o.preview };
  if (typeof o.company === "string" && o.company) return { company: o.company };
  return null;
}
