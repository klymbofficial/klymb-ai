/**
 * The AI Engineering course calendar, Dec 2026 – Feb 2027: nine 10-day
 * courses, a new one every week from 15 Dec (moved 10 days later on 12 Dec), so two always run at once.
 * Shown in the library as "The climb" (components/catalog/UpcomingClimb).
 *
 * Source: Klymb_AI_Engineering_Course_Calendar_Dec2026-Feb2027.pdf.
 * Dates are IST calendar days ("YYYY-MM-DD").
 */

export type PathId = "ai" | "ml" | "cloud";

export interface UpcomingCourse {
  slug: string;
  n: number;
  name: string;
  short: string;
  area: string;
  level: string;
  /** Kick-off day and last day, inclusive. */
  start: string;
  end: string;
  time: string;
  who: string;
  prereq: string;
  stack: string[];
  roles: string[];
  demand: string;
  plan: { days: string; title: string; text: string }[];
  capstone: string;
  /**
   * For a course off the climb (MORE_COURSES): the path it carries on from.
   * Its page shows that path's camps, then this course.
   */
  continues?: PathId;
}

export const PATHS: { id: PathId; name: string; color: string; route: number[] }[] = [
  { id: "ai", name: "AI Engineer", color: "#83050b", route: [1, 3, 6, 9] },
  { id: "ml", name: "ML / Platform Engineer", color: "#1f4f8f", route: [2, 4, 7] },
  { id: "cloud", name: "Cloud / Security Engineer", color: "#1d6a50", route: [1, 5, 8] },
];

