import type { CourseModule } from "../types";
import { h2, p, ul, ol, note, table, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 9 of Vibe Code to Production. From the student handbook. */
export const day09: CourseModule = {
  slug: "day-09",
  number: 9,
  title: "Fast queries",
  summary: "Make a slow page fast by measuring first, not by buying a bigger server.",
  minutes: 60,
  blocks: [
    clip("day-09", "Day 9 video: Fast queries", 6),

    h2("goal", "Goal"),
    p("Make a slow page fast by measuring first, not by buying a bigger server. Check: `npm run check:day9`."),
    note("A page is slow. Will a bigger server fix it?", "Think first"),

    h2("learn", "Learn"),
    ul(
      "**Measure, fix, measure again.** Don't guess.",
      "**p95** means 95 out of 100 requests were faster than this. An average hides your slowest users.",
      "**N+1 queries:** one query for the list, then one more for every item. It's like going to the market 24 times for 24 things. Ask for everything in one trip.",
      "**EXPLAIN** shows how the database found the answer. \"Seq Scan\" on a big table means it read every row.",
      "**An index** is like the one at the back of a book. Add it only where EXPLAIN shows a slow scan, because every index makes saving slower.",
      "**Pagination:** never send more than 50 items at a time. A cursor is a bookmark that lets you continue from the last item.",
      "**Connection pool:** requests share a few database connections, like customers sharing bank counters.",
      "**Read replicas and sharding** are for very large apps. Fix your queries first.",
    ),

    h2("build", "Build it with me"),
    shell("npm run attack:day09-load-products\nnpm run attack:day09-count-queries\nnpm run attack:day09-too-many-connections"),
    p("Write down four numbers: p95, errors, queries per request and failed connections. After the last script the app may fail for about 15 seconds. Wait, then carry on."),

    h2("prompt", "Prompts for your AI"),
    prompt(`This page is slow: GET /api/products. Count how many database queries it runs and show me the EXPLAIN output for the slowest ones. Fix N+1 queries by batching or joining, add only the indexes EXPLAIN shows are needed, add cursor pagination with a maximum page size of 50, and switch to the pooled connection string. Show before and after timings.

To match our app:
- Keep ?page= working too.`),
    p("Then run it for search, with one extra need:"),
    prompt('Now do the same for GET /api/search. Replace the ILIKE search with Postgres full-text search and an index. A partial word must still work: "pho" should find "phone". Hindi names must work too. Show me EXPLAIN before and after.'),

    h2("task", "Your task"),
    ol(
      "Run the prompts. Did the AI show timings before and after? (Yes.) Is each new index tied to a slow query? (Yes.) Is the page size capped at 50? (Yes.)",
      "Try the index migration on a Neon test branch first, then on your main one.",
      "On Vercel, make sure DATABASE_URL is the pooled string (its address contains -pooler). Keep DIRECT_URL direct, for migrations.",
      "Run the three attacks again and fill in this table:",
    ),
    table(
      ["Number", "Before", "After"],
      [
        ["p95 of the product list", "", ""],
        ["Errors out of 200 requests", "", ""],
        ["Database queries per request", "", ""],
        ["Failures out of 300 connections", "", ""],
      ],
    ),

    h2("check", "Check"),
    p("Run `npm run check:day9`. It takes about a minute. Your target is **4 of 4**, with p95 under 800 ms."),
    note("\"N+1 means one query for the list and one more for each item. I load it all with a join or include, then count the queries again.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check, your before-and-after table, and two lines on when you would add a read replica."),
    p("**Bonus:** compare the time for page 2,000 with page numbers and with a cursor."),
    p("**Share it:** your table, with the caption \"Same laptop. Same database. No bigger server.\""),

    h2("quiz", "Day 9 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 9; Day 10 then opens the next day."),
    passQuiz(
      4,
      {
        q: "A list of 24 items runs 25 queries. What is this called?",
        options: ["N+1", "A connection pool", "Sharding", "A cursor"],
        answer: 0,
        why: "One query for the list, then one more for each item. Load it all in one trip.",
      },
      {
        q: "How do you know where an index is needed?",
        options: ["EXPLAIN shows a slow scan", "Add one to every column", "The AI says so", "When the table has a long name"],
        answer: 0,
        why: "\"Seq Scan\" on a big table means it read every row. Index there, and only there.",
      },
      {
        q: "Why not put an index on every column?",
        options: ["Each one makes saving slower", "Indexes cost money each month", "Postgres allows only one", "They hide data"],
        answer: 0,
        why: "Every insert and update must change each index too.",
      },
      {
        q: "Why look at p95 and not the average time?",
        options: [
          "An average hides your slowest users",
          "p95 is always lower",
          "Averages are hard to calculate",
          "p95 counts only errors",
        ],
        answer: 0,
        why: "p95 tells you the time that 95 of 100 requests beat. The slowest 5 are real people too.",
      },
      {
        q: "A page is slow. What's the first step?",
        options: ["Measure it: count the queries and time it", "Buy a bigger server", "Add a read replica", "Rewrite it in a new language"],
        answer: 0,
        why: "Measure, fix, measure again. Today's fix needed no bigger server.",
      },
      {
        q: "What is a cursor in pagination?",
        options: [
          "A bookmark that lets you continue from the last item",
          "The mouse pointer",
          "A page number",
          "A database password",
        ],
        answer: 0,
        why: "Page 2,000 by number makes the database skip rows; a cursor starts right after the last one.",
      },
    ),
  ],
};
