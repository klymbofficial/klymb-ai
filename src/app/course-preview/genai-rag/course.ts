import { sections as module1 } from "@/data/genai-rag/module-1";
import { sections as module2 } from "@/data/genai-rag/module-2";
import { sections as module3 } from "@/data/genai-rag/module-3";
import { sections as module4 } from "@/data/genai-rag/module-4";
import { sections as module5 } from "@/data/genai-rag/module-5";
import { sections as module6 } from "@/data/genai-rag/module-6";
import { modules as agenticModules } from "../agentic-ai/course";
import { AGENTIC, type EngineeringCourse, GENAI_FINAL, genaiModules } from "@/data/genai-rag/catalog";
import type { Progress } from "@/data/genai-rag/progress";

export const home = "/course-preview/genai-rag";
export { GENAI_TITLE as courseTitle } from "@/data/genai-rag/catalog";

// Both the preview and learner routes resolve direct links against this list.
export const modules = genaiModules.map(({ no, ...info }, index) => ({
  id: String(no), ...info, sections: [module1, module2, module3, module4, module5, module6][index],
}));

export const modulesFor = (course: EngineeringCourse) => course === AGENTIC ? agenticModules : modules;

export type CourseModule = (typeof modules)[number];

export function moduleLabel(id: string) {
  return `Module ${id}`;
}

export function sectionHref(id: string, slug = "overview", base = home) {
  const path = `${base}/modules/${id}`;
  return slug === "overview" ? path : `${path}/lessons/${slug}`;
}

export function mediaSlug(id: string, slug: string) {
  return id === "1" ? slug : `${id}/${slug}`;
}

// The last assignment can be passed before the updated progress reaches the page.
export function afterModule(no: number, base: string, progress?: Progress | null, units = modules) {
  const next = units[no];
  if (next) return { href: sectionHref(next.id, "overview", base), label: `Module ${next.id}` };
  if (progress?.certified) return { href: base + "/certificate", label: "View certificate" };
  if (progress && progress.final.tries >= GENAI_FINAL.tries) return null;
  return { href: base + "/labs/final", label: "Final assessment" };
}
