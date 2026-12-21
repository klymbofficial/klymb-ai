import { AGENTIC } from "@/data/genai-rag/catalog";
import { CourseHome } from "@/components/company/learn/genai-rag/CourseHome";

export default function CoursePreview() {
  return <CourseHome course={AGENTIC} />;
}
