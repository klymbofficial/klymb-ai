import type { CourseModule } from "../types";
import { h2, p, ul, ol, note, tip, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 13 of Vibe Code to Production. From the student handbook. */
export const day13: CourseModule = {
  slug: "day-13",
  number: 13,
  title: "Work in the background",
  summary: "Make orders succeed in under a second, even when the email service is down.",
  minutes: 60,
  blocks: [
    clip("day-13", "Day 13 video: Work in the background", 5),

    h2("goal", "Goal"),
    p("Make orders succeed in under a second, even when the email service is down. Check: `npm run check:day13`."),
    note("Placing an order means four jobs: save it, send an email, make an invoice, tell the seller. How many should the customer wait for?", "Think first"),

    h2("learn", "Learn"),
    ul(
      "**Answer first, work later.** A waiter gives you a token at once and puts the slip in the kitchen line. The line is a queue. The cook is a worker.",
      "**Timeout:** stop waiting for a slow service after 5 seconds.",
      "**Retry with backoff:** wait 2, 4, 8, then 16 seconds. Add a little random time (jitter), so everyone doesn't retry together.",
      "**Dead letter queue:** after 5 failed tries, put the job in a separate list and alert someone.",
      "**Every job must be safe to run twice.** Give it a unique name, like email:order:130.",
      "**Circuit breaker and fallback:** stop calling a broken service for a while, and show a ready answer instead.",
      "**Cron jobs** run on a schedule. Use a lock so two copies never run together, and record every run.",
    ),

    h2("build", "Build it with me"),
    shell("npm run attack:day13-email-down\nnpm run attack:day13-always-fail-job\nnpm run attack:day13-cron-overlap"),
    p("The customer waits a long time and sees an error, but the order is in the database. The admin gets the same report three times."),

    h2("prompt", "Prompts for your AI"),
    prompt(`Place Order currently sends the email, creates the invoice and notifies the seller before it responds. Move those three steps to background jobs using a Postgres-based queue. Give every outside call a 5-second timeout, retries with exponential backoff and jitter (max 5), and a dead letter queue with an alert. Make each job safe to run twice. The order must respond in under 1 second even when email is down.

Add a lock so the daily digest can never run twice at once.

Show me the diff file by file.

To match our app:
- Show failed jobs to admins at GET /api/admin/dead-letters, with the email address or order number.`),
    p("If the AI makes a separate worker, ask one more thing:"),
    prompt('What is the exact command to start this worker on my laptop? Add it to package.json as "worker". What happens to the jobs if I stop the worker and start it again later?'),

    h2("task", "Your task"),
    ol(
      "Run the prompt. Does the order answer before the email is sent? (Yes.) Does every outside call have a timeout? (Yes.) Does the cron job have a lock? (Yes.)",
      "Try the migration for the jobs table on a Neon test branch, then on your main one.",
      "Keep the worker running. In http://localhost:4000/console, switch the email service off. Place an order, then switch it back on and watch the email arrive.",
      "Run the cron attack again. The admin should get one report.",
    ),
    tip("On your live site, Vercel doesn't keep a server running all the time. A real launch would use your host's queue service for this."),

    h2("check", "Check"),
    p("Run `npm run check:day13` with your worker running. It can take 3 minutes. Your target is **3 of 3**."),
    note("\"I save the order and answer at once. The email is a background job with a timeout and retries. After five failures it goes to a dead letter queue and I get an alert.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check, the order time before and after, and three lines on why an email problem should never stop a sale."),
    p("**Bonus:** stop the worker, place three orders, and start it again. Do all three emails arrive, once each?"),
    p("**Share it:** \"The email service was down, so nobody could buy anything. Now they can.\""),

    h2("quiz", "Day 13 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 13; Day 14 then opens the next day."),
    passQuiz(
      4,
      {
        q: "What should the customer wait for when they place an order?",
        options: [
          "Only for the order to be saved",
          "The email, the invoice and the seller's message too",
          "Until the email is opened",
          "Nothing: answer before saving",
        ],
        answer: 0,
        why: "Save, answer, then do the rest as background jobs.",
      },
      {
        q: "A job has failed five times. Where does it go?",
        options: ["To the dead letter queue, with an alert", "It's deleted", "It retries forever", "Back to the customer"],
        answer: 0,
        why: "A separate list, and someone is told, so nothing fails silently.",
      },
      {
        q: "Why must a job be safe to run twice?",
        options: [
          "The worker can stop before it writes \"done\", so the job runs again",
          "Queues always run jobs twice",
          "To make it faster",
          "It doesn't need to be",
        ],
        answer: 0,
        why: "A unique job name like email:order:130 makes the second run do nothing.",
      },
      {
        q: "Why add jitter to retries?",
        options: [
          "So everyone doesn't retry at the same moment",
          "To make retries slower on purpose for users",
          "Jitter encrypts the request",
          "To skip the timeout",
        ],
        answer: 0,
        why: "Without it, every failed job retries together and knocks the service over again.",
      },
      {
        q: "The daily digest cron sent the admin three copies. What fixes it?",
        options: ["A lock, so two copies never run together", "A longer timeout", "Sending it weekly", "Deleting the logs"],
        answer: 0,
        why: "Record each run and hold a lock while it works.",
      },
      {
        q: "How long should the app wait for a slow outside service?",
        options: ["About 5 seconds, then stop and retry later", "As long as it takes", "One minute", "It should never call outside services"],
        answer: 0,
        why: "A timeout stops one slow service from holding everything else up.",
      },
    ),
  ],
};
