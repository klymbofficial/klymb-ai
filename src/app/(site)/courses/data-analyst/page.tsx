import type { Metadata } from "next";
import { currentEmail } from "@/auth";
import { AnalystPanel } from "@/components/analyst/AnalystPanel";
import { CourseOverview } from "@/components/course/course-overview";
import { getCourse } from "@/data/courses/registry";
import { hasCourseAccess } from "@/lib/access";
import { ANALYST_JOIN_PATH } from "@/lib/analyst-course";
import { readRegistration } from "@/lib/analyst-registration";
import { readCourseProgress } from "@/lib/course-progress";
import { db } from "@/lib/db/client";
import { shareTags } from "@/lib/share-card";

/** A static route, not a /courses/[course] segment: see CourseOverview. */
const SLUG = "data-analyst";

export function generateMetadata(): Metadata {
  const course = getCourse(SLUG);
  if (!course) return {};
  const about = { title: course.title, description: course.tagline };
  return { ...about, ...shareTags(SLUG, about) };
}

/**
 * The course page: open to read about. Without a seat the start button leads
 * to free enrolment (or back into Module 1 once enrolled) and the interview
 * offer shows above the modules, with no fee named; with a seat it shows how
 * far they are from the interview.
 */
export default async function DataAnalystOverviewPage() {
  const course = getCourse(SLUG);
  const email = await currentEmail();
  const enrolled = email ? await hasCourseAccess(email, SLUG) : false;
  const registered = !!email && !enrolled && !!(await readRegistration(email));
  const start = registered && course
    ? { href: `/learn/courses/${SLUG}/${course.modules[0].slug}`, label: "Continue reading" }
    : { href: ANALYST_JOIN_PATH, label: "Start the course" };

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
      cta={enrolled ? undefined : start}
      aboveModules={course ? <AnalystPanel course={course} enrolled={enrolled} progress={progress} requested={requested} startHref={start.href} startLabel={start.label} /> : null}
    />
  );
}
