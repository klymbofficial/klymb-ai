import type { Course } from "../types";
import { day01 } from "./day-01";
import { day02 } from "./day-02";
import { day03 } from "./day-03";

/**
 * AI for HR Practitioners: a free B2C course, one day at a time (user, 24 Dec).
 * Each day is a narrated video with notes, practice and a quiz; passing the
 * quiz completes the day, and the next one opens the following calendar day.
 *
 * Days 1 to 3 are out. The other nine are listed as coming soon by their
 * lesson titles until their videos are made and their quizzes written. Videos are
 * served by /api/course-video from the R2 bucket under ai-for-hr/.
 */
export const aiForHrCourse: Course = {
  slug: "ai-for-hr",
  title: "AI for HR Practitioners",
  tagline: "Use AI for the HR work it is good at, and keep people on the decisions that need them.",
  description:
    "A beginner course for HR coordinators and generalists, one short day at a time. Each day starts from a real work situation, shows the skill step by step in a narrated video, then gives you a task to do alone and checks your work. No technical background needed. Every example is fictional.",
  level: "Beginner · no technical background needed",
  outcomes: [
    "Say what AI can do in HR work (draft, sort, summarize) and what stays with people (approving policy)",
    "Classify an HR task as draft, sort, summarize or approve",
    "Run the four-step check on any HR task: describe, name the action, check the stakes, decide who does what",
    "Identify one suitable HR task for AI and explain why it fits",
    "Follow the data habits before using an AI tool: allowed tools only, share only what the task needs",
    "Test each must-have in a job ad with one question, and count how many good people a stack of rules turns away",
    "Read an AI score: ask again, compare the low and the high, and let the job decide a tie",
  ],
  skills: ["AI in HR", "Task selection for AI", "Human review of AI output", "HR data privacy", "Fair screening criteria", "Reading AI scores"],
  hero: {
    kind: "orbit",
    center: "HR task",
    nodes: [
      { label: "Describe", detail: "Say the task in plain words, as if to a colleague." },
      { label: "Name the action", detail: "Draft, sort, summarize, or approve?" },
      { label: "Check the stakes", detail: "Judgment, accountability, and the data involved." },
      { label: "Decide", detail: "Who does what, and how a person checks the result." },
    ],
  },
  modules: [day01, day02, day03],
  pacing: "daily",
  app: "/learn/ai-for-hr",
  appHome: { name: "AI for HR", level: "Beginner · no technical background" },
  unit: "Day",
  upcoming: [
    "Shortlisting candidates: apply a fixed rule",
    "Fair selection: check for bias before deciding",
    "Onboarding: draft a first-week plan with AI",
    "Performance management: summarize work evidence",
    "Employee engagement: turn survey comments into themes",
    "HR analytics: read a simple trend",
    "AI ethics: choose the safer response",
    "Data privacy: protect HR information",
    "End-to-end HR case: use AI for hiring responsibly",
  ],
};
