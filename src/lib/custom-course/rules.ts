/**
 * Custom courses (Klymb for Business): the rules, kept free of the database
 * and of Next so they can be tested. A company describes what its people
 * need to learn and shares its documents; Klymb designs an outline, the
 * company approves it, the Klymb team produces the videos, and a quiz is
 * written after each video and a final assessment after the last one.
 */

export const REQUEST_STATUSES = ["draft", "outlining", "outline_ready", "producing", "delivered"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const STATUS_LABEL: Record<RequestStatus, string> = {
  draft: "Draft",
  outlining: "Designing outline",
  outline_ready: "Outline ready",
  producing: "In production",
  delivered: "Delivered",
};
export const STATUS_TONE: Record<RequestStatus, "grey" | "blue" | "amber" | "green"> = {
  draft: "grey",
  outlining: "blue",
  outline_ready: "amber",
  producing: "blue",
  delivered: "green",
};

export const LEVELS = ["beginner", "intermediate", "advanced"] as const;
export type Level = (typeof LEVELS)[number];
export const LEVEL_LABEL: Record<Level, string> = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

export const LIMITS = {
  title: 160,
  long: 4000,
  short: 400,
  videosMax: 30,
  docsPerCourse: 25,
  /** Vercel refuses request bodies over 4.5 MB, so a file must fit under it. */
  fileBytes: 4 * 1024 * 1024,
  /** Text kept per document. */
  docChars: 400_000,
  pasteChars: 200_000,
  glossary: 8000,
} as const;

export interface QuizSettings {
  per_lesson: number;
  final: boolean;
  final_count: number;
  pass_mark: number;
}
export const DEFAULT_QUIZ: QuizSettings = { per_lesson: 4, final: true, final_count: 15, pass_mark: 70 };

export interface Brief {
  title: string;
  goal: string;
  audience: string;
  level: Level;
  videos: number;
  outcomes: string;
  notes: string;
  quiz: QuizSettings;
}

const clampInt = (v: unknown, min: number, max: number, fallback: number) => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Reads the stored quiz settings, filling anything missing. */
export function readQuiz(v: unknown): QuizSettings {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return {
    per_lesson: clampInt(o.per_lesson, 2, 10, DEFAULT_QUIZ.per_lesson),
    final: typeof o.final === "boolean" ? o.final : o.final === "false" || o.final === "off" ? false : o.final === "true" || o.final === "on" ? true : DEFAULT_QUIZ.final,
    final_count: clampInt(o.final_count, 5, 50, DEFAULT_QUIZ.final_count),
    pass_mark: clampInt(o.pass_mark, 40, 100, DEFAULT_QUIZ.pass_mark),
  };
}

/** A working name from the company's message, until the outline gives a better one. */
export function titleFromPrompt(goal: string): string {
  const first = goal.split(/\n|(?<=[.!?])\s/)[0].trim().replace(/[.!?:;,]+$/, "");
  const words = first.split(/\s+/);
  const short = words.slice(0, 9).join(" ").replace(/[.!?:;,]+$/, "");
  return (words.length > 9 ? `${short}…` : short).slice(0, LIMITS.title) || "New course";
}

/**
 * Checks a brief from a form or the API. `base` keeps fields that weren't
 * sent. With `auto`, only the goal is needed: the name is taken from it for
 * now, and the outline chooses the real name and level.
 */
export function checkBrief(input: Record<string, unknown>, base?: Brief, auto = false): { ok: true; brief: Brief } | { ok: false; error: string } {
  const has = (k: string) => k in input && input[k] !== undefined;
  const goal = has("goal") ? str(input.goal, LIMITS.long) : base?.goal ?? "";
  if (!goal) return { ok: false, error: auto ? "Tell us what your people should learn." : "Say what your people should learn." };
  const title = (has("title") ? str(input.title, LIMITS.title) : base?.title ?? "") || (auto ? titleFromPrompt(goal) : "");
  if (!title) return { ok: false, error: "Give the course a name." };
  const levelIn = has("level") ? str(input.level, 20) : base?.level ?? "beginner";
  if (!(LEVELS as readonly string[]).includes(levelIn)) return { ok: false, error: "Pick a level." };
  return {
    ok: true,
    brief: {
      title,
      goal,
      audience: has("audience") ? str(input.audience, LIMITS.short) : base?.audience ?? "",
      level: levelIn as Level,
      videos: has("videos") ? clampInt(input.videos, 0, LIMITS.videosMax, 0) : base?.videos ?? 0,
      outcomes: has("outcomes") ? str(input.outcomes, LIMITS.long) : base?.outcomes ?? "",
      notes: has("notes") ? str(input.notes, LIMITS.long) : base?.notes ?? "",
      quiz: has("quiz") ? readQuiz(input.quiz) : base?.quiz ?? DEFAULT_QUIZ,
    },
  };
}

/** A brief may change only before it is approved, and not while the outline is being written. */
export const briefEditable = (s: RequestStatus) => s === "draft" || s === "outline_ready";
export const removable = (s: RequestStatus) => s === "draft" || s === "outline_ready";

// ── Company profile ─────────────────────────────────────────

export interface Profile {
  industry: string;
  about: string;
  audience: string;
  tone: string;
  avoid: string;
  glossary: string;
  video_header: string;
  spoken_name: string;
  primary_color: string | null;
  accent_color: string | null;
}
export const EMPTY_PROFILE: Profile = {
  industry: "", about: "", audience: "", tone: "", avoid: "", glossary: "",
  video_header: "", spoken_name: "", primary_color: null, accent_color: null,
};

const HEX = /^#[0-9a-f]{6}$/;
export function readHex(v: unknown): string | null {
  if (typeof v !== "string") return null;
  let s = v.trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(s)) s = `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
  return HEX.test(s) ? s : null;
}

export function checkProfile(input: Record<string, unknown>, base: Profile = EMPTY_PROFILE): Profile {
  const pick = (k: keyof Profile, max: number) => (k in input ? str(input[k], max) : (base[k] as string));
  const color = (k: "primary_color" | "accent_color") => (k in input ? readHex(input[k]) : base[k]);
  return {
    industry: pick("industry", 120),
    about: pick("about", LIMITS.long),
    audience: pick("audience", LIMITS.short),
    tone: pick("tone", LIMITS.short),
    avoid: pick("avoid", LIMITS.short),
    glossary: pick("glossary", LIMITS.glossary),
    video_header: pick("video_header", 80),
    spoken_name: pick("spoken_name", 120),
    primary_color: color("primary_color"),
    accent_color: color("accent_color"),
  };
}

export interface GlossaryEntry { term: string; meaning: string; said?: string }

/** "term = meaning" per line, optionally "| said as". Lines without "=" are skipped. */
export function parseGlossary(text: string): GlossaryEntry[] {
  const out: GlossaryEntry[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const eq = line.indexOf("=");
    if (!line || eq < 1) continue;
    const term = line.slice(0, eq).trim();
    const [meaning, said] = line.slice(eq + 1).split("|").map((s) => s.trim());
    if (!term || !meaning) continue;
    out.push(said ? { term, meaning, said } : { term, meaning });
  }
  return out.slice(0, 200);
}

// ── Video colours ───────────────────────────────────────────

/** The video background the colours must stay readable on. */
export const VIDEO_BG = "#0f1115";

function rgb(hex: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}
const toHex = (c: [number, number, number]) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Lightens a colour toward white only as much as needed to reach `ratio` on the video background. */
export function readableOnDark(hex: string, ratio = 4.5): string {
  if (contrast(hex, VIDEO_BG) >= ratio) return hex;
  const c = rgb(hex);
  for (let t = 0.05; t <= 1.0001; t += 0.05) {
    const mixed = toHex(c.map((v) => v + (255 - v) * t) as [number, number, number]);
    if (contrast(mixed, VIDEO_BG) >= ratio) return mixed;
  }
  return "#ffffff";
}

/** The colours the video actually uses: the company's, adjusted to stay readable. */
export function videoLook(profile: Pick<Profile, "primary_color" | "accent_color">, fallback: string) {
  const primary = profile.primary_color ?? fallback;
  const accent = profile.accent_color ?? primary;
  return { background: VIDEO_BG, primary: readableOnDark(primary), accent: readableOnDark(accent, 3) };
}

// ── Outline ─────────────────────────────────────────────────

export interface OutlineLesson {
  title: string;
  objective: string;
  covers: string;
  facts: string[];
  sources: string[];
}
export interface Outline { title: string; lessons: OutlineLesson[] }

/** The outline as Markdown the company can edit: # title, ## 1. Lesson, then labelled lines. */
export function outlineToMarkdown(o: Outline): string {
  const parts = [`# ${o.title}`];
  o.lessons.forEach((l, i) => {
    const lines = [`## ${i + 1}. ${l.title}`, "", `Objective: ${l.objective}`, `Covers: ${l.covers}`];
    if (l.facts.length) lines.push("Key facts:", ...l.facts.map((f) => `- ${f}`));
    if (l.sources.length) lines.push(`Sources: ${l.sources.join("; ")}`);
    parts.push(lines.join("\n"));
  });
  return parts.join("\n\n") + "\n";
}

