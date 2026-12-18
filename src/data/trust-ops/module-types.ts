/**
 * The eight modules of AI Content Integrity & Trust Operations (user,
 * 17 Dec): each has the module video, notes on its lessons, the learner
 * workbook as lessons (src/data/trust-ops/lessons) and a module check. The notes are short summaries of the
 * workbook, which holds everything in full. A check is a Lab of choice tasks,
 * so it is scored, stripped and recorded like the labs (course.lab_attempts,
 * as 'check-N').
 */
import type { ChoiceTask, Lab } from "./types";

export type ModuleNote = { no: string; title: string; points: string[] };

export type TrustModule = {
  no: number;
  title: string;
  /** One line under the title: what the module is about. */
  subtitle: string;
  /** Length of the module video, in minutes. */
  videoMinutes: number;
  /** The workbook's own estimate of the whole module, such as "About 2 h". */
  duration: string;
  /** Why the module exists, in two or three sentences. */
  why: string;
  notes: ModuleNote[];
  takeaways: string[];
  check: Lab;
};

const IDS = ["a", "b", "c", "d"] as const;

/** A fixed shuffle seeded by the question's text: the same order every time, for everyone. */
function shuffled<T>(items: readonly T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909);
    const j = (h >>> 0) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * One multiple-choice question; `right` is the index of the correct option
 * as written. The options are shuffled (user, 17 Dec: the workbooks put most
 * right answers second, so "always pick B" passed): a fixed order per
 * question, with ids a–d given after shuffling. A scale (L1–L4, short
 * labels in order) keeps its order.
 */
export function q(id: string, prompt: string, options: string[], right: number, why: string, group = "*"): ChoiceTask {
  const scale = options.every((o) => o.length <= 3);
  const order = scale ? options.map((_, i) => i) : shuffled(options.map((_, i) => i), `${id}|${prompt}`);
  return { id, kind: "choice", group, prompt, options: order.map((from, i) => ({ id: IDS[i], label: options[from] })), key: IDS[order.indexOf(right)], why };
}

/** Pass mark for a module check, in per cent: 6 of 8. */
export const CHECK_PASS = 75;

/** A module check as a lab: one section of questions, scored on submit. */
export function moduleCheck(no: number, moduleTitle: string, tasks: ChoiceTask[], passMark = CHECK_PASS): Lab {
  const need = Math.ceil((passMark / 100) * tasks.length);
  return {
    no: `check-${no}`,
    slug: `check-${no}`,
    module: no,
    moduleTitle,
    kind: "check",
    title: `Module ${no} check`,
    minutes: 10,
    summary: `${tasks.length} questions on this module. ${need} right to pass; retakes allowed.`,
    setup: "Answer every question, then submit. You'll see your score with the right answer and the reason for each question. Passing completes the module.",
    sections: [{ title: "Questions", brief: "Pick the best answer for each.", tasks }],
    pass: [{ group: "*", label: `${need} of ${tasks.length} right`, need: passMark }],
  };
}
