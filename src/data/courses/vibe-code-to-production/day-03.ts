import type { CourseModule } from "../types";
import { h2, p, ul, ol, note, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 3 of Vibe Code to Production. From the student handbook. */
export const day03: CourseModule = {
  slug: "day-03",
  number: 3,
  title: "Debug like an engineer",
  summary: "Find three different bugs yourself, before asking the AI for a fix.",
  minutes: 60,
  blocks: [
    clip("day-03", "Day 3 video: Debug like an engineer", 5),

    h2("goal", "Goal"),
    p("Find three different bugs yourself, before asking the AI for a fix. Check: `npm run check:day3`."),
    note("A new error appears. What do you do first: paste it into the AI, restart the app, or read it?", "Think first"),

    h2("learn", "Learn"),
    ul(
      "**Four steps, every time:** reproduce the bug, find the exact line, make a small fix, then repeat the same steps to confirm.",
      "**Read an error from the top.** The first line says what happened. The next says where: the file and line number. The rest shows how the app got there. This list is a stack trace.",
      "**undefined is an empty box.** \"Cannot read properties of undefined\" means the code reached into a box with nothing in it.",
      "**await means wait.** Database work takes time. Without await, the code moves on before the work is done.",
      "**Never hide an error.** A catch that answers \"ok\" tells the user a lie.",
      "**Two failed AI fixes? Stop.** Find the line yourself before you try a third.",
      "**AI forgets in long chats.** New task, new chat, short summary.",
    ),

    h2("build", "Build it with me"),
    p("Keep the `npm run dev` terminal visible, then run:"),
    shell("npm run attack:day03-reproduce-bugs"),
    ol(
      "**Bug 2** crashes with status 500. Read the error in the dev terminal. Find the file and line number.",
      "**Bug 1** gives no error at all. The cart total is ₹3,897, and WELCOME10 should make it ₹3,507.30. The customer still pays ₹3,897.",
      "**Bug 3** answers `{ok: true}` for a wrong pincode, but nothing was saved.",
    ),

    h2("prompt", "Prompts for your AI"),
    p("Paste the full error in place of <paste>. Start with Bug 2:"),
    prompt("Here is the full error and stack trace: <paste>. Don't write a fix yet. First explain in plain words what the error means, which file and line it points to, and the two most likely causes. Then tell me what to log or check to confirm which cause it is."),
    p("Bugs 1 and 3 have no error to paste. Use this instead:"),
    prompt("There is a bug with no error message. Expected: <what should happen, with the number>. Actual: <what happens>. Steps: <how to repeat it>. Don't write a fix yet. Follow the value from the request to the database, and tell me the first line where it goes wrong and how I can confirm it."),

    h2("task", "Your task"),
    ol(
      "For each bug, write the file and line number before you ask for a fix.",
      "For Bug 1, open src/lib/checkout.ts and put a breakpoint (or a `console.log`) where the new total is saved. Is the number right? Then the calculation is fine and the saving is the problem.",
      "Fix all three with small changes. Then run the attack script again.",
      "Copy docs/templates/SPEC.md to the project folder. Fill in a goal, constraints and acceptance tests for your next feature.",
      "Copy docs/templates/DEBT.md the same way, and list three shortcuts you've noticed in the app.",
    ),
    p("Review: did the AI explain the cause before changing code? (Yes.) Did the fix touch only a few files? (Yes.) Does the error still appear? (No.)"),

    h2("check", "Check"),
    p("Run `npm run check:day3`. Your target is **3 of 3**: correct totals, a proper 400 for bad input, and a filled-in SPEC.md."),
    note("\"I repeat the bug, write down expected and actual, use a breakpoint to find where the value goes wrong, make a small fix, and run the same steps again.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check, SPEC.md and DEBT.md. Then write one line per bug: file, line number and cause."),
    p("**Module 1 complete.** Once you pass today's quiz, the Module 1 assessment opens: 10 questions, pass mark 8."),
    p("**Bonus:** take an error from one of your own projects. Explain its first two lines without using AI."),
    p("**Share it:** \"The most dangerous bug today had no error message. The app just charged customers the wrong amount.\""),

    h2("quiz", "Day 3 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 3; Day 4 then opens the next day."),
    passQuiz(
      4,
      {
        q: "Which part of an error tells you where it broke?",
        options: ["The file and line number", "The first word", "The colour of the text", "The time it happened"],
        answer: 0,
        why: "The first line says what happened; the next gives the file and line. Start reading there.",
      },
      {
        q: "The total is wrong but there's no error. What do you compare?",
        options: [
          "The expected value with the actual value",
          "Today's code with last year's",
          "Your laptop with a friend's",
          "The error log with the AI's answer",
        ],
        answer: 0,
        why: "Write down expected (₹3,507.30) and actual (₹3,897), then follow the value to the first line where it goes wrong.",
      },
      {
        q: "What does a missing await do?",
        options: [
          "The code moves on before the work is finished",
          "The code waits forever",
          "The app refuses to start",
          "Nothing, it's optional",
        ],
        answer: 0,
        why: "Database work takes time. Without await, the next line runs before the save is done.",
      },
      {
        q: "The AI's second fix failed too. What now?",
        options: [
          "Stop, and find the exact line yourself before a third try",
          "Ask for a third fix in the same chat",
          "Restart the laptop",
          "Delete the file and start over",
        ],
        answer: 0,
        why: "Two failed fixes mean the AI is guessing. Find the line, then give it the cause.",
      },
      {
        q: "A catch block answers {ok: true} even when saving failed. Why is that bad?",
        options: [
          "It hides the error and tells the user a lie",
          "It makes the app slower",
          "It uses too much memory",
          "Nothing, the user is happy",
        ],
        answer: 0,
        why: "Bug 3 did exactly this: a wrong pincode said ok, and nothing was saved.",
      },
      {
        q: "\"Cannot read properties of undefined\" means:",
        options: [
          "The code reached into a box that had nothing in it",
          "The database is down",
          "The user typed a wrong password",
          "The file is too long",
        ],
        answer: 0,
        why: "undefined is an empty box. Find which value was empty, and why.",
      },
    ),
  ],
};
