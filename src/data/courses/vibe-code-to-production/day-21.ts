import type { CourseModule } from "../types";
import { h2, p, ul, ol, note, warn, table, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 21 of Vibe Code to Production: the capstone. From the student handbook. */
export const day21: CourseModule = {
  slug: "day-21",
  number: 21,
  title: "Launch day",
  summary: "Answer the founder's question, \"Are we ready to launch?\", with proof.",
  minutes: 120,
  blocks: [
    clip("day-21", "Day 21 video: Launch day", 4),

    h2("goal", "Goal"),
    p("Answer the founder's question, \"Are we ready to launch?\", with proof. About 2 hours, with a live mentor round. Check: `npm run check`."),
    note("Your final check shows three red items. Which do you fix first?", "Think first"),

    h2("learn", "Learn"),
    ul(
      "**Fix the riskiest first.** User data and money come before slow pages. Slow pages come before colours.",
      "**One fix can disturb another.** An old day may turn red again. That's exactly why the full check exists.",
      "**Make the AI a reviewer, not a fixer.** First get the full list with proof. Then fix one item at a time.",
      "**\"Ready\" means proof:** green checks, no critical problems, a tested backup, working alerts, a practised rollback, and an honest list of what's left.",
    ),

    h2("build", "Build it with me"),
    p("Do this before your live round. Charge your laptop, keep `npm run mocks`, `npm run dev` and your worker running, and allow about half an hour:"),
    shell("npm run check"),
    p("Write down your score. Compare it with your Day 0 screenshot."),

    h2("prompt", "Prompts for your AI"),
    p("Paste the whole of CHECKLIST.md in place of the marked part:"),
    prompt("Act as a senior reviewer. Audit this app for production readiness using this checklist: <paste CHECKLIST.md here>. For each item, say pass, fail or unsure, with the file and line as evidence. Don't fix anything yet. Rank the failures by risk to users and to the business."),
    p("Use this prompt in the live round:"),
    prompt("Something in this app is wrong: <what you saw, and the steps>. Don't change any code yet. Look at the recent changes first. Tell me the most likely cause, the file and line, and how I can prove it. Then suggest the smallest fix and what else it could affect."),

    h2("task", "Your task"),
    ol(
      "**Final check (40 points).** Fix the red items, riskiest first, and run the full check again. In the audit: did the AI change any code? (No.) Does every failed item have a file and line? (Yes.) Are the failures ranked by risk? (Yes.) Check two or three \"pass\" answers yourself.",
      "**Live round (25 points).** Your mentor adds one new bug to a copy of your app. You have 30 minutes, and AI help is allowed. Follow your habits: see the bug yourself, look at what changed with `git diff`, write the cause in one line, give the AI a clear task and read its diff, then run the check your mentor gave you and explain the fix.",
      "**Demo (20 points).** Five minutes, on your laptop, where every feature works.",
      "**Your own project (15 points).** Run the audit prompt on an app you built before this course. List the three things you would fix first, and why.",
    ),
    table(
      ["Time", "What you show"],
      [
        ["1 min", "How the app is built: browser, server, database and outside services"],
        ["3 min", "Your three best fixes. For each: the problem, your fix, the proof"],
        ["1 min", "One postmortem: what broke and what you changed"],
      ],
      "The 5-minute demo",
    ),

    h2("check", "Check"),
    p("You pass with **70 out of 100** and no critical error, such as a secret key in the browser or an order that anyone can open."),
    note("\"I show proof. The checks are green, there are no critical issues, I've restored a backup, alerts are on and rollback is practised. What's left is written down.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your final score, your demo video or live demo, your postmortem and your audit list."),
    warn("Before you put your live link in a portfolio, follow \"Don't share the live link yet\" in SETUP.md. It closes the public test accounts."),
    p("**Bonus:** write a one-page case study: the problem, your three best fixes with numbers, and what you would do next."),
    p("**Share it:** your Day 0 and Day 21 scores side by side: \"21 days ago, I believed the AI when it said 'done'. Today I ask for proof.\""),

    h2("certificate", "Your certificate"),
    p("To earn it, pass all seven module assessments and score 70 or more in the capstone."),

    h2("quiz", "Day 21 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 21 and the course."),
    passQuiz(
      4,
      {
        q: "Three items are red on launch day. Which comes first?",
        options: [
          "The one that puts user data or money at risk",
          "The slowest page",
          "The one with the ugliest colours",
          "The easiest one",
        ],
        answer: 0,
        why: "User data and money, then slow pages, then colours.",
      },
      {
        q: "In an audit, should the AI fix things as it goes?",
        options: [
          "No. First the full list with proof",
          "Yes, it saves time",
          "Only the small things",
          "Only if it's sure",
        ],
        answer: 0,
        why: "Make the AI a reviewer first. Then fix one item at a time.",
      },
      {
        q: "What do you do before you change code in the live round?",
        options: [
          "See the bug yourself and find the cause",
          "Ask the AI to rewrite the file",
          "Run every attack script",
          "Restart the laptop",
        ],
        answer: 0,
        why: "See it, look at git diff, write the cause in one line, then give the AI a clear task.",
      },
      {
        q: "What does \"ready to launch\" mean?",
        options: [
          "Proof: green checks, no critical problems, a tested backup, working alerts and a practised rollback",
          "The AI says it's done",
          "The home page looks good",
          "The founder is happy",
        ],
        answer: 0,
        why: "Ready is proof, plus an honest list of what's left.",
      },
      {
        q: "You fixed today's red items and an old day's check turns red again. Why?",
        options: [
          "One fix can disturb another; that's why the full check exists",
          "The check is broken",
          "The database forgot",
          "It happens only on Sundays",
        ],
        answer: 0,
        why: "Run the full check again after every fix, not just today's.",
      },
      {
        q: "Which of these is a critical error that fails the capstone whatever the score?",
        options: [
          "An order that anyone can open",
          "A page title that's too long",
          "A slow product photo",
          "A missing favicon",
        ],
        answer: 0,
        why: "A secret key in the browser, or an order anyone can open, fails the capstone outright.",
      },
    ),
  ],
};
