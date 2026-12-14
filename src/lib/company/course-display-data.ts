import "server-only";
import { readDisplay, type DisplayMap } from "@/lib/company/course-display";
import type { Db } from "@/lib/db/client";

/**
 * One company's course setting (0127). Before 0127 runs, or on a read error,
 * every course shows, as it did before the setting existed.
 */
export async function loadCourseDisplay(sql: Db, companyId: string): Promise<DisplayMap> {
  const { data, error } = await sql.row<{ course_display: unknown }>`
    select course_display from course.companies where id = ${companyId}::uuid
  `;
  if (error) {
    if (error.code !== "42703") console.error("course display read failed:", error.code, error.message);
    return {};
  }
  return readDisplay(data?.course_display);
}
