export const GENAI = "genai-rag";
export const GENAI_TITLE = "Generative AI and RAG Engineering";
export const GENAI_PASS = 70;
export const GENAI_FINAL = { mark: GENAI_PASS, tries: 3 };

export const genaiHome = (company: string) => `/org/${company}/learning/${GENAI}`;

export const genaiModules = [
  { no: 1, title: "Generative AI Foundations", summary: "Call a model from Python, refine a prompt, extract data and catch invented answers." },
  { no: 2, title: "Building a Knowledge Base", summary: "Parse and clean documents, then split them into chunks with metadata." },
  { no: 3, title: "Search: Keyword, Semantic and Hybrid", summary: "Combine keywords and embeddings, then rerank the results." },
  { no: 4, title: "Building RAG: From Question to Cited Answer", summary: "Connect search to a model, cite sources and handle follow-up questions." },
  { no: 5, title: "Types of RAG and When to Use Each", summary: "Compare parent-child retrieval, tables, graphs, multimodal and agentic RAG." },
  { no: 6, title: "Evaluation, Safety and Launch", summary: "Build a test set, measure quality and defend against hidden instructions." },
];

export const genaiNeeds = (no: number) => [`check-${no}`];
export const genaiLabs = (no: number) => Array.from({ length: no === 6 ? 3 : 5 }, (_, i) => `${no}.${i + 1}`);
export const genaiActivityName = (lab: string) => lab === "final" ? "Final assessment" :
  lab.startsWith("check-") ? `Module ${lab.slice(6)} assignment` : `Lab ${lab}`;
