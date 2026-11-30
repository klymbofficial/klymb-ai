import type { Metadata } from "next";
import { currentEmail } from "@/auth";
import { AnalystPanel } from "@/components/analyst/AnalystPanel";
import { CourseOverview } from "@/components/course/course-overview";
import { getCourse } from "@/data/courses/registry";
import { hasCourseAccess } from "@/lib/access";
import { ANALYST_JOIN_PATH, ANALYST_PRICE } from "@/lib/analyst-course";
import { readCourseProgress } from "@/lib/course-progress";
import { db } from "@/lib/db/client";
import { formatINR } from "@/lib/format";

/** A static route, not a /courses/[course] segment: see CourseOverview. */
const SLUG = "data-analyst";

export function generateMetadata(): Metadata {
  const course = getCourse(SLUG);
  return course ? { title: course.title, description: course.tagline } : {};
}

/**
 * The course page: open to read about, sold by enrolment. Without a seat the
 * start button becomes "Join" and the offer shows above the modules; with one
 * it shows how far they are from the interview.
 */
export default async function DataAnalystOverviewPage() {
  const course = getCourse(SLUG);
  const email = await currentEmail();
  const enrolled = email ? await hasCourseAccess(email, SLUG) : false;

  let requested = false;
  const progress = email && enrolled ? await readCourseProgress(email, SLUG) : { done: [], quiz: {} };
  if (email && enrolled) {
    const sql = db();
    const { data } = sql
      ? await sql.row<{ interview_requested_at: string | null }>`select interview_requested_at from course.course_registrations where email = ${email} and course = ${SLUG}`
      : { data: null };
    requested = !!data?.interview_requested_at;
  }

  return (
    <CourseOverview
      slug={SLUG}
      cta={enrolled ? undefined : { href: ANALYST_JOIN_PATH, label: `Join for ${formatINR(ANALYST_PRICE)}` }}
      aboveModules={course ? <AnalystPanel course={course} enrolled={enrolled} progress={progress} requested={requested} /> : null}
    />
  );
}