export const UPCOMING: UpcomingCourse[] = [
  {
    slug: "claude-ai-engineer-bootcamp", n: 1, name: "Claude AI Engineer Bootcamp", short: "Claude AI Engineer",
    area: "AI Engineering", level: "Entry", start: "2026-12-15", end: "2026-12-24", time: "45 min a day",
    who: "Freshers and engineers with 0–2 years' experience; analysts who code.",
    prereq: "Basic Python (functions, lists, dicts). No AI background needed.",
    stack: ["Python", "Claude API", "Pydantic", "Streamlit", "Claude Code", "pytest"],
    roles: ["AI Engineer (entry)", "GenAI Developer", "AI Application Developer"],
    demand: "AI engineer is #1 on LinkedIn's Jobs on the Rise 2026.",
    plan: [
      { days: "1–2", title: "API foundations", text: "Messages API, tokens and cost, system prompts, chat memory, streaming." },
      { days: "3–4", title: "Reliable outputs", text: "Prompts measured on test sets; typed JSON with Pydantic; retries." },
      { days: "5–6", title: "Real-world inputs", text: "Images and PDFs; answers grounded in documents with sources; caching." },
      { days: "7–8", title: "Action and quality", text: "Tool use with human approval; test suites; quality vs cost." },
      { days: "9–10", title: "Ship it", text: "Claude Code workflow, a web UI and the capstone." },
    ],
    capstone: "Acme Helpdesk Bot: routes messages, answers from policies with sources, opens tickets only after approval.",
  },
  {
    slug: "applied-ml-deep-learning", n: 2, name: "Applied ML & Deep Learning for Engineers", short: "Applied ML & DL",
    area: "ML Engineering", level: "Foundation–Intermediate", start: "2026-12-22", end: "2026-12-31", time: "60–75 min a day",
    who: "Freshers and 1–2 year engineers moving into ML or AI roles.",
    prereq: "Python; basic statistics (mean, variance, probability).",
    stack: ["NumPy", "pandas", "scikit-learn", "XGBoost", "PyTorch", "Transformers", "SHAP", "FastAPI"],
    roles: ["Junior ML Engineer", "Data Scientist", "AI Engineer"],
    demand: "Over half of ML postings ask for classic ML and GenAI together.",
    plan: [
      { days: "1–2", title: "The ML workflow", text: "Framing, splits, leakage, baselines; regression and classification." },
      { days: "3–4", title: "Model quality", text: "Features, cross-validation, precision/recall, ROC-AUC, boosted trees." },
      { days: "5–6", title: "Deep learning in PyTorch", text: "Tensors, the training loop, regularisation; an image classifier." },
      { days: "7–8", title: "Transformers", text: "Embeddings, transfer learning; fine-tune a small text model." },
      { days: "9–10", title: "Notebook to service", text: "SHAP, saving models, a FastAPI endpoint, a model card." },
    ],
    capstone: "Claims-denial predictor: baseline → tuned model → explanations → REST API and model card.",
  },
  {
    slug: "rag-ai-search", n: 3, name: "RAG & AI Search Engineering", short: "RAG & AI Search",
    area: "AI Engineering", level: "Intermediate", start: "2026-12-29", end: "2027-01-07", time: "60–75 min a day",
    who: "Engineers building chat, search or Q&A over company knowledge.",
    prereq: "Claude AI Engineer Bootcamp, or experience calling an LLM API from Python.",
    stack: ["Python", "Claude API", "Embeddings", "pgvector / Chroma", "BM25", "Rerankers", "FastAPI"],
    roles: ["AI Engineer", "GenAI Developer", "Search / Relevance Engineer"],
    demand: "RAG is one of the most common skills in AI engineer postings.",
    plan: [
      { days: "1–2", title: "Documents in", text: "PDFs, HTML and tables; chunking; metadata for filters and citations." },
      { days: "3–4", title: "Search that works", text: "Vector and hybrid search; filters and permissions." },
      { days: "5–6", title: "Better retrieval", text: "Reranking, query rewriting; cited answers and honest \"I don't know\"." },
      { days: "7–8", title: "Measure it", text: "Golden sets, hit rate, faithfulness scored by an AI judge." },
      { days: "9–10", title: "Production RAG", text: "Caching, latency and cost budgets, access control, a RAG API." },
    ],
    capstone: "Policy and contracts assistant over 200+ documents with cited answers and an evaluation report.",
  },
  {
    slug: "data-engineering-for-ai", n: 4, name: "Data Engineering for AI", short: "Data Engineering",
    area: "Data Engineering", level: "Foundation–Intermediate", start: "2027-01-05", end: "2027-01-14", time: "60–75 min a day",
    who: "Freshers and 1–2 year engineers targeting data or AI data roles.",
    prereq: "Python and basic SQL (SELECT, WHERE, GROUP BY).",
    stack: ["SQL", "Python", "DuckDB / Postgres", "dbt", "Airflow", "PySpark", "Delta Lake", "Docker"],
    roles: ["Data Engineer", "Analytics Engineer", "AI Data Engineer"],
    demand: "About 40% of data engineer postings now mention AI.",
    plan: [
      { days: "1–2", title: "Modelling and SQL", text: "Joins, window functions, CTEs; star schemas; lakehouses." },
      { days: "3–4", title: "Batch pipelines", text: "Ingest from APIs and files, data-quality tests, Parquet." },
      { days: "5–6", title: "Transform and orchestrate", text: "dbt models and tests; Airflow DAGs, retries and alerts." },
      { days: "7–8", title: "Scale up", text: "PySpark; Delta tables; incremental, idempotent loads." },
      { days: "9–10", title: "Data for AI", text: "RAG document pipelines, embedding refresh, PII masking, lineage." },
    ],
    capstone: "Raw claims data → validated lakehouse → dbt models → ML features and a RAG-ready store, in Airflow.",
  },
  {
    slug: "cloud-devops-for-ai", n: 5, name: "Cloud & DevOps for AI Applications", short: "Cloud & DevOps",
    area: "Cloud & Platform", level: "Foundation–Intermediate", start: "2027-01-12", end: "2027-01-21", time: "60–75 min a day",
    who: "Developers and IT engineers who need to ship AI apps to production.",
    prereq: "Python, Git basics, comfort with the command line.",
    stack: ["Linux", "Docker", "AWS", "Bedrock", "Terraform", "GitHub Actions", "Kubernetes"],
    roles: ["Cloud Engineer", "DevOps Engineer", "Junior AI Platform Engineer"],
    demand: "AWS alone appears in over half of MLOps postings.",
    plan: [
      { days: "1–2", title: "Cloud fundamentals", text: "Linux and Git; regions, IAM and least privilege, networking." },
      { days: "3–4", title: "Containers", text: "Dockerise an AI API and run it on a managed container service." },
      { days: "5–6", title: "Infrastructure as code", text: "Terraform modules, secrets, serverless functions." },
      { days: "7–8", title: "CI/CD", text: "GitHub Actions: test, build, deploy; environments; rollbacks." },
      { days: "9–10", title: "AI in the cloud", text: "Managed AI services, cost controls, alarms, Kubernetes intro." },
    ],
    capstone: "Deploy an AI API to AWS with Terraform and CI/CD; destroy and rebuild it with one command.",
  },
  {
    slug: "agentic-ai-mcp", n: 6, name: "Agentic AI & MCP Engineering", short: "Agentic AI & MCP",
    area: "AI Engineering", level: "Intermediate", start: "2027-01-19", end: "2027-01-28", time: "60–75 min a day",
    who: "Engineers who have built LLM apps and want to build agents.",
    prereq: "Claude AI Engineer Bootcamp (or equivalent tool-use experience).",
    stack: ["Claude API", "Claude Agent SDK", "MCP", "Claude Code", "Postgres", "pytest"],
    roles: ["Agentic AI Engineer", "AI Engineer", "Automation Engineer"],
    demand: "Demand for agentic AI engineers in India grew 260%.",
    plan: [
      { days: "1–2", title: "Agent fundamentals", text: "The tool loop, planning, memory; when a workflow beats an agent." },
      { days: "3–4", title: "MCP servers", text: "Build tools, resources and prompts; connect them to Claude." },
      { days: "5–6", title: "Agent SDK", text: "Subagents, context management, long-running tasks." },
      { days: "7–8", title: "Multi-agent patterns", text: "Orchestrator–worker, evaluator–optimizer; human approvals." },
      { days: "9–10", title: "Safe and measurable", text: "Trajectory evals, cost limits, prompt-injection defence." },
    ],
    capstone: "An operations agent on three MCP servers that asks before acting and passes an eval suite.",
  },
  {
    slug: "mlops-llmops", n: 7, name: "MLOps & LLMOps Engineering", short: "MLOps & LLMOps",
    area: "ML Platform", level: "Intermediate", start: "2027-01-26", end: "2027-02-04", time: "60–75 min a day",
    who: "Engineers who build or run ML and LLM systems in production.",
    prereq: "Applied ML or Claude Bootcamp; Docker basics.",
    stack: ["MLflow", "FastAPI", "Docker", "GitHub Actions", "Langfuse", "Evidently", "Grafana"],
    roles: ["MLOps Engineer", "ML Platform Engineer", "LLMOps Engineer"],
    demand: "Demand for AI infrastructure skills grew 366% in a year.",
    plan: [
      { days: "1–2", title: "The ML lifecycle", text: "Experiment tracking, model registry and versioning with MLflow." },
      { days: "3–4", title: "Serving", text: "FastAPI + Docker; batch vs real-time; releases and rollbacks." },
      { days: "5–6", title: "Automation", text: "CI/CD for ML: tests, data checks, retraining triggers." },
      { days: "7–8", title: "LLMOps", text: "Prompt versioning, evals in CI, tracing, cost budgets." },
      { days: "9–10", title: "Monitoring", text: "Drift and quality alerts, dashboards, an incident runbook." },
    ],
    capstone: "One ML model and one LLM app in production: registry, eval gates, tracing and a working alert.",
  },
  {
    slug: "ai-security", n: 8, name: "AI Security Engineering", short: "AI Security",
    area: "Security", level: "Intermediate", start: "2027-02-02", end: "2027-02-11", time: "60–75 min a day",
    who: "Developers and security engineers securing AI apps and agents.",
    prereq: "Claude AI Engineer Bootcamp; basic web security concepts help.",
    stack: ["OWASP LLM Top 10", "MITRE ATLAS", "garak", "PyRIT", "Python", "Claude API"],
    roles: ["AI Security Engineer", "AppSec Engineer", "AI Risk Analyst"],
    demand: "AI security and risk analyst is the top in-demand entry-level AI role.",
    plan: [
      { days: "1–2", title: "Threat landscape", text: "OWASP LLM Top 10, MITRE ATLAS; threat-model an LLM app." },
      { days: "3–4", title: "Attacks", text: "Prompt injection, jailbreaks, exfiltration through tools (sandboxed)." },
      { days: "5–6", title: "Securing RAG and agents", text: "Access control, least-privilege tools, MCP security." },
      { days: "7–8", title: "Red-teaming", text: "Automated testing with garak and PyRIT; guardrails and detection." },
      { days: "9–10", title: "Operate securely", text: "Risk register, incident response, secure SDLC for AI." },
    ],
    capstone: "Red-team a vulnerable AI app, fix each finding and prove it with regression tests.",
  },
  {
    slug: "forward-deployed-engineer", n: 9, name: "Forward Deployed Engineer Program", short: "Forward Deployed",
    area: "Capstone Program", level: "Intermediate–Advanced", start: "2027-02-09", end: "2027-02-18", time: "75–90 min a day",
    who: "Engineers who want client-facing, build-and-ship AI roles.",
    prereq: "Claude AI Engineer Bootcamp + one of RAG, Agentic AI, or Cloud & DevOps.",
    stack: ["Claude API", "Agent SDK", "MCP", "REST", "OAuth / SSO", "Postgres", "Docker"],
    roles: ["Forward Deployed Engineer", "Solutions Engineer", "AI Implementation Engineer"],
    demand: "FDE postings rose over 1,000% in Jan–Aug 2026.",
    plan: [
      { days: "1–2", title: "Discovery", text: "Stakeholder interviews, process maps, success metrics, scoping." },
      { days: "3–4", title: "Enterprise systems", text: "REST APIs, OAuth, messy data and integration patterns." },
      { days: "5–6", title: "Rapid build", text: "Prototype an AI workflow (RAG + tools), demo-driven." },
      { days: "7–8", title: "Production-ready", text: "Evals, guardrails, monitoring, deploy, handover docs." },
      { days: "9–10", title: "Client delivery", text: "Executive demo, change requests, final presentation." },
    ],
    capstone: "A simulated client engagement: discovery brief, working pilot, eval results and an executive demo.",
  },
];

