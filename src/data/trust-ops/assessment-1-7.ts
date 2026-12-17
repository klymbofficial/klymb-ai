/**
 * Assessment 1.7 (user, 17 Dec): the real Module 1 assessment from the
 * client's Drive folder (2-Assessment). 25 minutes, eyes and ears only.
 * Part A: sort 20 items into the four buckets (15 to pass). Part B: name the
 * method for 10 (7 to pass). Both are needed. Two forms with different
 * items; a learner gets form A first, then they alternate on retakes. The key
 * is never shown (hideKey), only the score and which items were right.
 *
 * Media in R2 under trust-ops/1-7/ for both forms.
 */
import { CATEGORIES, METHODS } from "./labs-1-6";
import { FORM_A_A, FORM_A_B, FORM_B_A, FORM_B_B, type AssessmentItem } from "./assessment-1-7-items";
import type { CaseMedia, Lab } from "./types";

const ALT = { image: "A photo", video: "A video clip", audio: "An audio recording" } as const;

const filesOf = (it: AssessmentItem): CaseMedia[] => {
  const ext = it.type === "image" ? "jpg" : it.type === "video" ? "mp4" : "mp3";
  const main = { name: `${it.id}.${ext}`, alt: ALT[it.type] };
  return it.type === "audio" ? [main, { name: `${it.id}-spec.png`, alt: "The recording's spectrogram" }] : [main];
};

/** "a-a07" → "A7", "b-b10" → "B10": the item's number within its part. */
const label = (id: string) => `${id.split("-")[1][0].toUpperCase()}${Number(id.slice(-2))}`;

function form(name: "A" | "B", partA: AssessmentItem[], partB: AssessmentItem[]): Lab {
  return {
    no: "1.7",
    slug: "1-7",
    module: 1,
    moduleTitle: "Media Forensics I",
    kind: "assessment",
    hideKey: true,
    limitMinutes: 25,
    form: name,
    title: "Module 1 assessment",
    minutes: 25,
    summary: "Part A: sort 20 items into the four buckets (15 to pass). Part B: name the method behind 10 items (7 to pass). You need both to pass.",
    setup: "25 minutes, eyes and ears only: no detectors and no searching. Open photos full size and slow videos to a quarter speed. When the time runs out, your answers are submitted as they stand. You'll see your score and which items you got right, but not the answers, and a retake gives you a different set of items.",
    sections: [
      {
        title: "Part A · Sort",
        brief: "Put each item in its bucket: Authentic, Crude edit (ordinary tools, no AI), AI-edited (a real recording with one part changed by AI) or Fully synthetic (nothing was ever recorded).",
        tasks: [{
          id: "part-a", kind: "sort", group: "category",
          prompt: "Sort all 20 items.",
          buckets: CATEGORIES,
          items: partA.map((it) => ({ id: it.id, text: label(it.id), files: filesOf(it) })),
          key: Object.fromEntries(partA.map((it) => [it.id, it.bucket])),
          why: "",
        }],
      },
      {
        title: "Part B · Method",
        brief: "Every item here was made or changed by AI. Name the method behind each.",
        tasks: [{
          id: "part-b", kind: "sort", group: "method",
          prompt: "Name the method for all 10 items.",
          buckets: METHODS,
          items: partB.map((it) => ({ id: it.id, text: label(it.id), files: filesOf(it) })),
          key: Object.fromEntries(partB.map((it) => [it.id, it.method])),
          why: "",
        }],
      },
    ],
    pass: [
      { group: "category", label: "Part A: 15 of 20 sorted", need: 75 },
      { group: "method", label: "Part B: 7 of 10 methods", need: 70 },
    ],
  };
}

export const assessment17A = form("A", FORM_A_A, FORM_A_B);
export const assessment17B = form("B", FORM_B_A, FORM_B_B);

/** The form for a learner's next try: A first, then alternating. */
export const assessmentForm = (triesSoFar: number) => (triesSoFar % 2 === 0 ? assessment17A : assessment17B);
export const assessmentByForm = (f: unknown) => (f === "B" ? assessment17B : assessment17A);
