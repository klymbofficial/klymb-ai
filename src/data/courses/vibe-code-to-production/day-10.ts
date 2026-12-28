import type { CourseModule } from "../types";
import { h2, p, ul, ol, note, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 10 of Vibe Code to Production. From the student handbook. */
export const day10: CourseModule = {
  slug: "day-10",
  number: 10,
  title: "Two people, one item",
  summary: "Sell the last item exactly once, even when 500 people tap Buy together.",
  minutes: 60,
  blocks: [
    clip("day-10", "Day 10 video: Two people, one item", 6),

    h2("goal", "Goal"),
    p("Sell the last item exactly once, even when 500 people tap Buy together. Check: `npm run check:day10`."),
    note("One item is left. The code checks the stock, then makes the order. If 500 people tap Buy at once, how many orders are made?", "Think first"),

    h2("learn", "Learn"),
    ul(
      "**Race condition:** two requests both see \"1 left\" before either one saves. The result depends on who gets there first.",
      "**Atomic update:** check and change the stock in one step. \"Take one away, but only if there's more than zero.\"",
      "**Transaction:** all steps happen, or none do. If payment fails, the order and the stock change are undone.",
      "**ACID** is the promise behind it: all or nothing, rules are kept, transactions don't disturb each other, and saved means saved.",
      "**Locks:** a row lock makes others wait. An optimistic lock checks at the end whether someone else changed the row. In a deadlock, two people wait for each other forever, so always lock items in the same order.",
      "**Idempotency:** pressing the lift button three times brings one lift. Give each checkout one key, so three taps make one order.",
    ),

    h2("build", "Build it with me"),
    p("Run the first script twice. The number changes each time, which is why this bug is easy to miss."),
    shell("npm run attack:day10-500-buyers\nnpm run attack:day10-triple-submit"),

    h2("prompt", "Prompt for your AI"),
    prompt(`Make checkout safe under concurrency. Wrap the stock check, stock decrement and order creation in one transaction, using an atomic update (stock = stock - 1 WHERE stock > 0) so stock can never go negative. Add an Idempotency-Key header on POST /orders, backed by a table, so retries return the first result. Write a test that fires 500 parallel purchases at 1 item in stock.

If the payment provider fails, leave no order and put the stock back.

Make the checkout page send one key per checkout and disable the button after the first tap.

To match our app:
- The same key from two different users must never clash.`),

    h2("task", "Your task"),
    ol(
      "Run the prompt. Are the stock check, the stock update and the order in one transaction? (Yes.) Does POST /orders read an Idempotency-Key? (Yes.) Did the AI add the 500-buyers test? (Yes.)",
      "Try the migration for the key table on a Neon test branch, then on your main one.",
      "Run both attacks again. Expect 1 order and 0 stock, then 1 order from three taps.",
      "Test the real page. Open /checkout and tap the pay button three times quickly. The check sends its own keys, so it can be green while the page still sends none. You should get one order.",
    ),

    h2("check", "Check"),
    p("Run `npm run check:day10`. Your target is **3 of 3**."),
    note("\"I check and reduce stock in one atomic step, keep the order and stock in one transaction, use an idempotency key for double taps, and test with many requests at once.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check, a screenshot of the 500-buyers result before and after, and three lines on why testing it alone would never show this bug. This is a strong fix for your Day 21 demo."),
    p("**Bonus:** set the stock to 3 and run many buyers. Do you get exactly 3 orders?"),
    p("**Share it:** \"500 people. 1 phone. Before: several orders. After: exactly one.\""),

    h2("quiz", "Day 10 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 10; Day 11 then opens the next day."),
    passQuiz(
      4,
      {
        q: "Why did you get a different number of orders each time you ran the 500-buyers script?",
        options: [
          "It depends on which requests arrive first",
          "The script is broken",
          "The database is random",
          "Your laptop was busy",
        ],
        answer: 0,
        why: "That is a race condition. It's also why testing alone, one tap at a time, never shows it.",
      },
      {
        q: "Payment fails halfway through checkout. What should be left behind?",
        options: ["No order, and the stock put back", "An unpaid order", "The stock reduced by one", "An error in the logs only"],
        answer: 0,
        why: "A transaction is all or nothing: undo the order and the stock change together.",
      },
      {
        q: "What makes three taps on Pay create one order?",
        options: ["The same idempotency key each time", "A faster server", "A longer timeout", "Asking the user to tap once"],
        answer: 0,
        why: "The server sees the same key and returns the first result instead of making a new order.",
      },
      {
        q: "Which update sells the last item exactly once?",
        options: [
          "stock = stock - 1 WHERE stock > 0, in one step",
          "Read the stock, then save stock - 1 in a second query",
          "Check the stock in the browser first",
          "Subtract one every few seconds",
        ],
        answer: 0,
        why: "An atomic update checks and changes in one step, so two buyers can't both see \"1 left\".",
      },
      {
        q: "How do you avoid deadlocks when locking several items?",
        options: [
          "Always lock items in the same order",
          "Never use locks",
          "Lock the whole database",
          "Retry forever",
        ],
        answer: 0,
        why: "A deadlock is two people waiting for each other. A fixed order means nobody waits in a circle.",
      },
      {
        q: "The check is green, but the checkout page sends no idempotency key. Is it fixed?",
        options: [
          "No. Test the real page too: the check sends its own keys",
          "Yes, the check is green",
          "Yes, keys are optional",
          "Only on phones",
        ],
        answer: 0,
        why: "Tap the real pay button three times quickly. You should still get one order.",
      },
    ),
  ],
};
