import type { CourseModule } from "../types";
import { h2, h3, p, ul, ol, note, tip, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 18 of Vibe Code to Production: two videos, Part A and Part B. From the student handbook. */
export const day18: CourseModule = {
  slug: "day-18",
  number: 18,
  title: "Ready for a spike",
  summary: "Make the server fast, stop a memory leak, and run two copies without losing logins or orders.",
  minutes: 90,
  blocks: [
    clip("day-18-a", "Day 18 Part A: Fast on the server", 5, { part: "Part A · Fast on the server" }),
    clip("day-18-b", "Day 18 Part B: Surviving a spike", 5, { part: "Part B · Surviving a spike" }),

    h2("goal", "Goal"),
    p("Make the server fast, stop a memory leak, and run two copies without losing logins or orders. Two sittings of about 45 minutes. Check: `npm run check:day18`."),

    h2("part-a", "Part A: Fast on the server"),
    note("A seller changes a price. When does the customer see it: now, in 5 minutes, or never?", "Think first"),
    h3("Learn"),
    ul(
      "**A cache is your fridge.** The database is the market. Keep what you use often close by.",
      "**Old food is the risk.** Remove an item from the cache when it changes (invalidation), and give everything an expiry time (TTL).",
      "**Show from the cache, sell from the database.** Never use cached stock at checkout.",
      "**Memory leak:** a list that only grows until the server crashes. Take two heap snapshots and compare them to find it.",
      "**Load test:** a trial run before opening day. Only ever on your own app.",
      "**Cold start:** on serverless hosts, the first visitor waits for the shutter to open. Small code opens faster.",
    ),
    h3("Build it with me"),
    shell("npm run attack:day18-stale-price\nnpm run attack:day18-leak"),
    p("The old price stays. Memory grows and doesn't come back down."),
    h3("Prompt for your AI"),
    prompt(`Profile GET /api/products/1 under load and show me where the time goes. Cache product reads in memory (in-memory for now) with a 5-minute TTL, and invalidate the cache whenever a product is updated. Look for memory leaks: global collections that only grow, intervals or listeners that are never cleared. Use the load script (npm run load) to send 200 users at once to that route, and show me the before and after results.

Never use the cache to decide stock at checkout.

To match our app:
- After a price change, GET /api/products/<id> must show the new price within 5 seconds.`),
    h3("Your task"),
    ol(
      "Run the prompt. Is the cached product removed when the seller updates it? (Yes.)",
      "Try a one-minute load test first:",
    ),
    shell("npm run load -- --users 50 --minutes 1"),
    ol("Now run the full one. It takes 10 minutes plus the build, so leave the laptop alone:"),
    shell("npm run load"),
    ol("Commit the new file in load-results/. The check reads it."),

    h2("part-b", "Part B: Surviving a spike"),
    note("You run two servers instead of one. Will the app work without any changes?", "Think first"),
    h3("Learn"),
    ul(
      "**Vertical scaling** makes one counter bigger. **Horizontal scaling** opens more counters.",
      "**A load balancer** sends each visitor to a counter and skips closed ones. **Autoscaling** opens more by itself. Always set a maximum, or the bill grows by itself too.",
      "**Stateless:** a server must remember nothing. Keep sessions, cache, counters and files in one shared place, such as the database or Redis.",
      "**Eventual consistency:** a review count can be 2 seconds old. Stock and payments can't.",
      "**Graceful shutdown:** when the host sends SIGTERM, take no new customers, finish the current ones, then close.",
    ),
    h3("Build it with me"),
    ol("Stop `npm run dev`, then start two copies of the app:"),
    shell("npm run two-servers"),
    ol(
      "Log in at http://localhost:3000 and refresh five times. You stay logged in, because you moved sessions to the database on Day 4.",
      "Stop a server in the middle of an order:",
    ),
    shell("npm run attack:day18-sigterm"),
    h3("Prompt for your AI"),
    prompt(`Make this app safe to run on several instances. Find everything stored in server memory or on local disk (sessions, uploads, caches, rate-limit counters) and move it to the database. Add a SIGTERM handler that stops accepting new requests, finishes in-flight ones within 25 seconds, then exits. Then I'll test it with npm run two-servers, which runs two copies of the app behind a simple load balancer.

Keep the limits and cache times the same.

To match our app:
- In src/instrumentation.ts, remove the line that stops the server at once. Next.js already finishes running requests.`),
    h3("Your task"),
    ol(
      "Run the prompt. Is anything shared still kept in server memory? (No.) Does SIGTERM let running requests finish? (Yes.)",
      "Start two servers again. Change a price as the seller, then refresh the product five times. The price must be the same every time.",
      "Run the SIGTERM attack again. The order should be completed.",
      "Run `npm run check:day10` and `npm run check:day12` again. Stock and partner limits must still hold.",
    ),

    h2("check", "Check"),
    p("Run `npm run check:day18`. Your target is **7 of 7**."),
    note("\"Before adding a second server, I look for anything kept in memory or on disk. I move sessions, cache, counters and files to a shared store, then add health checks and graceful shutdown.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check, your load-test file, and three lines on what breaks first when you add a second server, and why."),
    tip("**Module 6 complete.** Once you pass today's quiz, the Module 6 assessment opens: 8 questions, pass mark 7."),
    p("**Bonus:** run `npm run load -- --rate 0` to find your app's breaking point. What fails first?"),
    p("**Share it:** your load-test numbers: users, requests, errors and p95."),

    h2("quiz", "Day 18 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 18; Day 19 then opens the next day."),
    passQuiz(
      4,
      {
        q: "What is the main risk of a cache?",
        options: ["It can show old data", "It uses the internet", "It deletes the database", "It slows reads down"],
        answer: 0,
        why: "Invalidate on every change, and give everything a TTL.",
      },
      {
        q: "With two servers, a limit of 60 requests lets 120 through. Why?",
        options: ["Each server keeps its own count", "The limit doubles at night", "Load balancers add requests", "The database counts twice"],
        answer: 0,
        why: "Counters in server memory aren't shared. Move them to the database.",
      },
      {
        q: "What should a server do when it gets SIGTERM?",
        options: [
          "Finish the current requests, then stop",
          "Stop at once",
          "Ignore it",
          "Restart itself forever",
        ],
        answer: 0,
        why: "Graceful shutdown: no new customers, finish the current ones, then close.",
      },
      {
        q: "Should checkout read stock from the cache?",
        options: [
          "No. Show from the cache, sell from the database",
          "Yes, it's faster",
          "Only on sale days",
          "Only for logged-in users",
        ],
        answer: 0,
        why: "Cached stock can be old, and you would sell items you don't have.",
      },
      {
        q: "You add a second server and users get logged out on refresh. Why?",
        options: [
          "Sessions were kept in one server's memory",
          "The second server is broken",
          "Cookies don't work with two servers",
          "The database is too slow",
        ],
        answer: 0,
        why: "A server must remember nothing. Keep sessions in a shared place.",
      },
      {
        q: "Why always set a maximum on autoscaling?",
        options: ["Or the bill grows by itself too", "Hosts require exactly two servers", "More servers make it slower", "Autoscaling can't start without one"],
        answer: 0,
        why: "A flood of traffic, or an attack, would keep opening counters you pay for.",
      },
    ),
  ],
};
