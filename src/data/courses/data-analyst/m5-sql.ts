import type { ClassifyVisual, CourseModule, DecisionVisual } from "../types";
import { h2, h3, p, ul, note, warn, example, table, code, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const WHICH_JOIN: DecisionVisual = {
  kind: "decision",
  start: "keep",
  nodes: {
    keep: {
      question: "Do you want only the rows that have a match in both tables?",
      options: [
        { label: "Yes: orders that have a member", next: "inner" },
        { label: "No: I need every row from one table, matched or not", next: "which" },
      ],
    },
    inner: {
      outcome: "INNER JOIN",
      text: "Returns rows where the key matches in both tables. Rows with no match on either side disappear, so check you are not dropping something you need.",
      tone: "success",
    },
    which: {
      question: "Which table must keep all its rows?",
      options: [
        { label: "The one on the left (FROM)", next: "left" },
        { label: "Both", next: "full" },
      ],
    },
    left: {
      outcome: "LEFT JOIN",
      text: "Keeps every row of the left table. Where there is no match, the right-hand columns are NULL. Add WHERE right.key IS NULL to find rows with no match, such as members who never ordered.",
      tone: "primary",
    },
    full: {
      outcome: "FULL OUTER JOIN",
      text: "Keeps every row of both. Useful for reconciling two lists. Expect NULLs on both sides.",
      tone: "primary",
    },
  },
};

const SAFE_HABITS: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "good", label: "Good habit" },
    { id: "bad", label: "Risky habit" },
  ],
  items: [
    { text: "SELECT * FROM members, then exporting the whole result to a personal laptop", bucket: "bad", why: "Pulls every column, including names and phone numbers, into an uncontrolled copy. Select only the fields you need." },
    { text: "Counting members by city with GROUP BY, with no names in the result", bucket: "good", why: "An aggregate answers the question without exposing individuals." },
    { text: "Working in the approved analytics environment, with read-only access", bucket: "good", why: "Read-only access cannot change live data, and the environment keeps the data inside controls." },
    { text: "Pasting a query result with customer phone numbers into a chat message to a colleague", bucket: "bad", why: "Chat tools are not approved channels for personal data, and the message cannot be recalled." },
    { text: "Adding LIMIT 100 while you explore a large table", bucket: "good", why: "Fewer rows, faster feedback, and less data in the output." },
    { text: "Using your admin account to run exploratory queries on the live database", bucket: "bad", why: "An admin account can change or delete data, and exploratory queries can slow the live system. Use a read-only account on a replica or warehouse." },
  ],
};

