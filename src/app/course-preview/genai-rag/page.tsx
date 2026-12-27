import { devOnly } from "@/app/course-preview/dev-only";
import { CourseHome } from "@/components/company/learn/genai-rag/CourseHome";

export default function CoursePreview() {
  devOnly();
  return <CourseHome />;
}
