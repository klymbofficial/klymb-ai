import { sections as module1 } from "@/data/genai-rag/module-1";
import { sections as module2 } from "@/data/genai-rag/module-2";
import { sections as module3 } from "@/data/genai-rag/module-3";
import { sections as module4 } from "@/data/genai-rag/module-4";
import { sections as module5 } from "@/data/genai-rag/module-5";
import { sections as module6 } from "@/data/genai-rag/module-6";
import { sections as module7 } from "@/data/genai-rag/capstone";

export const home = "/course-preview/genai-rag";
export { GENAI_TITLE as courseTitle } from "@/data/genai-rag/catalog";
import { genaiModules } from "@/data/genai-rag/catalog";

export const modules = [
  ...genaiModules.map(({ no, ...info }, index) => ({
    id: String(no), ...info, sections: [module1, module2, module3, module4, module5, module6][index],
  })),
  { id: "capstone", sections: module7, title: "Build and test a document assistant", summary: "Bring together your knowledge base, hybrid search, citations and evaluation results in one repository." },
];

export type CourseModule = (typeof modules)[number];

export function moduleLabel(id: string) {
  return id === "capstone" ? "Capstone project" : `Module ${id}`;
}

export function sectionHref(id: string, slug = "overview", base = home) {
  const path = `${base}/modules/${id}`;
  return slug === "overview" ? path : `${path}/lessons/${slug}`;
}

export function mediaSlug(id: string, slug: string) {
  return id === "1" ? slug : `${id}/${slug}`;
}