/** Reads the Markdown back. Lessons are the "## " headings; anything unlabelled joins "covers". */
export function parseOutline(md: string): Outline | null {
  const text = md.replace(/\r\n/g, "\n");
  const title = (text.match(/^#\s+(.+)$/m)?.[1] ?? "").trim();
  const blocks = text.split(/^##\s+/m).slice(1);
  const lessons: OutlineLesson[] = [];
  for (const block of blocks) {
    const [head, ...rest] = block.split("\n");
    const lessonTitle = head.replace(/^\d+[.)]\s*/, "").trim();
    if (!lessonTitle) continue;
    const l: OutlineLesson = { title: lessonTitle.slice(0, 200), objective: "", covers: "", facts: [], sources: [] };
    let inFacts = false;
    const extra: string[] = [];
    for (const raw of rest) {
      const line = raw.trim();
      if (!line) continue;
      const label = line.match(/^(objective|covers|sources|key facts)\s*:\s*(.*)$/i);
      if (label) {
        const key = label[1].toLowerCase();
        inFacts = key === "key facts";
        if (key === "objective") l.objective = label[2];
        else if (key === "covers") l.covers = label[2];
        else if (key === "sources") l.sources = label[2].split(";").map((s) => s.trim()).filter(Boolean);
        continue;
      }
      if (inFacts && /^[-*]\s+/.test(line)) { l.facts.push(line.replace(/^[-*]\s+/, "")); continue; }
      inFacts = false;
      extra.push(line);
    }
    if (extra.length) l.covers = [l.covers, ...extra].filter(Boolean).join(" ");
    lessons.push(l);
  }
  if (!lessons.length) return null;
  return { title: title || lessons[0].title, lessons: lessons.slice(0, LIMITS.videosMax) };
}

// ── Scripts ─────────────────────────────────────────────────

export interface ScriptLine { id: string; say: string; source: string }

export function readScript(v: unknown): ScriptLine[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((l): l is Record<string, unknown> => !!l && typeof l === "object")
    .map((l, i) => ({ id: typeof l.id === "string" && l.id ? l.id : `L${i + 1}`, say: str(l.say, 2000), source: str(l.source, 300) }))
    .filter((l) => l.say);
}

/** The editable form: one line each, with the source after "EDITOR: source:" on the line below. */
export function scriptToText(lines: ScriptLine[]): string {
  return lines.map((l) => (l.source ? `${l.say}\nEDITOR: source: ${l.source}` : l.say)).join("\n\n");
}

export function textToScript(text: string): ScriptLine[] {
  const out: ScriptLine[] = [];
  for (const para of text.replace(/\r\n/g, "\n").split(/\n\s*\n/)) {
    const lines = para.split("\n").map((s) => s.trim()).filter(Boolean);
    const say = lines.filter((s) => !/^EDITOR:/i.test(s)).join(" ");
    const source = lines.find((s) => /^EDITOR:\s*source:/i.test(s))?.replace(/^EDITOR:\s*source:\s*/i, "") ?? "";
    if (say) out.push({ id: `L${out.length + 1}`, say: say.slice(0, 2000), source: source.slice(0, 300) });
  }
  return out;
}

/** A short, stable fingerprint of a script, so a quiz is rewritten only when its script changed. */
export function scriptHash(lines: ScriptLine[]): string {
  let h = 2166136261;
  for (const ch of lines.map((l) => l.say).join("\n")) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export const LESSON_STATUSES = ["planned", "script_draft", "script_approved", "ready"] as const;
export type LessonStatus = (typeof LESSON_STATUSES)[number];
export const LESSON_LABEL: Record<LessonStatus, string> = {
  planned: "Planned",
  script_draft: "Script in review",
  script_approved: "Recording",
  ready: "Ready",
};
export function lessonStatus(l: { script_status: string; video_key: string | null }): LessonStatus {
  if (l.video_key) return "ready";
  if (l.script_status === "approved") return "script_approved";
  if (l.script_status === "draft") return "script_draft";
  return "planned";
}

// ── Questions ───────────────────────────────────────────────

export interface Question {
  q: string;
  options: string[];
  answer: number;
  explanation: string;
  /** The line id or document the answer comes from. */
  cites: string;
  lesson?: number;
}

const BANNED_OPTION = /\b(all|none|both|neither) of the (above|options|answers)\b/i;

/**
 * Checks one generated question: four distinct options, one right answer,
 * no "all/none of the above", options of similar length, and an explanation.
 * Returns the reason it fails, or null.
 */
export function questionProblem(q: Question): string | null {
  if (!q.q || q.q.length < 10) return "question too short";
  if (q.options.length !== 4) return "needs four options";
  if (new Set(q.options.map((o) => o.trim().toLowerCase())).size !== 4) return "options repeat";
  if (q.options.some((o) => !o.trim() || BANNED_OPTION.test(o))) return "banned option";
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) return "answer out of range";
  if (!q.explanation || q.explanation.length < 10) return "no explanation";
  const lens = q.options.map((o) => o.length);
  const right = lens[q.answer];
  const others = lens.filter((_, i) => i !== q.answer);
  const avg = others.reduce((a, b) => a + b, 0) / others.length;
  // The right answer shouldn't give itself away by being far the longest.
  if (right > 20 && right > avg * 2.2) return "right answer much longer";
  return null;
}

/** Shuffles each question's options (deterministically from `seed`) so the right answer's position varies. */
export function shuffleOptions(qs: Question[], seed: string): Question[] {
  let s = 0;
  for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return qs.map((q) => {
    const order = [0, 1, 2, 3];
    for (let i = 3; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
  });
}

export function readQuestions(v: unknown): Question[] {
  const list = v && typeof v === "object" && Array.isArray((v as { questions?: unknown }).questions) ? (v as { questions: unknown[] }).questions : [];
  return list
    .filter((q): q is Record<string, unknown> => !!q && typeof q === "object")
    .map((q) => ({
      q: str(q.q, 1000),
      options: Array.isArray(q.options) ? q.options.map((o) => str(o, 400)) : [],
      answer: typeof q.answer === "number" ? q.answer : -1,
      explanation: str(q.explanation, 1500),
      cites: str(q.cites, 200),
      ...(typeof q.lesson === "number" ? { lesson: q.lesson } : {}),
    }))
    .filter((q) => !questionProblem(q));
}

// ── Exports ─────────────────────────────────────────────────

export const EXPORTS = [
  { key: "gift", label: "Moodle GIFT", file: "questions.gift.txt", type: "text/plain; charset=utf-8" },
  { key: "csv", label: "CSV", file: "questions.csv", type: "text/csv; charset=utf-8" },
  { key: "json", label: "JSON", file: "course.json", type: "application/json" },
  { key: "key", label: "Answer key", file: "answer-key.md", type: "text/markdown; charset=utf-8" },
  { key: "learner", label: "Learner copy", file: "learner-copy.md", type: "text/markdown; charset=utf-8" },
] as const;
export type ExportKind = (typeof EXPORTS)[number]["key"];
export const isExportKind = (v: string): v is ExportKind => EXPORTS.some((e) => e.key === v);

export interface ExportCourse {
  title: string;
  passMark: number;
  lessons: { no: number; title: string; questions: Question[] }[];
  final: Question[];
}

const giftEscape = (s: string) => s.replace(/([~=#{}:\\])/g, "\\$1").replace(/\n/g, " ");
const csvCell = (s: string | number) => {
  const v = String(s);
  // Neutralise spreadsheet formulas, then quote.
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
};
const LETTERS = ["A", "B", "C", "D"];

function sets(c: ExportCourse) {
  return [
    ...c.lessons.map((l) => ({ name: `Video ${l.no}: ${l.title}`, short: `V${l.no}`, questions: l.questions })),
    ...(c.final.length ? [{ name: "Final assessment", short: "Final", questions: c.final }] : []),
  ];
}

export function buildExport(kind: ExportKind, c: ExportCourse): string {
  const all = sets(c);
  if (kind === "json") return JSON.stringify(c, null, 2);
  if (kind === "gift") {
    return all
      .map((s) => [`$CATEGORY: ${giftEscape(c.title)}/${giftEscape(s.name)}`, "", ...s.questions.map((q, i) => {
        const opts = q.options.map((o, j) => `${j === q.answer ? "=" : "~"}${giftEscape(o)}`).join(" ");
        return `::${s.short}-Q${i + 1}:: ${giftEscape(q.q)} {${opts} ####${giftEscape(q.explanation)}}\n`;
      })].join("\n"))
      .join("\n");
  }
  if (kind === "csv") {
    const head = ["set", "number", "question", "option_a", "option_b", "option_c", "option_d", "answer", "explanation", "source"];
    const rows = all.flatMap((s) => s.questions.map((q, i) => [s.name, i + 1, q.q, ...q.options, LETTERS[q.answer], q.explanation, q.cites]));
    return [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\n") + "\n";
  }
  const withKey = kind === "key";
  const out = [`# ${c.title}${withKey ? " — answer key" : ""}`, "", `Pass mark: ${c.passMark}%`];
  for (const s of all) {
    out.push("", `## ${s.name}`);
    s.questions.forEach((q, i) => {
      out.push("", `**${i + 1}. ${q.q}**`, "", ...q.options.map((o, j) => `- ${LETTERS[j]}. ${o}`));
      if (withKey) out.push("", `Answer: ${LETTERS[q.answer]}. ${q.explanation}`);
    });
  }
  return out.join("\n") + "\n";
}
