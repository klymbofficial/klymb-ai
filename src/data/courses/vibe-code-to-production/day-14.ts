import type { CourseModule } from "../types";
import { h2, h3, p, ul, ol, note, tip, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 14 of Vibe Code to Production: two videos, Part A and Part B. From the student handbook. */
export const day14: CourseModule = {
  slug: "day-14",
  number: 14,
  title: "Webhooks and money",
  summary: "Trust only real payment messages, and make every rupee add up.",
  minutes: 90,
  blocks: [
    clip("day-14-a", "Day 14 Part A: Webhooks and email", 4, { part: "Part A · Webhooks and email" }),
    clip("day-14-b", "Day 14 Part B: Taking money", 5, { part: "Part B · Taking money" }),

    h2("goal", "Goal"),
    p("Trust only real payment messages, and make every rupee add up. Two sittings of about 45 minutes. Check: `npm run check:day14`."),

    h2("part-a", "Part A: Webhooks and email"),
    note("The payment company tells you about one payment three times. How many payments do you save?", "Think first"),
    h3("Learn"),
    ul(
      "**A webhook is a doorbell.** The payment company calls your address when something happens, so you don't have to keep asking.",
      "**Anyone can ring a doorbell.** Check the signature first, on the original text of the message, before you read the JSON. If it doesn't match, answer 401.",
      "**Duplicates are normal.** Save each event's ID and skip it the second time.",
      "**Don't reject old Razorpay events.** Razorpay keeps retrying for 24 hours. If your server was down, those late messages are real payments.",
      "**Answer 200 quickly,** then do the work in your Day 13 queue.",
      "**Server-Sent Events** push updates to the page, like a radio. **WebSockets** are like a phone call, for two-way chat.",
      "**SPF, DKIM and DMARC** are three domain settings that keep your emails out of spam.",
    ),
    h3("Build it with me"),
    shell("npm run attack:day14-forged-webhook\nnpm run attack:day14-replay-webhook"),
    p("An unpaid order becomes \"paid\", and no money arrives. One payment is saved three times."),
    h3("Prompts for your AI"),
    prompt(`Secure the payment webhook: verify the provider's signature and timestamp using the official SDK, reject anything invalid with 401, store each event ID and skip duplicates, respond 200 immediately and process the event in a background job.

Razorpay retries for 24 hours, so do not reject old events; use the event ID to skip duplicates.

Show me the diff file by file.

To match our app:
- Check the signature on the raw request body, before you parse the JSON.
- After a real webhook, the order must show as paid within 15 seconds.`),
    p("Then make the order page update by itself:"),
    prompt("On the order page, show the payment status live with Server-Sent Events instead of asking again and again. A user may listen only to their own order. Close the connection when the order is paid or the page is closed. Show me the diff file by file."),
    h3("Your task"),
    ol(
      "Run the prompts. Is the signature checked before anything else happens? (Yes.)",
      "Does the webhook get a 403? Your Day 6 CSRF check is blocking it. Leave this one route out of that check, because the signature guards it.",
      "Run both attacks again. Expect 401 for the fake message, and one payment for the repeated one.",
      "Run `npm run check:day14`. The two Part A items should be green.",
    ),

    h2("part-b", "Part B: Taking money"),
    note("The browser tells your server, \"Payment successful.\" Do you mark the order as paid?", "Think first"),
    h3("Learn"),
    ul(
      "**Never touch card numbers.** The payment company's form collects them. The strict rules for card data are called PCI.",
      "**The browser can lie.** Only the server marks an order as paid, after it checks the signature.",
      "**Reconciliation:** every 10 minutes, compare your pending orders with the payment company's list, like a shopkeeper comparing the diary with the bank statement. Match the amount too.",
      "**Refund once.** Write \"refund started\" in the database first, with a unique rule. Then ask for the refund.",
      "**Count in paise.** In decimals, 0.1 + 0.2 is not exactly 0.3. ₹999.50 becomes 99950.",
      "**GST:** CGST and SGST inside one state, IGST between states. Confirm your own case with a CA.",
      "**Invoices** have numbers in order and are never edited. Use a credit note to correct one.",
    ),
    h3("Build it with me"),
    shell("npm run attack:day14-fake-browser-success\nnpm run attack:day14-drop-webhook\nnpm run attack:day14-refund-twice"),
    h3("Prompts for your AI"),
    prompt(`Review our Razorpay integration. An order must be marked paid only after the server verifies the payment signature, never from the browser. Add a reconciliation job that checks pending orders against Razorpay every 10 minutes. Make refunds idempotent. Show me every place where money amounts are calculated, and switch them to integer paise instead of floating point.

Keep existing API fields in rupees and add new paise fields.

Check that the paid amount matches the order.

To match our app:
- Build the reconciliation job in our existing route, POST /api/cron/reconcile, protected by CRON_SECRET.
- Each run checks every pending order, including one made a moment ago.`),
    p("Then add the tax invoice:"),
    prompt("Add GST lines and a running invoice number to the invoice PDF. Use CGST and SGST when the seller and buyer are in the same state, and IGST when they are not. Read the tax rate from one settings file, so my CA can confirm it. Show the seller's GSTIN by decrypting it on the server only. Never change an invoice after it is issued."),
    h3("Your task"),
    ol(
      "Run the prompts. Is an order marked paid only on the server? (Yes.) Is money stored as whole paise? (Yes.)",
      "Look at the partner API from Day 12. The old price field must still be in rupees. If it's in paise, a ₹12,999 phone shows up as ₹12,99,900.",
      "Run the three attacks again.",
      "Buy something from start to finish and open the invoice.",
    ),
    tip("The fake payment service behaves like Razorpay's test mode. No real money moves."),

    h2("check", "Check"),
    p("Run `npm run check:day14`. Your target is **5 of 5**. The email-domain item is a bonus and never counts."),
    note("\"If a customer paid but the order is pending, the webhook may be lost. A job asks the payment provider, checks the amount, and the server marks it paid. I never trust the browser.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check, one invoice PDF and three lines on the difference between \"the browser says paid\" and \"the server confirmed it\"."),
    tip("**Module 4 complete.** Once you pass today's quiz, the Module 4 assessment opens: 10 questions, pass mark 8."),
    p("**Bonus (only if you own a domain):** add SPF, DKIM and DMARC, then run `npm run attack:day14-email-dns -- yourdomain.com`."),
    p("**Share it:** \"I marked an order as paid without paying. Then I made sure nobody else can.\""),

    h2("quiz", "Day 14 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 14; Day 15 then opens the next day."),
    passQuiz(
      4,
      {
        q: "What do you check first when a webhook arrives?",
        options: ["Its signature", "The amount", "The customer's name", "The time of day"],
        answer: 0,
        why: "Anyone can ring a doorbell. Check the signature on the raw body before anything else.",
      },
      {
        q: "A webhook got lost, but the customer paid. What fixes the order?",
        options: ["The reconciliation job", "The customer emails you", "The browser's success message", "Nothing can"],
        answer: 0,
        why: "Every 10 minutes it asks the payment company about pending orders and checks the amount.",
      },
      {
        q: "How do you store ₹499.50?",
        options: ["As 49950 paise", "As 499.5", "As the text \"₹499.50\"", "As 500"],
        answer: 0,
        why: "Whole paise never have decimal errors. 0.1 + 0.2 is not exactly 0.3.",
      },
      {
        q: "The same payment event arrives three times. What do you do?",
        options: [
          "Save its event ID and skip it the second and third time",
          "Save three payments",
          "Reject all three",
          "Reject events older than 5 minutes",
        ],
        answer: 0,
        why: "Duplicates are normal. Razorpay retries for 24 hours, so old events can be real too.",
      },
      {
        q: "The browser says \"Payment successful\". When do you mark the order paid?",
        options: [
          "Only after the server verifies the payment signature",
          "Straight away",
          "When the user refreshes the page",
          "After the email is sent",
        ],
        answer: 0,
        why: "The browser can lie. Today's attack marked an order paid without any money.",
      },
      {
        q: "How do you make sure a refund happens only once?",
        options: [
          "Write \"refund started\" in the database first, with a unique rule, then ask for the refund",
          "Ask the admin to click once",
          "Refund, then check",
          "Disable the refund button for a minute",
        ],
        answer: 0,
        why: "The unique rule refuses a second refund row, so a double click can't pay twice.",
      },
    ),
  ],
};
