import { sections as module1 } from "@/data/genai-rag/module-1";
import { sections as module2 } from "@/data/genai-rag/module-2";
import { sections as module3 } from "@/data/genai-rag/module-3";
import { sections as module4 } from "@/data/genai-rag/module-4";
import { sections as module5 } from "@/data/genai-rag/module-5";
import { sections as module6 } from "@/data/genai-rag/module-6";
import { sections as module7 } from "@/data/genai-rag/capstone";

export const home = "/course-preview/genai-rag";
export const courseTitle = "Generative AI and RAG Engineering";

export const modules = [
  { id: "1", sections: module1, title: "Generative AI Foundations", summary: "Call a model from Python, refine a prompt, extract data and catch invented answers." },
  { id: "2", sections: module2, title: "Building a Knowledge Base", summary: "Parse and clean documents, then split them into chunks with metadata." },
  { id: "3", sections: module3, title: "Search: Keyword, Semantic and Hybrid", summary: "Combine keywords and embeddings, then rerank the results." },
  { id: "4", sections: module4, title: "Building RAG: From Question to Cited Answer", summary: "Connect search to a model, cite sources and handle follow-up questions." },
  { id: "5", sections: module5, title: "Types of RAG and When to Use Each", summary: "Compare parent-child retrieval, tables, graphs, multimodal and agentic RAG." },
  { id: "6", sections: module6, title: "Evaluation, Safety and Launch", summary: "Build a test set, measure quality and defend against hidden instructions." },
  { id: "capstone", sections: module7, title: "Build and test a document assistant", summary: "Bring together your knowledge base, hybrid search, citations and evaluation results in one repository." },
];

export type CourseModule = (typeof modules)[number];

export function moduleLabel(id: string) {
  return id === "capstone" ? "Capstone project" : `Module ${id}`;
}

export function sectionHref(id: string, slug = "overview") {
  const path = `${home}/modules/${id}`;
  return slug === "overview" ? path : `${path}/lessons/${slug}`;
}

export function mediaSlug(id: string, slug: string) {
  return id === "1" ? slug : `${id}/${slug}`;
}