/**
 * Courses with a library card and their own page, like the climb's, but no
 * camp on the mountain. Numbered on from the climb.
 */
export const MORE_COURSES: UpcomingCourse[] = [
  {
    slug: "physical-ai-robotics", n: 10, name: "Physical AI & Robotics Engineering", short: "Physical AI",
    area: "Physical AI", level: "Intermediate", start: "2027-02-16", end: "2027-02-25", time: "60–75 min a day",
    who: "ML and software engineers who want to take AI off the screen and into robots, simulation first.",
    prereq: "Python and PyTorch basics; Applied ML & Deep Learning or equivalent. No robot hardware needed.",
    stack: ["Python", "ROS 2", "MuJoCo", "Isaac Sim", "OpenCV", "PyTorch", "LeRobot", "Gymnasium"],
    roles: ["Robotics Software Engineer", "Physical AI Engineer", "Perception Engineer"],
    demand: "Robotics and embodied-AI teams hire engineers who can work across ML and robots.",
    plan: [
      { days: "1–2", title: "Robots in simulation", text: "ROS 2 nodes, topics and transforms; a robot arm in MuJoCo; kinematics." },
      { days: "3–4", title: "Perception", text: "Camera and depth in sim; find and locate objects; poses in the robot's frame." },
      { days: "5–6", title: "Learning from demos", text: "Record teleoperated demos; train an imitation-learning policy with LeRobot." },
      { days: "7–8", title: "Vision-language-action", text: "Run an open VLA model on text instructions, with speed and workspace limits." },
      { days: "9–10", title: "Sim to real", text: "Domain randomisation, 100-trial evaluation, failure review and the capstone." },
    ],
    capstone: "A simulated arm that follows instructions like \"put the red block in the bin\", with a 100-trial success report.",
    continues: "ml",
  },
];

/** Every course with a library card and a page of its own: the climb's, then the rest. */
export const ROADMAP_COURSES: UpcomingCourse[] = [...UPCOMING, ...MORE_COURSES];

export const upcomingSlugs = new Set(ROADMAP_COURSES.map((c) => c.slug));

/** Today in IST as "YYYY-MM-DD". */
export const istDay = (d = new Date()) => new Date(d.getTime() + 5.5 * 3600_000).toISOString().slice(0, 10);

const dayMs = (s: string) => Date.parse(`${s}T00:00:00Z`);
export const daysBetween = (a: string, b: string) => Math.round((dayMs(b) - dayMs(a)) / 86_400_000);

export type Phase = "done" | "live" | "next" | "later";

/** Where a course stands on `today`: finished, running, the next to start, or later. */
export function phaseOf(c: UpcomingCourse, today: string): Phase {
  if (today > c.end) return "done";
  if (today >= c.start) return "live";
  const next = UPCOMING.find((u) => u.start > today);
  return next?.slug === c.slug ? "next" : "later";
}

/** "Sat 5 Dec" */
export const fmtDay = (s: string) =>
  new Date(`${s}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
