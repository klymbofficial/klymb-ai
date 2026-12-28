import type { CourseModule } from "../types";
import { h2, p, ul, ol, note, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 5 of Vibe Code to Production. From the student handbook. */
export const day05: CourseModule = {
  slug: "day-05",
  number: 5,
  title: "Who can see what",
  summary: "Make sure each user can open only their own data, in the code and in the database.",
  minutes: 60,
  blocks: [
    clip("day-05", "Day 5 video: Who can see what", 5),

    h2("goal", "Goal"),
    p("Make sure each user can open only their own data, in the code and in the database. Check: `npm run check:day5`."),
    note("A user is logged in and asks for order number 4. Should the server show it?", "Think first"),

    h2("learn", "Learn"),
    ul(
      "**Authentication asks \"who are you?\"** That's the guard at the gate. **Authorization asks \"which flat is yours?\"** You need both.",
      "**IDOR** means changing an ID to see someone else's data. The fix is one more condition in every query: the record must belong to this user.",
      "**Answer 404 for other people's records.** Then the attacker can't even tell that the record exists.",
      "**Row-level security (RLS)** puts a guard on every database row. Turn it on for every table if you use Supabase or Firebase-style tools.",
      "**Hiding a button is not security.** The server must check the role on every admin request and answer 403.",
      "**Least privilege:** give each person and key only what it needs. If several companies share your app, filter every query by company too.",
    ),

    h2("build", "Build it with me"),
    ol(
      "Log in as usera@vibekart.test and open /orders/1. Now change the 1 to a 4. That's Bilal's laptop.",
      "Type /admin in the address bar. A customer can open the admin page.",
      "Run all three attacks:",
    ),
    shell("npm run attack:day05-idor\nnpm run attack:day05-public-key\nnpm run attack:day05-admin-as-customer"),

    h2("prompt", "Prompt for your AI"),
    prompt(`List every API route and database query in this app. For each, tell me who should be allowed to call it, and whether the code actually checks that the record belongs to the logged-in user (or their company). Add the missing ownership and role checks on the server, and write row-level security policies for every table so users can only read and change their own rows. Return 404 for records that aren't theirs.

To match our app:
- Customers get 403 on every /api/admin route.
- Our data API runs as the database role vibekart_anon and passes the user's ID in request.user_id. Write the policies for that role.`),

    h2("task", "Your task"),
    ol(
      "Before the AI changes anything, read its list of routes. Is every route there, including invoices, addresses and reviews?",
      "Let it add the checks, then read the diff.",
      "RLS rules live in the database, so run `npm run db:migrate`.",
      "Repeat all three attacks. Expect 404, no orders when logged out, and 403.",
      "Review: does every query for orders and profiles include the user's ID? (Yes.) Is an admin or service key used in app code? (No.) Do admin routes check the role on the server? (Yes.)",
    ),

    h2("check", "Check"),
    p("Run `npm run check:day5`. Your target is **3 of 3**. If the first item stays red, look for a forgotten invoice, address or review route."),
    note("\"In an IDOR, someone changes an ID and sees another user's data. I check ownership in every query, return 404 if it isn't theirs, and turn on row-level security as a second guard.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check. Then write three careful lines on why you fixed the IDOR this way. Keep them: they're graded in the Module 2 assessment."),
    p("**Bonus:** try changing an ID in the address bar of one of your own older apps. What happens?"),
    p("**Share it:** \"I changed one number in the address bar and saw someone else's order. Here's the one-line fix.\""),

    h2("quiz", "Day 5 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 5; Day 6 then opens the next day."),
    passQuiz(
      4,
      {
        q: "What's the difference between 401 and 403?",
        options: [
          "401: log in first. 403: you're logged in, but not allowed",
          "401: not found. 403: server error",
          "They mean the same thing",
          "401 is for admins, 403 for customers",
        ],
        answer: 0,
        why: "401 is about who you are; 403 is about what you may do.",
      },
      {
        q: "How do you stop an IDOR?",
        options: [
          "Check in every query that the record belongs to the user",
          "Use longer IDs",
          "Hide the ID from the address bar",
          "Ask users not to change URLs",
        ],
        answer: 0,
        why: "One more condition in every query: the record must belong to this user.",
      },
      {
        q: "The admin button is hidden from customers. Is the admin page safe?",
        options: [
          "No. The server must check the role on every admin request",
          "Yes, nobody can find it",
          "Yes, if the URL is long",
          "Only if the page has no images",
        ],
        answer: 0,
        why: "Anyone can type /admin. Hiding a button is not security.",
      },
      {
        q: "A user asks for an order that isn't theirs. Why answer 404 and not 403?",
        options: [
          "So the attacker can't even tell that the record exists",
          "404 is faster",
          "403 is only for admins",
          "Browsers can't show 403",
        ],
        answer: 0,
        why: "403 confirms the order exists. 404 gives nothing away.",
      },
      {
        q: "What does row-level security add?",
        options: [
          "A guard in the database itself, so even a forgotten check in code can't leak other users' rows",
          "Faster queries",
          "Encryption of every row",
          "A backup of every table",
        ],
        answer: 0,
        why: "It's the second guard: if one route forgets the ownership check, the database still refuses.",
      },
      {
        q: "What does least privilege mean?",
        options: [
          "Give each person and key only the access it needs",
          "Give admins every permission",
          "Use the fewest passwords possible",
          "Let the AI decide who can do what",
        ],
        answer: 0,
        why: "A key that can do less does less damage when it leaks.",
      },
    ),
  ],
};
