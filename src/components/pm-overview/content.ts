/**
 * What the AI for Project Managers overview shows beyond the course's own data:
 * the plan to check, and how the thirty days are filed. Pure, so it can be
 * tested against the course.
 */

/** What you typed, in the plan game. */
export const ASKED = "Move our 12 stores to a new checkout system by May 1. Ravi trains the staff.";

export interface PlanLine {
  text: string;
  /** AI made this up; you never said it. */
  guess: boolean;
  why: string;
}

/** The plan AI wrote from it. The idea is Day 1's; the plan isn't one the lesson or its practice uses. */
export const PLAN: PlanLine[] = [
  { text: "All 12 stores switch by May 1", guess: false, why: "You said so." },
  { text: "Each store closes for one day", guess: true, why: "Nobody has asked the stores." },
  { text: "Ravi trains the staff", guess: false, why: "You said so." },
  { text: "The old system stays on until June", guess: true, why: "When does that contract end?" },
  { text: "IT sets up two stores a week", guess: true, why: "Nobody has asked IT." },
];

export interface Folder {
  tab: string;
  title: string;
  about: string;
  /** Day numbers filed here, first and last. */
  from: number;
  to: number;
}

/** The thirty days, filed by the part of the job they cover. */
export const FOLDERS: Folder[] = [
  { tab: "Plan", title: "Question the first answer", about: "Plans, risks, summaries and estimates that look finished before anyone has checked them.", from: 1, to: 5 },
  { tab: "Time", title: "Find where the weeks go", about: "Shared dates, waiting, the one slow step, and the expert everybody needs.", from: 6, to: 9 },
  { tab: "Words", title: "Write so somebody decides", about: "Meeting notes, decisions, sponsor updates and reports that people act on.", from: 10, to: 13 },
  { tab: "Money", title: "Protect the date and the budget", about: "Small favors, late changes, spending that looks fine, and padding you can’t see.", from: 14, to: 18 },
  { tab: "Check", title: "Check what you can’t see", about: "The case against your plan, the source behind a summary, private data, and vendors.", from: 19, to: 23 },
  { tab: "Lead", title: "Let AI act, and lead the people", about: "Agents that need a limit, a team that’s gone quiet, and the call only you can make.", from: 24, to: 30 },
];
