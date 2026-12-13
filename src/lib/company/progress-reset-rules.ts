/**
 * Resetting one employee's progress on an Upskill course (user, 13 Dec):
 * a company admin picks what to reset each time (the whole course, only the
 * final's tries, or some lessons or days) and the records are deleted, not
 * hidden. Resetting the final, alone or with the whole course, also revokes
 * the certificate; resetting single lessons leaves it. Pure, so the action
 * and the panel agree (tests/progress-reset.test.ts).
 */

export type ResetWhat = "all" | "final" | "units";
export interface ResetScope { what: ResetWhat; ids: string[] }

export interface ResetCourse {
  /** Whether the course has a final assessment (System Design). */
  hasFinal: boolean;
  /** The lesson ids ("0-3") or day numbers ("2") a reset may name. */
  unitIds: readonly string[];
}

/** The scope a form sent, checked against the course; null when it doesn't make sense. */
export function readResetScope(course: ResetCourse, raw: { what?: unknown; ids?: unknown }): ResetScope | null {
  const what = raw.what;
  if (what === "all") return { what, ids: [] };
  if (what === "final") return course.hasFinal ? { what, ids: [] } : null;
  if (what !== "units" || !Array.isArray(raw.ids)) return null;
  const known = new Set(course.unitIds);
  const ids = [...new Set(raw.ids.filter((x): x is string => typeof x === "string"))];
  if (!ids.length || ids.length > known.size || ids.some((id) => !known.has(id))) return null;
  return { what, ids: course.unitIds.filter((id) => ids.includes(id)) };
}

/** Resetting the final (alone or with everything) takes the certificate back. */
export const revokesCertificate = (s: ResetScope) => s.what === "all" || s.what === "final";
export const resetsFinal = revokesCertificate;
