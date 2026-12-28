import type { Course } from "../types";
import { VIBE_COURSE, VIBE_PATH } from "@/lib/vibe-course";
import { module1, module2, module3, module4, module5, module6, module7 } from "./assessments";
import { day00 } from "./day-00";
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

/**
 * Vibe Code to Production: a paid course (₹499, user, 28 Dec), Day 0 to
 * Day 21, one day at a time. Each day is one or two Hinglish videos (Part A,
 * Part B) with notes and a quiz; passing the quiz completes the day, and the
 * next opens the following calendar day. Each module ends with an assessment
 * from the student handbook. Videos are served by /api/courses/<slug>/video
 * from the R2 bucket under vibe-code-to-production/.
 *
 * Groups count days by place: Day 0 is the first (1), Day 21 the last (22).
 */
export const vibeCodeCourse: Course = {
  slug: VIBE_COURSE,
  title: "Vibe Code to Production",
  tagline: "Find it, fix it, prove it: make an AI-built shop ready for real users.",
  description:
    "A 21-day track for people who build with AI. You join VibeKart, a small shop built entirely with AI that works in a demo and isn't ready for real users. Each day you attack one kind of problem on your own copy, fix it with your AI tool, read every change, and prove the fix with an automatic check. Hinglish videos, copy-ready prompts, a quiz each day and an assessment after each module.",
  level: "Beginner · you've built something with AI",
  outcomes: [
    "Find and fix leaked keys, broken logins and data that anyone can open",
    "Read an AI's diff and reject the change it slipped in",
    "Make the database refuse bad data, and restore a backup you've actually tested",
    "Take money safely: signed webhooks, reconciliation and refunds that happen once",
    "Keep an AI chatbot honest, private and within a budget",
    "Make the app fast on a cheap phone and ready for two servers",
    "Ship behind tests, roll back in minutes and run a calm incident",
  ],
  skills: ["Web security", "Git and code review", "Databases", "Payments and webhooks", "AI safety and cost", "Performance", "Testing and CI", "Monitoring and incidents"],
  hero: {
    kind: "orbit",
    center: "AI-built app",
    nodes: [
      { label: "Find it", detail: "Run the day's attack on your own copy and see the problem yourself." },
      { label: "Fix it", detail: "Give your AI a precise prompt, then read every line it changed." },
      { label: "Prove it", detail: "The check turns green. \"Fixed!\" is not proof; the check is." },
      { label: "Explain it", detail: "Three lines in your own words, ready for an interview." },
    ],
  },
  modules: [day00, day01, day02, day03, day04, day05, day06, day07, day08, day09, day10, day11, day12, day13, day14, day15, day16, day17, day18, day19, day20, day21],
  pacing: "daily",
  app: VIBE_PATH,
  appHome: { name: "Vibe Code to Production", level: "21-day track · Day 0 to Day 21", tag: "Your course", note: "VibeKart's users, orders and keys are all fake." },
  unit: "Day",
  countFrom: 0,
  audio: "Hinglish audio",
  notesLabel: "Steps",
  groups: [
    { title: "Start here", from: 1, to: 1 },
    { title: "Foundations", from: 2, to: 4, assessment: module1 },
    { title: "Security", from: 5, to: 7, assessment: module2 },
    { title: "Data & Secrets", from: 8, to: 12, assessment: module3 },
    { title: "APIs, Background Work & Money", from: 13, to: 15, assessment: module4 },
    { title: "Building with AI", from: 16, to: 17, assessment: module5 },
    { title: "Performance, Scale & Polish", from: 18, to: 19, assessment: module6 },
    { title: "Ship & Operate", from: 20, to: 21, assessment: module7 },
    { title: "Capstone", from: 22, to: 22 },
  ],
};
