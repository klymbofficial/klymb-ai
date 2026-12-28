import type { CourseModule } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 11 of Vibe Code to Production: two videos, Part A and Part B. From the student handbook. */
export const day11: CourseModule = {
  slug: "day-11",
  number: 11,
  title: "Protect your users' data",
  summary: "Prove you can bring lost data back, then give users control over their own data.",
  minutes: 90,
  blocks: [
    clip("day-11-a", "Day 11 Part A: Don't lose data", 5, { part: "Part A · Don't lose data" }),
    clip("day-11-b", "Day 11 Part B: Data rights", 4, { part: "Part B · Your users' data rights" }),

    h2("goal", "Goal"),
    p("Prove you can bring lost data back, then give users control over their own data. Two sittings of about 45 minutes. Check: `npm run check:day11`."),

    h2("part-a", "Part A: Don't lose data"),
    note("Your host makes an automatic backup every day. Is your data safe?", "Think first"),
    h3("Learn"),
    ul(
      "**An untested backup is a guess.** It's like a spare key you've never tried in the lock. Restore one every month.",
      "**RPO** is how much data you can afford to lose. **RTO** is how long you can be down. Write both in your runbook.",
      "**Soft delete:** mark the order as deleted and hide it, like \"Recently Deleted\" on your phone. Then hide it everywhere: pages, links, reports and the data API.",
      "**Private files, short links.** Keep files in a private bucket. A signed link is like a movie ticket: for one file, for 5 minutes, with the server's stamp.",
      "**Never give an AI agent your production database address.** It writes the runbook. You run the commands.",
    ),
    h3("Build it with me"),
    p("The video restores from main. Restoring from staging is closer to a real accident: you recover the database that lost its data."),
    ol(
      "In Neon, open **Branches → New branch**. Name it staging, choose your main branch as the parent, and keep the current data. If you have an old staging, delete it first.",
      "Put its connection string (pooling off) in .env.local as `STAGING_DATABASE_URL`. Wait two minutes.",
      "Delete every order on that practice copy. The script refuses to touch your main database:",
    ),
    shell("npm run attack:day11-truncate-staging"),
    ol(
      "Now bring the orders back. Make another new branch with staging as the parent, from a time just before the one the script printed.",
      "Put that branch's string in `RESTORED_DATABASE_URL`. Do this today: Neon's free plan keeps only a few hours of history.",
      "Look at the open files:",
    ),
    shell("npm run attack:day11-list-bucket\nnpm run attack:day11-guess-invoice"),
    h3("Prompt for your AI"),
    prompt(`Don't run any destructive commands. Instead: write a step-by-step restore runbook for our database host, change order deletion to a soft delete with a deleted_at column (and filter it in every query), and switch file access to a private bucket with signed URLs that expire in 5 minutes. List every place that currently serves files publicly.

Show me the diff file by file.

To match our app:
- Keep our current routes. GET /api/files/invoice/<id> checks the owner, then gives a signed link on our own app.
- GET /api/storage/list must not show files to anyone, and the old public invoice links must stop working.`),
    h3("Your task"),
    ol(
      "Run the prompt. Did the AI run any delete or drop command? (No.)",
      "Compare the AI's runbook with what you did in Neon. Correct it, then add your RPO, your RTO and how long the restore took.",
      "Open an invoice from the orders list and from inside an order. Both links must work.",
      "Do all queries skip rows with deleted_at set, including the data API from Day 5? (Yes.)",
    ),

    h2("part-b", "Part B: Your users' data rights"),
    note("A user says, \"Delete my account.\" Do you delete their old orders too?", "Think first"),
    h3("Learn"),
    ul(
      "**Personal data (PII)** is anything that points to a person: name, phone, email, address.",
      "**Keep it out of logs.** Hide it in the logger, before the line is written. Then delete the old logs too.",
      "**Delete account:** really remove the personal data. If you must keep an order for tax, anonymise it: keep the amount and date, remove the person.",
      "**Export:** give users their own data, and only theirs.",
      "**Ask first.** No tracking before the visitor says yes. \"No\" must be as easy to press as \"Yes\".",
      "**An honest privacy page** says what you collect, why, who gets it and how long you keep it.",
      "**The law:** India has the DPDP Act, and the GDPR covers users in the EU. This is not legal advice. Ask a lawyer about your own case.",
    ),
    h3("Build it with me"),
    shell("npm run attack:day11-pii-in-logs\nnpm run attack:day11-delete-account\nnpm run attack:day11-analytics-before-consent"),
    h3("Prompts for your AI"),
    prompt(`Find every place this app logs or sends personal data: phone, email, address, OTP and IP. Add a redaction step to the logger. Add a delete-my-account flow that removes personal data and anonymises orders we must keep for tax, and an export endpoint that returns only the user's own data as JSON. Then list exactly what personal data we collect and where it goes, so I can write an honest privacy page.

To match our app:
- Use DELETE /api/me for deleting the account and GET /api/me/export for the export.
- Ask "Are you sure?" on the page. The DELETE route itself needs only the login, with no extra fields.`),
    p("The consent banner isn't in that prompt. Ask for it next:"),
    prompt("Add a consent banner for analytics. Send nothing to any analytics address until the visitor clicks Accept. Show Accept and Decline with the same size and style. Remember the choice, and add a link in the footer to change it later. Don't add any package."),
    h3("Your task"),
    ol(
      "Run both prompts and read the diffs.",
      "Write your privacy page from the AI's list. Say only what the app really does.",
      "Delete the old log file, logs/collector.log.",
      "Are phone numbers and OTPs hidden in the logs? (Yes.)",
    ),

    h2("check", "Check"),
    p("Run `npm run check:day11`. It takes about 6 minutes, because it waits to see that the invoice link really expires. Your target is **8 of 8**."),
    note("\"Every month I restore the backup into a separate copy, compare the row counts and note how long it took. A backup I haven't restored doesn't count.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check, your restore runbook (steps, RPO, RTO, time taken) and your privacy page. The runbook is graded in the Module 3 assessment."),
    tip("**Module 3 complete.** Once you pass today's quiz, the Module 3 assessment opens: 15 questions, pass mark 12."),
    p("**Bonus:** ask someone else to follow your runbook without your help. Where did they get stuck?"),
    p("**Share it:** \"Today I deleted a database on purpose. Then I brought it back.\""),
    warn("The delete script works only on your staging copy. Never point it, or an AI agent, at your main database."),

    h2("quiz", "Day 11 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 11; Day 12 then opens the next day."),
    passQuiz(
      4,
      {
        q: "How do you know a backup works?",
        options: [
          "You restored it and compared the data",
          "The host says it's daily",
          "The backup file is big",
          "Nobody has complained",
        ],
        answer: 0,
        why: "An untested backup is a guess. Restore it into a separate copy and compare the row counts.",
      },
      {
        q: "Why is a soft delete not enough when a user deletes their account?",
        options: [
          "The personal data is still there",
          "It's too slow",
          "It deletes the orders",
          "It breaks the login page",
        ],
        answer: 0,
        why: "Soft delete only hides the row. Remove the personal data, and anonymise orders you must keep.",
      },
      {
        q: "When may analytics start on a visitor's browser?",
        options: ["After the visitor agrees", "As soon as the page loads", "After 10 seconds", "Only on mobile"],
        answer: 0,
        why: "No tracking before yes, and \"No\" must be as easy to press as \"Yes\".",
      },
      {
        q: "What do RPO and RTO stand for in your runbook?",
        options: [
          "How much data you can afford to lose, and how long you can be down",
          "Two kinds of password",
          "The names of two database tables",
          "Read-only and real-time options",
        ],
        answer: 0,
        why: "Write both down, then measure them in a real restore.",
      },
      {
        q: "How should a customer get their invoice file?",
        options: [
          "The server checks the owner, then gives a signed link that expires in 5 minutes",
          "A public link that never expires",
          "The bucket's file list",
          "An email with the file name",
        ],
        answer: 0,
        why: "Private bucket, short link: like a movie ticket for one file.",
      },
      {
        q: "An order must be kept for tax, but the user deleted their account. What do you keep?",
        options: [
          "The amount and the date, without the person",
          "Everything, as it was",
          "Nothing: delete the order",
          "Only their phone number",
        ],
        answer: 0,
        why: "Anonymise it: the tax record stays, the person is removed.",
      },
    ),
  ],
};
