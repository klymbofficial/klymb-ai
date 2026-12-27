import { devOnly } from "@/app/course-preview/dev-only";
import { AGENTIC } from "@/data/genai-rag/catalog";
import { CourseHome } from "@/components/company/learn/genai-rag/CourseHome";

export default function CoursePreview() {
  devOnly();
  return <CourseHome course={AGENTIC} />;
}
