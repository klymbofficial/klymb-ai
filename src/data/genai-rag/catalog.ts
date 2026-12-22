export const GENAI = "genai-rag";
export const GENAI_TITLE = "Generative AI and RAG Engineering";
export const GENAI_PASS = 70;
export const GENAI_FINAL = { mark: GENAI_PASS, tries: 3 };

export const genaiHome = (company: string, course: EngineeringCourse = GENAI) => `/org/${company}/learning/${course}`;

export const genaiModules = [
  { no: 1, title: "Build with LLMs: From First API Call to Reliable Output", summary: "Call a model from Python, refine a prompt, extract data and catch invented answers." },
  { no: 2, title: "Turn Company Documents into an AI Knowledge Base", summary: "Parse and clean documents, then split them into chunks with metadata." },
  { no: 3, title: "Build a Hybrid Search Engine with Reranking", summary: "Combine keywords and embeddings, then rerank the results." },
  { no: 4, title: "Build a Perplexity-Style Answer Engine for Your Documents", summary: "Connect search to a model, cite sources and handle follow-up questions." },
  { no: 5, title: "Advanced RAG: Tables, Graphs, Images and Agents", summary: "Compare parent-child retrieval, tables, graphs, multimodal and agentic RAG." },
  { no: 6, title: "Evaluate, Secure and Launch Your RAG System", summary: "Build a test set, measure quality and defend against hidden instructions." },
];

export const genaiNeeds = (no: number) => [`check-${no}`];
export const genaiLabs = (no: number) => Array.from({ length: no === 6 ? 3 : 5 }, (_, i) => `${no}.${i + 1}`);
export const genaiActivityName = (lab: string) => lab === "final" ? "Final assessment" :
  lab.startsWith("check-") ? `Module ${lab.slice(6)} assignment` : `Lab ${lab}`;

export const AGENTIC = "agentic-ai-engineering";
export const AGENTIC_TITLE = "Agentic AI Engineering";
export type EngineeringCourse = typeof GENAI | typeof AGENTIC;
export const isEngineeringCourse = (value: unknown): value is EngineeringCourse => value === GENAI || value === AGENTIC;

export const agenticModules = [
  { no: 1, title: "Build Your First AI Agent from Scratch", summary: "Choose between a prompt, a workflow and an agent. Build a bounded tool loop that drafts replies from fictional support tickets." },
  { no: 2, title: "Connect Agents to Tools and Data with MCP", summary: "Define narrow tools, separate previews from writes and connect a local MCP client to a read-only server." },
  { no: 3, title: "Orchestrate Agents with LangGraph and Human Approval", summary: "Route requests in LangGraph, save state and resume a proposed change after human review." },
  { no: 4, title: "Build Agents That Remember and Work as a Team", summary: "Keep relevant facts, isolate preferences by user and compare one agent with a team of specialists." },
  { no: 5, title: "Test, Trace and Debug AI Agents", summary: "Build a repeatable test set, compare answers with ticket state and trace failures to their first wrong step." },
  { no: 6, title: "Secure Your Agents: Access, Prompt Injection and Limits", summary: "Enforce roles in code, handle untrusted ticket notes and stop repeated failures before they waste resources." },
];

export const courseInfo = {
  [GENAI]: {
    title: GENAI_TITLE, modules: genaiModules, preview: "/course-preview/genai-rag", media: "genai-rag",
    duration: "2:25",
    lead: "Build a Perplexity-style assistant that answers from your own documents and shows where each answer came from.",
    overview: "Start with a support question a model gets wrong. Then use retrieval-augmented generation (RAG) to find the right passage, answer from it and test the result.",
  },
  [AGENTIC]: {
    title: AGENTIC_TITLE, modules: agenticModules, preview: "/course-preview/agentic-ai", media: "agentic-ai",
    duration: "3:23",
    lead: "Build a Python helpdesk agent that can look up a ticket, propose a change and wait for approval.",
    overview: "Follow six fictional Acme tickets through one local prototype. Use scripted model replies, MCP and LangGraph to test each decision. Start with basic Python, JSON and API concepts. No paid model access is required.",
  },
};