export const m5: CourseModule = {
  slug: "sql",
  number: 5,
  title: "Querying data with SQL",
  summary: "The queries an analyst writes every day: selecting, filtering, grouping, joining, ranking, and the traps that give wrong numbers.",
  minutes: 32,
  blocks: [
    h2("why", "Most of the work starts with a question to a database"),
    p("Data lives in relational databases, warehouses and files that behave like tables. **SQL** is the common language to ask them questions. Even if your daily tool is a dashboard product, the number it shows came from a query, and when it is wrong, SQL is how you find out why."),
    p("This module teaches the core, using a made-up retail database and PostgreSQL-style syntax. Other systems use small variations, such as the way they truncate dates. The ideas are the same."),
    note("Run the examples in any SQL tool you have: a local database, a free online sandbox or a spreadsheet's SQL add-in. Typing a query teaches more than reading one."),

    h2("tables", "Tables, rows and keys"),
    p("A table has **columns** (fields) and **rows** (records). A **primary key** identifies each row uniquely. A **foreign key** is a column that points to another table's primary key, which is how tables connect."),
    table(
      ["Table", "Columns", "Key"],
      [
        ["members", "member_id, name, city, status, joined_on", "member_id"],
        ["orders", "order_id, member_id, store_id, order_date, amount", "order_id (member_id points to members)"],
        ["stores", "store_id, city, format", "store_id"],
      ],
      "The three tables used in this module. Names and values are made up.",
    ),

    h2("select", "Select, filter, sort"),
    code("sql", "The basic shape", `SELECT city, status, joined_on     -- which columns
FROM members                      -- which table
WHERE status = 'A'                -- which rows
  AND joined_on >= DATE '2025-04-01'
ORDER BY joined_on DESC           -- in what order
LIMIT 100;                        -- how many`, "Read it in this order: FROM, WHERE, SELECT, ORDER BY, LIMIT. The database does not run it top to bottom."),
    ul(
      "**Select only what you need.** `SELECT *` pulls every column, including personal data you do not need.",
      "**Use `LIMIT` while exploring.**",
      "**Text goes in single quotes, dates as DATE '2025-04-01'.**",
      "**Comments** start with `--`. Use them to explain choices.",
    ),
    h3("NULL: the value that is not there"),
    p("`NULL` means *unknown or missing*. It is not zero and not an empty string, and it breaks the usual rules."),
    code("sql", "NULL handling", `-- wrong: nothing equals NULL, not even NULL
SELECT * FROM members WHERE city = NULL;

-- right
SELECT * FROM members WHERE city IS NULL;

-- COUNT(*) counts rows; COUNT(city) counts rows where city is not NULL
SELECT COUNT(*) AS rows, COUNT(city) AS with_city FROM members;

-- replace NULL with a label for reporting
SELECT COALESCE(city, 'Unknown') AS city FROM members;`),

    h2("group", "Group and summarise"),
    code("sql", "Counting and summing", `-- active members per city, biggest first
SELECT city, COUNT(*) AS members
FROM members
WHERE status = 'A'
GROUP BY city
ORDER BY members DESC;

-- revenue by month
SELECT date_trunc('month', order_date) AS month,
       SUM(amount)                      AS revenue,
       COUNT(DISTINCT member_id)        AS buyers
FROM orders
GROUP BY 1
ORDER BY 1;

-- only cities with at least 500 active members
SELECT city, COUNT(*) AS members
FROM members
WHERE status = 'A'
GROUP BY city
HAVING COUNT(*) >= 500;`, "WHERE filters rows before grouping. HAVING filters groups after. `GROUP BY 1` means the first selected column."),
    p("The common summaries are `COUNT`, `SUM`, `AVG`, `MIN` and `MAX`. `AVG` and `SUM` ignore NULLs, which can quietly change an average if many values are missing. Check how many were missing."),

    h2("join", "Joining tables"),
    p("A **join** combines rows from two tables on a key."),
    code("sql", "Inner and left joins", `-- revenue by member city (orders that have a matching member)
SELECT m.city, SUM(o.amount) AS revenue
FROM orders o
JOIN members m ON m.member_id = o.member_id
GROUP BY m.city;

-- members who have never ordered (keep every member, find non-matches)
SELECT m.member_id, m.city
FROM members m
LEFT JOIN orders o ON o.member_id = m.member_id
WHERE o.order_id IS NULL;`),
    visual(
      "Which join do I need?",
      "Answer each question to reach the join.",
      WHICH_JOIN,
      "When a result has fewer rows than you expect, suspect an inner join dropping unmatched rows. When it has more, suspect a join that repeats rows.",
    ),
    h3("The trap that doubles your revenue"),
    p("If you join to a table that has **several rows per key**, each row on your side is repeated for each match, and a sum counts it several times. This is called **fan-out**."),
    table(
      ["order_id", "amount", "payment lines for that order"],
      [
        ["1001", "1,200", "2 (card 700, voucher 500)"],
        ["1002", "800", "1"],
      ],
      "Orders worth 2,000 in total. Joining orders to payment lines gives three rows.",
    ),
    code("sql", "Fan-out and the fix", `-- wrong: order 1001 is counted twice, so revenue shows 3,200
SELECT SUM(o.amount)
FROM orders o
JOIN payments p ON p.order_id = o.order_id;

-- right: collapse the many side to one row per order first
SELECT SUM(o.amount)
FROM orders o
JOIN (SELECT DISTINCT order_id FROM payments) p ON p.order_id = o.order_id;`, "Always compare a total with a number you trust, such as the finance figure, after any join."),
    example("An analyst reports revenue of ₹3.2 crore. Finance says ₹2.0 crore. The cause is a join to a table with several lines per order. The fix is two lines, and the lesson is to check totals before and after every join.", "A real-looking mistake"),

    h2("advanced", "Subqueries, CTEs and window functions"),
    p("When a question has steps, break it up. A **common table expression (CTE)** names an intermediate result, so the query reads top to bottom."),
    code("sql", "A CTE and a window function", `-- each member's most recent order
WITH ranked AS (
  SELECT member_id, order_id, order_date, amount,
         ROW_NUMBER() OVER (
           PARTITION BY member_id
           ORDER BY order_date DESC
         ) AS rn
  FROM orders
)
SELECT member_id, order_id, order_date, amount
FROM ranked
WHERE rn = 1;`, "ROW_NUMBER() numbers rows within each member, newest first. Rows numbered 1 are the latest order. Window functions also compute running totals and moving averages."),
    ul(
      "**`PARTITION BY`** restarts the calculation for each group, as GROUP BY does, but keeps every row.",
      "**`ORDER BY`** inside `OVER` sets the order within each partition.",
      "**CTEs** make long queries readable. Name each step for what it produces.",
    ),

    h2("safe", "Querying safely"),
    p("You will often query data that includes personal information. The habits below keep you, and the data, out of trouble."),
    visual(
      "Good habit or risky habit?",
      "Place each habit. After each answer you see why.",
      SAFE_HABITS,
      "Most data leaks start with convenience: a quick export, a pasted result, an account with too much power.",
    ),
    ul(
      "**Ask for read-only access** and use it. Analysis does not need the power to change data.",
      "**Query a warehouse or replica** where one exists, not the live system.",
      "**Select the fewest columns**, and prefer aggregates to individual rows.",
      "**Do not paste personal data** into chat, email or online tools that are not approved.",
      "**Never build SQL by joining user input into text.** If you write code that runs queries, use parameters, so input cannot change the query.",
      "**Keep your queries in version control** or a shared folder, with comments, so others can review and reuse them.",
    ),
    warn("A query that returns personal data is data processing. Use it for the purpose you were given, and keep the result in the places your organisation approves.", "The result is data too"),

    exercise({
      title: "Three questions, three queries",
      brief: "Using the members, orders and stores tables above, write a query for each question.",
      tasks: [
        "How many active members are there in each city, for cities with at least 100, biggest first?",
        "What was total revenue and average order value by month for the year 2025–26?",
        "Which active members have not ordered in the last 180 days, and how many are there per city?",
      ],
      hints: [
        "For the third, start from members and use a LEFT JOIN to recent orders.",
        "Put date filters on orders in the join condition, not in WHERE, or you turn the left join into an inner join.",
      ],
      model: [
        "SELECT city, COUNT(*) AS members FROM members WHERE status = 'A' GROUP BY city HAVING COUNT(*) >= 100 ORDER BY members DESC;",
        "SELECT date_trunc('month', order_date) AS month, SUM(amount) AS revenue, AVG(amount) AS avg_order FROM orders WHERE order_date >= DATE '2025-04-01' AND order_date < DATE '2026-04-01' GROUP BY 1 ORDER BY 1;",
        "SELECT m.city, COUNT(*) AS lapsed FROM members m LEFT JOIN orders o ON o.member_id = m.member_id AND o.order_date >= CURRENT_DATE - INTERVAL '180 days' WHERE m.status = 'A' AND o.order_id IS NULL GROUP BY m.city ORDER BY lapsed DESC; (The date condition is in the join. Put it in WHERE and members with no recent order would vanish.)",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Why does `WHERE city = NULL` return no rows?",
        options: [
          "There are no NULL cities",
          "Nothing equals NULL, so you must write `city IS NULL`",
          "The query needs an ORDER BY",
          "NULL is a text value",
        ],
        answer: 1,
        why: "NULL means unknown. Comparisons with = give unknown, never true. Use IS NULL.",
      },
      {
        q: "You join orders to a table with two payment lines for some orders and sum the order amount. Revenue looks too high. What happened?",
        options: [
          "Fan-out: orders with two payment lines were repeated, so their amounts were counted twice",
          "The database added tax",
          "The ORDER BY was wrong",
          "NULLs were summed",
        ],
        answer: 0,
        why: "Joining to a table with several rows per key repeats rows. Collapse the many side first, and always check totals.",
      },
      {
        q: "What is the difference between WHERE and HAVING?",
        options: [
          "None",
          "WHERE filters rows before grouping; HAVING filters groups after aggregation",
          "HAVING is faster",
          "WHERE only works on dates",
        ],
        answer: 1,
        why: "Use WHERE for row conditions and HAVING for conditions on aggregates such as COUNT(*) >= 500.",
      },
      {
        q: "You want every member, with their last order if any. Which join?",
        options: ["INNER JOIN from orders to members", "LEFT JOIN from members to orders", "No join is possible", "CROSS JOIN"],
        answer: 1,
        why: "A LEFT JOIN starting from members keeps every member, and gives NULLs where there is no order.",
      },
      {
        q: "What is the safest way to explore a large table that contains personal data?",
        options: [
          "SELECT * and export it",
          "Use read-only access on an approved environment, select only needed columns and add a LIMIT",
          "Ask a colleague to send you the file on chat",
          "Use the admin account for speed",
        ],
        answer: 1,
        why: "Fewest columns, fewest rows, controlled environment and read-only access reduce both risk and mistakes.",
      },
    ),

    takeaways(
      "SQL is the language to ask databases questions. Learn SELECT, WHERE, GROUP BY, HAVING, JOIN, CTEs and window functions.",
      "NULL means unknown: use IS NULL, and remember aggregates ignore NULLs.",
      "Choose joins deliberately. Fewer rows than expected points to an inner join; more rows points to fan-out.",
      "Check totals against a number you trust before and after each join.",
      "Query safely: read-only access, fewest columns and rows, approved environments, no personal data in chats.",
      "Comment your queries and keep them in a shared place so others can review them.",
    ),

    h2("references", "References and further reading"),
    refs(S.postgresSql, S.dama),
  ],
};
