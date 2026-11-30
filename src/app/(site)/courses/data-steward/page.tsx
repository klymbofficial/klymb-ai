import type { Metadata } from "next";
import { CourseOverview } from "@/components/course/course-overview";
import { getCourse } from "@/data/courses/registry";

/** A static route, not a /courses/[course] segment: see CourseOverview. */
const SLUG = "data-steward";

export function generateMetadata(): Metadata {
  const course = getCourse(SLUG);
  return course ? { title: course.title, description: course.tagline } : {};
}

export default function DataStewardOverviewPage() {
  return <CourseOverview slug={SLUG} />;
}
