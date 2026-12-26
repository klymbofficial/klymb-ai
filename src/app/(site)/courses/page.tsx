import type { Metadata } from "next";
import { CourseLibrary } from "@/components/catalog/CourseLibrary";
import { shareTags } from "@/lib/share-card";

const about = {
  title: "AI, Data & System Design Courses",
  description: "Explore courses in AI, data analysis and system design. Compare practical lessons and projects for engineers, product managers and HR professionals.",
};

export const metadata: Metadata = { ...about, ...shareTags("courses", about) };

export default function CoursesPage() {
  return <CourseLibrary />;
}
