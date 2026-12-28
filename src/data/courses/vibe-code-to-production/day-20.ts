import type { CourseModule } from "../types";
import { h2, h3, p, ul, ol, note, tip, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 20 of Vibe Code to Production: two videos, Part A and Part B. From the student handbook. */
export const day20: CourseModule = {
  slug: "day-20",
  number: 20,
  title: "Watch it, fix it",
  summary: "Hear about problems before your users do, and handle an outage calmly.",
  minutes: 90,
  blocks: [
    clip("day-20-a", "Day 20 Part A: See problems first", 4, { part: "Part A · See problems first" }),
    clip("day-20-b", "Day 20 Part B: When it goes down", 5, { part: "Part B · When it goes down" }),

    h2("goal", "Goal"),
    p("Hear about problems before your users do, and handle an outage calmly. Two sittings of about 45 minutes. Check: `npm run check:day20`."),

    h2("part-a", "Part A: See problems first"),
    note("Which alert is best: a message for every error, more than 2% errors for 5 minutes, or one report every night?", "Think first"),
    h3("Learn"),
    ul(
      "**\"Something failed\" helps nobody.** Write logs like a form (structured logging): route, user ID, time taken. Never write passwords, keys or emails.",
      "**A request ID is a tracking number.** The same ID on every line tells one order's whole story.",
      "**Error tracking** (such as Sentry) tells you about new crashes: which page, how many users, which line.",
      "**Three dials are enough:** error rate, p95 speed and traffic.",
      "**Few alerts, each needing action.** Too many, and you'll mute them all.",
      "**Know this name:** tracing shows where one request spent its time.",
    ),
    h3("Prompt for your AI"),
    prompt(`Replace console.log with a structured JSON logger that adds a request ID, route, user ID (not email) and duration to every line and redacts secrets. Add Sentry for error tracking on frontend and backend. Suggest a dashboard with error rate, p95 latency and traffic, plus two alerts: error rate over 2% for 5 minutes, and p95 over 1.5 seconds.

Give background jobs a request ID too.

Show me 5 sample log lines.

To match our app:
- Every line sent to the log tool must be one JSON object with a requestId.`),
    h3("Build it with me"),
    ol(
      "Run the prompt first, because you need good logs for this game. Are logs in JSON with a request ID? (Yes.) Are secrets and emails kept out? (Yes.)",
      "Make a free Sentry account and set up your two alerts. If Sentry can't send from the browser, add its address to your CSP.",
      "Start the game. Three things break for 10 minutes, and the script won't tell you which:",
    ),
    shell("npm run attack:day20-hidden-failures"),
    h3("Your task"),
    ol(
      "Use only your logs, Sentry and dashboard. The log file is logs/collector.log. Write down all three failures, and how you found each one.",
      "Note the time your alert arrived. The goal is within 5 minutes.",
      "Only then look at the answer:",
    ),
    shell("npm run attack:day20-hidden-failures -- --reveal"),

    h2("part-b", "Part B: When it goes down"),
    note("The server is running, but the database is down. Is the app healthy?", "Think first"),
    h3("Learn"),
    ul(
      "**Two health checks.** /healthz asks, \"Is the shop open?\" /readyz asks, \"Is there anything on the shelves?\" Only /readyz checks the database.",
      "**Uptime monitor:** someone outside must ring your doorbell every few minutes. An alarm inside the house stops when the power does.",
      "**SLO is your own target.** 99.5% allows about 3.6 hours down each month. **SLA** is a written promise to customers, often with money attached.",
      "**Status page:** in the first 10 minutes, say what's broken, what's safe and when you'll write again. Host it somewhere else.",
      "**Blameless postmortem:** don't write \"Rahul made a mistake\". Write why the system let it happen. Every action gets an owner and a date.",
    ),
    h3("Prompt for your AI"),
    prompt(`Add /healthz (liveness, no dependencies) and /readyz (checks the database and queue with a 2-second timeout). Draft an SLO document for availability and checkout latency with realistic targets for a small startup. Then, from this incident timeline <paste your real timeline>, write a blameless postmortem: summary, impact, timeline, root cause, what went well, and action items with owners.

Show me /readyz answering 503 when the database is off.

To match our app:
- When the database is off, /readyz answers 503 within 3 seconds and /healthz still answers 200.
- Save the postmortem as POSTMORTEM.md in the project folder with these headings: Summary, Impact, Timeline, Root cause, What went well and Action items. Put the action items in a table: Action, Owner, Due.`),
    h3("Build it with me"),
    ol(
      "Use only the first part of the prompt now: the health checks and the SLO. Does /readyz check the database? (Yes.) Does /healthz work without it? (Yes.)",
      "Put the health checks live. Then make two monitors with a free tool such as UptimeRobot or Better Stack: one on your live site's /readyz, and one on a wrong link, on purpose, to test that alerts reach you.",
      "Make a simple status page on a different host.",
    ),
    h3("Your task"),
    ol("Start game day. It breaks the database for a copy of your app, for 10 minutes. Your real database is safe:"),
    shell("npm run attack:day20-db-outage"),
    ol(
      "Watch /healthz stay at 200 while /readyz changes to 503. Write down every time.",
      "Post a status update within 10 minutes. For example: \"7:42 PM: Checkout isn't working right now. Your money is safe. Next update at 8:00 PM.\"",
      "After the drill, copy docs/templates/POSTMORTEM.md to the project folder. Give the AI your real timeline and use the second part of the prompt. Don't let it invent events.",
    ),

    h2("check", "Check"),
    p("Run `npm run check:day20`. Your target is **3 of 3**. Then confirm the manual items yourself: your alert, the three failures you named, the uptime alert and the status update."),
    note("\"When production is down, I confirm what's broken, update the status page, roll back if we just released, and keep people informed. Then I write a blameless postmortem.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check, POSTMORTEM.md, a screenshot of your status update, and your three failures with how you found them. The postmortem is graded in the Module 7 assessment."),
    tip("**Module 7 complete.** Once you pass today's quiz, the Module 7 assessment opens: 10 questions, pass mark 8."),
    p("**Bonus:** write the status update you would post if you didn't know the cause yet."),
    p("**Share it:** \"I took my own database offline to practise a bad day. Here's what I learned.\""),

    h2("quiz", "Day 20 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 20; Day 21 then opens the next day."),
    passQuiz(
      4,
      {
        q: "What does a request ID give you?",
        options: ["Every log line for one request", "The user's password", "A faster server", "A list of all users"],
        answer: 0,
        why: "It's a tracking number: search for it and you see one order's whole story.",
      },
      {
        q: "Why doesn't /healthz check the database?",
        options: [
          "Restarting the server won't fix a database that's down",
          "The database is always up",
          "It would be too slow",
          "Health checks can't reach databases",
        ],
        answer: 0,
        why: "/healthz says the server is alive. /readyz says it can serve, and that one checks the database.",
      },
      {
        q: "What does a postmortem never do?",
        options: ["Blame a person", "List action items", "Show a timeline", "Name the root cause"],
        answer: 0,
        why: "Write why the system let it happen, so the fix is in the system.",
      },
      {
        q: "Which alert is best?",
        options: [
          "More than 2% errors for 5 minutes",
          "A message for every single error",
          "One report every night",
          "No alerts, just check the logs",
        ],
        answer: 0,
        why: "Few alerts, each needing action. One per error and you'll mute them all.",
      },
      {
        q: "Why must the uptime monitor run outside your app?",
        options: [
          "An alarm inside the house stops when the power does",
          "Outside tools are free",
          "Your app can't make requests",
          "It's the law",
        ],
        answer: 0,
        why: "If your server is down, a check inside it can't tell you.",
      },
      {
        q: "What goes in the first status update?",
        options: [
          "What's broken, what's safe and when you'll write again",
          "The root cause in detail",
          "Who made the mistake",
          "Nothing until it's fixed",
        ],
        answer: 0,
        why: "\"Checkout isn't working. Your money is safe. Next update at 8:00 PM.\"",
      },
    ),
  ],
};
