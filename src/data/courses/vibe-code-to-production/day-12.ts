import type { CourseModule } from "../types";
import { h2, p, ul, ol, note, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 12 of Vibe Code to Production. From the student handbook. */
export const day12: CourseModule = {
  slug: "day-12",
  number: 12,
  title: "APIs other people can use",
  summary: "Give partners an API that has clear errors, never breaks old apps and has fair limits.",
  minutes: 60,
  blocks: [
    clip("day-12", "Day 12 video: APIs others can use", 6),

    h2("goal", "Goal"),
    p("Give partners an API that has clear errors, never breaks old apps and has fair limits. Check: `npm run check:day12`."),
    note("You want to rename a field in your API, and a partner uses the old name. What do you do?", "Think first"),

    h2("learn", "Learn"),
    ul(
      "**An API is a restaurant menu.** Customers don't care what happens in the kitchen. They need a menu that doesn't change every day.",
      "**REST style:** the address names the thing (/products), and the method says the action. GET reads, POST creates, PATCH changes, DELETE removes.",
      "**One error format everywhere:** a code for machines, a message for people, and a request ID like a complaint number. Never show file paths or stack traces.",
      "**Versions:** /v1 never changes. Big changes go in /v2. Choose each field you send by hand, so a database change can't reach your partners.",
      "**Rate limits per key:** answer 429 and say when to try again with Retry-After. One partner's mistake shouldn't stop your shoppers.",
      "**OpenAPI** is a standard file that describes your API and can become a docs page.",
      "**Know these names:** API gateway and reverse proxy.",
    ),

    h2("build", "Build it with me"),
    shell("npm run attack:day12-bad-data\nnpm run attack:day12-field-rename\nnpm run attack:day12-partner-flood"),
    p("Four bad requests get four different kinds of answer. One renamed column crashes a partner's app. One partner sends 150 requests and nobody stops them."),

    h2("prompt", "Prompt for your AI"),
    prompt(`Standardise this API. Every error should return { error: { code, message, requestId } } with the right status code and no stack traces. Move the current routes under /v1 without changing their response shape. Add per-API-key rate limits that return 429 with Retry-After. Generate an OpenAPI spec from the routes and point out any endpoint whose real response doesn't match it.

Only move the partner API to /api/v1. Keep the website's own routes where they are.

Update every page that shows an error to read error.message.

To match our app:
- Allow 60 requests a minute for each key, and count them in the database. The partner list becomes GET /api/v1/products.`),

    h2("task", "Your task"),
    ol(
      "Run the prompt. Do errors show a stack trace or a file path? (No.) Was any old field renamed? (No.) Does a limited request get 429 with Retry-After? (Yes.)",
      "Check your own website. Errors used to be text, and now they're an object. Open /orders/abc: you should see a message, not a crash. Also try a wrong password on the login page.",
      "Open the docs page and compare one example with the real answer.",
      "Run the attacks again. Most of the 150 requests should now get 429.",
      "Run `npm run check:day5` and `npm run check:day6` again. Your website's old routes must still work.",
    ),

    h2("check", "Check"),
    p("Run `npm run check:day12`. Your target is **3 of 3**."),
    note("\"I leave v1 as it is, add the new name in v2, give partners time to move, and switch v1 off only when nobody uses it.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check, a screenshot of your docs page, and three lines on why the partner's app crashed when only your database changed."),
    p("**Bonus:** write a short, friendly message telling partners that v1 will close in six months."),
    p("**Share it:** \"I renamed one column and broke someone else's app. Here's how versions prevent that.\""),

    h2("quiz", "Day 12 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 12; Day 13 then opens the next day."),
    passQuiz(
      4,
      {
        q: "What does a request ID help you do?",
        options: [
          "Find the full details of one error in your logs",
          "Make the request faster",
          "Log the user in",
          "Hide the error from the user",
        ],
        answer: 0,
        why: "It's a complaint number: the partner quotes it, and you find that exact request.",
      },
      {
        q: "A partner uses the field mrp. You prefer list_price. What's safe?",
        options: [
          "Keep mrp in v1. Add the new name in v2 or as an extra field",
          "Rename it in v1 tonight",
          "Remove mrp and email the partner",
          "Send both names in random order",
        ],
        answer: 0,
        why: "/v1 never changes. Partners move to the new name in their own time.",
      },
      {
        q: "Why limit each API key and not everyone together?",
        options: [
          "One partner's flood shouldn't block normal users",
          "It's cheaper",
          "Keys can't be counted together",
          "It makes the docs shorter",
        ],
        answer: 0,
        why: "A shared limit lets one broken script use up everyone's share.",
      },
      {
        q: "Which error answer is right for a partner API?",
        options: [
          "{ error: { code, message, requestId } } with the right status code",
          "A stack trace, so they can debug it",
          "Status 200 with the word \"error\"",
          "An HTML error page",
        ],
        answer: 0,
        why: "A code for machines, a message for people, a request ID, and never file paths or stack traces.",
      },
      {
        q: "A partner sent too many requests. What does a good API answer?",
        options: ["429 with Retry-After", "500", "403 forever", "Nothing, it just waits"],
        answer: 0,
        why: "429 says \"too many\", and Retry-After says when to try again.",
      },
      {
        q: "Why choose each field you send by hand instead of sending the database row?",
        options: [
          "So a database change can't reach your partners",
          "It's faster to type",
          "Databases can't send rows",
          "To hide the prices",
        ],
        answer: 0,
        why: "Today one renamed column crashed a partner's app because the API sent the raw row.",
      },
    ),
  ],
};
