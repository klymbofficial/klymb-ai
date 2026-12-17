/**
 * The labs of "AI Content Integrity & Trust Operations" (user, 15 Dec): the
 * ten hands-on labs of the training outline, simulated in the browser on
 * made-up case files. No real media is generated or shown; a case is a
 * written description plus the evidence a reviewer would have in front of
 * them (metadata, digital passport, watermark, detector scores, source trail).
 *
 * A lab is plain data. Every task carries its answer key; `publicLab()`
 * (src/lib/trust-ops/scoring.ts) strips the keys before a lab reaches the
 * browser, and the server scores a submission against the full lab.
 *
 * Inline text supports **bold** and *emphasis*.
 */

export type Choice = { id: string; label: string; hint?: string };

/** One piece of evidence on a case file: "C2PA manifest" → "Missing". */
export type Evidence = { label: string; value: string; tone?: "good" | "bad" | "warn" | "neutral" };

export type CaseFile = {
  /** Shown as the case's reference, such as "Case 3" or "Inject 2". */
  ref: string;
  title: string;
  media: "image" | "video" | "audio" | "text" | "ad" | "dashboard";
  /** What the reviewer sees or hears, in words. */
  description: string;
  evidence?: Evidence[];
  /**
   * The case's own media: a photo, a clip, a recording, a spectrogram. Kept
   * private in R2 under trust-ops/<lab slug>/<name> (in .data/ on a laptop)
   * and served only to people who have the lab; see src/lib/trust-ops/media.ts.
   * Name files neutrally ("x02.jpg", never "x02-fake.jpg"): the name reaches the browser.
   */
  files?: CaseMedia[];
  /**
   * Inputs to "generate" from (Lab 1.6, user, 17 Dec): the learner picks one
   * and sees the sample made from it. Replaces `files` when set.
   */
  inputs?: { label: string; files: CaseMedia[] }[];
};

/** One media file on a case. `alt` describes it for screen readers without giving away the clues. */
export type CaseMedia = { name: string; alt: string };

/** A dashboard snapshot for the surge labs: metric, value, normal. */
export type Metric = { label: string; value: string; normal?: string; tone?: "good" | "warn" | "bad" | "neutral" };

type TaskBase = {
  id: string;
  prompt: string;
  /** Pass rules add up tasks by group (see Lab.pass). */
  group: string;
  /** Points the task is worth; defaults in scoring.ts. */
  points?: number;
  /** Shown with the result: why the key is right. */
  why: string;
};

/** Pick every clue ID that fails, or every option that applies. Scored by overlap with the key (F1). */
export type TagTask = TaskBase & { kind: "tag"; options: Choice[]; key: string[] };

/** Sort items into buckets, one point each. */
export type SortTask = TaskBase & {
  kind: "sort";
  buckets: Choice[];
  /** An item may carry its own media (Lab 1.6's hunt, assessment 1.7), shown beside its picker. */
  items: { id: string; text: string; files?: CaseMedia[]; variants?: CaseMedia[][] }[];
  key: Record<string, string>;
  /** Per item, shown with the result (never before): its clues and the common mistake. */
  itemWhy?: Record<string, string>;
  /** Ask for a confidence with each item (not scored, kept with the answers). */
  confidence?: boolean;
};

/** One number, right within a tolerance. */
export type NumberTask = TaskBase & { kind: "number"; unit?: string; key: number; tolerance: number };

/** One option. Picking a `critical` option fails the whole lab, whatever the score. */
export type ChoiceTask = TaskBase & { kind: "choice"; options: Choice[]; key: string; critical?: string[] };

/**
 * A written record, checked for completeness: every field must hold at least
 * `min` characters and, when `mustMention` is set, one of those words. The
 * model answer is shown after submitting, for the learner to compare.
 */
export type RecordTask = TaskBase & {
  kind: "record";
  fields: { id: string; label: string; hint: string; min: number; mustMention?: string[] }[];
  model: string[];
};

export type Task = TagTask | SortTask | NumberTask | ChoiceTask | RecordTask;

/** The calculators a lab offers beside its tasks. */
export type Tool = "base-rate" | "rate-range" | "precision-recall" | "kappa" | "surge-cost";

/** A step of the lab: a brief, maybe a case or a dashboard, and its tasks. */
export type Section = {
  title: string;
  /** For timed labs: when the inject lands, such as "T+10 min". */
  at?: string;
  brief: string;
  cases?: CaseFile[];
  dashboard?: Metric[];
  tasks: Task[];
};

/** Passing needs every rule met: at least `need` per cent of the group's points. Group "*" is the whole lab. */
export type PassRule = {
  group: string;
  label: string;
  need: number;
  /**
   * Count items, not points: an item counts only when it is right in every
   * one of these sort tasks (Lab 1.6's hunt: method and category both right).
   */
  bothRight?: string[];
};

export type Lab = {
  /**
   * The outline's number, such as "1.6", as recorded in course.lab_attempts;
   * "check-3" for a module check and "final" for the final (0132).
   */
  no: string;
  /**
   * What it is (user, 17 Dec). A lab is practice; a check completes its module;
   * Module 1's assessment completes it too, with the check; the final leads
   * to the certificate. Defaults to "lab".
   */
  kind?: "lab" | "check" | "assessment" | "final";
  /** The key stays hidden after submitting: only the score and which items were right (the assessment and the final). */
  hideKey?: boolean;
  /** At most this many recorded attempts. */
  tries?: number;
  /** A countdown: answers submit as they stand when it runs out (assessment 1.7). */
  limitMinutes?: number;
  /** For a lab with more than one form (1.7): which this is, stored with the answers. */
  form?: string;
  /** For the URL: "1-6". */
  slug: string;
  module: number;
  moduleTitle: string;
  title: string;
  minutes: number;
  /** What the learner does and why, in a sentence or two. */
  summary: string;
  /** How the outline runs it live, and how this simulation differs. */
  setup: string;
  /** Reference tables to keep open while working (checklists, evidence levels, error codes). */
  reference?: { title: string; head: string[]; rows: string[][] }[];
  tools?: Tool[];
  /** Sections open one at a time, with a clock, like injects in a live exercise. */
  timed?: boolean;
  sections: Section[];
  pass: PassRule[];
};
