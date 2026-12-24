import type { Metadata } from "next";
import { CourseLibrary } from "@/components/catalog/CourseLibrary";
import { shareTags } from "@/lib/share-card";

const about = { title: "Courses", description: "Every Klymb.ai course, by role and by industry, with what you can enrol in today and what is not available yet." };

export const metadata: Metadata = { ...about, ...shareTags("courses", about) };

export default function CoursesPage() {
  return <CourseLibrary />;
}
