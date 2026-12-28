import type { CourseModule } from "../types";
import { h2, p, ul, ol, note, tip, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 7 of Vibe Code to Production. From the student handbook. */
export const day07: CourseModule = {
  slug: "day-07",
  number: 7,
  title: "Design your data",
  summary: "Make the database refuse bad data, and change its design safely.",
  minutes: 60,
  blocks: [
    clip("day-07", "Day 7 video: Design your data", 7),

    h2("goal", "Goal"),
    p("Make the database refuse bad data, and change its design safely. Check: `npm run check:day7`."),
    note("Your signup code checks whether an email already exists. Can one email still get two accounts?", "Think first"),

    h2("learn", "Learn"),
    ul(
      "**A database is like smart spreadsheets.** A sheet is a table, a line is a row, and the whole design is the schema.",
      "**Unique constraint:** the database refuses a second row with the same email. A check in your code isn't enough, because two requests can arrive at the same moment.",
      "**Foreign key:** a strong link between two tables. An order can't point to a user who doesn't exist. RESTRICT stops the delete, CASCADE deletes the orders too, and SET NULL only removes the link.",
      "**Store each fact once.** But do save the price inside the order: a receipt must never change.",
      "**Save time in UTC, show it in India time.** Use the timestamptz column type. Midnight in India is 6:30 PM UTC on the day before.",
      "**UTF-8** stores every language and emoji.",
      "**Migrations** are numbered files that change the design. Write an up step and a down step. To rename a column on a live app, add the new one first and remove the old one later.",
      "**Which database?** Start with Postgres. NoSQL suits flexible documents, and graph databases suit connections.",
    ),

    h2("build", "Build it with me"),
    shell("npm run attack:day07-duplicate-signup\nnpm run attack:day07-orphan-orders\nnpm run attack:day07-sale-timer\nnpm run attack:day07-hindi-name"),
    p("One person gets two accounts. An order loses its owner. A midnight sale starts at 5:30 AM. A Hindi product name is saved as nothing."),

    h2("prompt", "Prompts for your AI"),
    prompt(`Review this schema. Point out duplicated data, missing foreign keys, missing unique constraints, and time columns without a time zone. Then write migrations, each with an up and a down step, that add foreign keys with sensible ON DELETE rules, a unique index on lower(email), and convert times to timestamptz. Don't drop any data, and explain each migration in one line.

To match our app:
- Treat the existing times as UTC when you convert them.`),
    p("That prompt fixes the database. Three fixes are in the code, so ask for them separately:"),
    prompt("Now fix three things in the code, with the smallest change for each. 1) Save and compare emails in lower case at signup and at login. 2) In src/app/api/admin/sale/route.ts, treat the admin's date as India time and save it as UTC. 3) In src/lib/text.ts, stop removing Hindi letters and emoji. Also check that my Day 6 input rules allow emoji in product names. Show me the diff file by file."),

    h2("task", "Your task"),
    ol(
      "Read the AI's list of problems, then its migrations. Does each one have an up and a down step? (Yes.) Does any of them drop a table or column? (No.) Are time columns now timestamptz? (Yes.)",
      "Remove the test duplicates first, or the unique rule will fail. Run `npx prisma studio`, open the User table and delete only the accounts named Priya and Dup Test. In a real app you would merge such accounts, not delete them.",
      "Practise on a copy. In Neon, make a new branch and put its connection string in DIRECT_URL for now. Run the migration up, then down, as shown in docs/days/day07.md.",
      "Put your real string back in DIRECT_URL. Then run `npm run db:migrate`.",
      "Run the four attacks again.",
    ),
    tip("If a migration failed once, Prisma won't try it again until you mark it as rolled back: `npx prisma migrate resolve --rolled-back <folder>`."),

    h2("check", "Check"),
    p("Run `npm run check:day7`. Your target is **4 of 4**."),
    note("\"I keep important rules in the database, not only in code. A unique constraint stops duplicates even when two requests arrive together.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check, one migration with its up and down steps, and three lines on why the delete rule for orders matters."),
    p("**Bonus:** load the catalogue into RushDB as a graph and compare it with your tables."),
    p("**Share it:** \"Our midnight sale started at 5:30 AM. The reason was one missing time zone.\""),

    h2("quiz", "Day 7 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 7; Day 8 then opens the next day."),
    passQuiz(
      4,
      {
        q: "Your code checks for duplicate emails. Why add a unique constraint too?",
        options: [
          "Two requests can pass the code check at the same moment",
          "Code checks are illegal",
          "It makes signup faster",
          "The browser needs it",
        ],
        answer: 0,
        why: "Both requests look, both see no account, both insert. Only the database can refuse the second.",
      },
      {
        q: "Orders are needed for tax. Which delete rule fits when someone tries to delete a user with orders?",
        options: ["RESTRICT", "CASCADE", "SET NULL", "No rule"],
        answer: 0,
        why: "RESTRICT stops the delete. CASCADE would wipe the orders you must keep.",
      },
      {
        q: "How should you store the time of a sale?",
        options: ["In UTC, in a timestamptz column", "As text like \"midnight\"", "In India time, without a zone", "In the browser only"],
        answer: 0,
        why: "Store UTC, show India time. A missing time zone started the midnight sale at 5:30 AM.",
      },
      {
        q: "Why save the price inside each order, even though the product has a price?",
        options: [
          "A receipt must never change when the product's price changes",
          "To make the table bigger",
          "Prices can't be looked up",
          "It's a mistake; store each fact once",
        ],
        answer: 0,
        why: "Store each fact once, except where history matters: the order records what was actually paid.",
      },
      {
        q: "What must every migration have?",
        options: ["An up step and a down step", "A screenshot", "A new table", "An AI review"],
        answer: 0,
        why: "Up applies the change; down undoes it if something goes wrong.",
      },
      {
        q: "You need to rename a column on a live app. What's the safe way?",
        options: [
          "Add the new column first, move to it, and remove the old one later",
          "Rename it in one step during the day",
          "Drop the table and make it again",
          "Ask users to log out first",
        ],
        answer: 0,
        why: "Running code still reads the old name. Add, switch, then remove.",
      },
    ),
  ],
};
