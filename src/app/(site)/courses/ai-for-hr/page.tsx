import type { Metadata } from "next";
import { CourseOverview } from "@/components/course/course-overview";
import { getCourse } from "@/data/courses/registry";

/** A static route, not a /courses/[course] segment: see CourseOverview. */
const SLUG = "ai-for-hr";

export function generateMetadata(): Metadata {
  const course = getCourse(SLUG);
  return course ? { title: course.title, description: course.tagline } : {};
}

/** AI for HR Practitioners: free with a sign-in, one day at a time. */
export default function AiForHrOverviewPage() {
  return <CourseOverview slug={SLUG} />;
}
