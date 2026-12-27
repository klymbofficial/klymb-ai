import type { Course } from "../types";
import { day01 } from "./day-01";
import { day02 } from "./day-02";
import { day03 } from "./day-03";
import { day04 } from "./day-04";
import { day05 } from "./day-05";
import { day06 } from "./day-06";
import { day07 } from "./day-07";
import { day08 } from "./day-08";
import { day09 } from "./day-09";
import { day10 } from "./day-10";
import { day11 } from "./day-11";
import { day12 } from "./day-12";
import { day13 } from "./day-13";
import { day14 } from "./day-14";
import { day15 } from "./day-15";
import { day16 } from "./day-16";
import { day17 } from "./day-17";
import { day18 } from "./day-18";
import { day19 } from "./day-19";
import { day20 } from "./day-20";
import { day21 } from "./day-21";
import { day22 } from "./day-22";
import { day23 } from "./day-23";
import { day24 } from "./day-24";
import { day25 } from "./day-25";
import { day26 } from "./day-26";
import { day27 } from "./day-27";
import { day28 } from "./day-28";
import { day29 } from "./day-29";
import { day30 } from "./day-30";

/**
 * AI for Project Managers: a free B2C course, one day at a time (user, 26 Dec).
 * Each day is a narrated video with notes, practice and a quiz; passing the
 * quiz completes the day, and the next one opens the following calendar day.
 * All 30 days are out. Videos are served by /api/courses/<slug>/video from the
 * R2 bucket under ai-for-project-managers/.
 */
export const aiForProjectManagersCourse: Course = {
  slug: "ai-for-project-managers",
  title: "AI for Project Managers",
  tagline: "AI answers fast. Learn to find what it guessed, missed or smoothed over.",
  description:
    "An advanced course for people who already run projects, one day at a time for 30 days. Each day starts with a hard moment from a real kind of project, lets you decide first, then shows the thinking in a narrated video. You practice on a new case and pass a short quiz. Every company, person and number is fictional.",
  level: "Advanced · for working project managers",
  outcomes: [
    "Find what an AI plan guessed or left out, before your team commits to it",
    "Judge progress and money from finished work, not from percentages or the calendar",
    "Say how likely a shared date is when several teams must all be ready",
    "Turn AI notes, updates and reports into something a sponsor can decide on",
    "Price a late change by the finished work that it reopens",
    "Check AI’s work against the source, and ask it for the case against your own plan",
    "Give an AI agent a goal, a limit and a human check in the right place",
  ],
  skills: ["AI in project management", "Risk and assumption review", "Schedule and estimate judgment", "Reporting for decisions", "Vendor and change control", "Overseeing AI agents"],
  hero: {
    kind: "orbit",
    center: "AI’s answer",
    nodes: [
      { label: "Ask what it guessed", detail: "Which lines came from you, and which did it fill in?" },
      { label: "Go to the source", detail: "Finished work, the contract, the person who knows." },
      { label: "Look for what’s missing", detail: "The quiet warning, the wait, the line that isn’t there." },
      { label: "Decide", detail: "One clear request, with a date and a name." },
    ],
  },
  modules: [day01, day02, day03, day04, day05, day06, day07, day08, day09, day10, day11, day12, day13, day14, day15, day16, day17, day18, day19, day20, day21, day22, day23, day24, day25, day26, day27, day28, day29, day30],
  pacing: "daily",
  app: "/learn/ai-for-project-managers",
  appHome: { name: "AI for Project Managers", level: "Advanced · you already run projects" },
  unit: "Day",
  groups: [
    { title: "Question the first answer", from: 1, to: 5 },
    { title: "Find where the weeks go", from: 6, to: 9 },
    { title: "Write so somebody decides", from: 10, to: 13 },
    { title: "Protect the date and the budget", from: 14, to: 18 },
    { title: "Check what you can’t see", from: 19, to: 23 },
    { title: "Let AI act, and lead the people", from: 24, to: 30 },
  ],
};
