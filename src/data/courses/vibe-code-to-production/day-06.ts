import type { CourseModule } from "../types";
import { h2, h3, p, ul, ol, note, tip, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 6 of Vibe Code to Production: two videos, Part A and Part B. From the student handbook. */
export const day06: CourseModule = {
  slug: "day-06",
  number: 6,
  title: "Never trust input",
  summary: "Stop harmful input at the server, then protect your users inside their own browsers.",
  minutes: 90,
  blocks: [
    clip("day-06-a", "Day 6 Part A: Never trust input", 5, { part: "Part A · Never trust input" }),
    clip("day-06-b", "Day 6 Part B: Browser attacks", 6, { part: "Part B · Browser attacks" }),

    h2("goal", "Goal"),
    p("Stop harmful input at the server, then protect your users inside their own browsers. Two sittings of about 45 minutes. Check: `npm run check:day6`."),

    h2("part-a", "Part A: Never trust input"),
    note("Your form only accepts correct values. Is the server safe now?", "Think first"),
    h3("Learn"),
    ul(
      "**Anyone can skip your form** and send a request straight to the server. Browser checks help the user. Server checks keep you safe.",
      "**SQL injection:** a user's text becomes part of a database command. Use normal Prisma queries, or parameterised queries, where user text always stays text.",
      "**Path traversal:** `../` in a file name means \"go up one folder\". It can reach your private files.",
      "**Command injection:** a user's text runs in the server's terminal. Use a library instead.",
      "**Mass assignment:** an extra field such as `role: admin` slips into an update. Accept only the fields you list.",
      "**One fix covers most of it:** check the type, size and allowed values of every input with a schema (Zod), and answer 400 if it doesn't fit.",
    ),
    h3("Build it with me"),
    shell("npm run attack:day06-sqli\nnpm run attack:day06-path-traversal\nnpm run attack:day06-command-injection\nnpm run attack:day06-mass-assignment"),
    p("Search now shows users instead of products. The download link returns .env.local. A photo's name creates a folder on the server. A customer becomes an admin."),
    h3("Prompt for your AI"),
    prompt(`Find every place this app takes user input: body, query, params, headers and files. Add a server-side schema for each one with types, lengths and allowed values. Replace any SQL built from strings with parameterised queries, any shell call that uses user input with a library call, and any user-controlled file path with an allowlist. On updates, accept only the fields I list. Show me each change.

The only fields a user may update in their profile are name and phone.

To match our app:
- Answer 400 for anything that doesn't fit. Don't quietly clean it or ignore it.
- This includes SQL text in the search box, and an uploaded file whose name has characters other than letters, numbers, spaces, dots, dashes, underscores and brackets.
- Still allow letters from every language, such as Hindi.`),
    h3("Your task"),
    ol(
      "Run the prompt and read each change. Is any SQL still built by joining text? (No.)",
      "Run the four attacks again. Each should get a 400.",
      "Test normal use too. Search for **phone** and **पनीर**, then update your name in the profile. A rule that blocks real users is also a bug.",
      "Run `npm run check:day6`. The first five items should be green.",
    ),

    h2("part-b", "Part B: Browser attacks"),
    note("You're logged in to VibeKart and open an unknown site in another tab. Can that site change your VibeKart email?", "Think first"),
    h3("Learn"),
    ul(
      "**XSS:** an attacker's script runs inside your page. Show user content as plain text, never as raw HTML.",
      "**Content Security Policy (CSP)** tells the browser which scripts may run. It's your second guard.",
      "**CSRF:** another site makes your browser send a request, and your cookie goes with it. The server must ask, \"Which site did this come from?\"",
      "**CORS** decides which other sites may read your API's answers. Never use `*` with login data. It does not stop CSRF.",
      "**Clickjacking** hides your page inside another one. `frame-ancestors 'none'` stops it.",
      "**Open redirect:** a real-looking link sends users to a fake site after login. Allow only your own pages.",
    ),
    h3("Build it with me"),
    shell("npm run attack:day06-stored-xss\nnpm run attack:day06-csrf-page\nnpm run attack:day06-iframe-page\nnpm run attack:day06-open-redirect"),
    p("Follow what each script prints. When you've seen the XSS and CSRF attacks, clean up:"),
    shell("npm run attack:day06-stored-xss -- --clean\nnpm run attack:day06-csrf-page -- --restore"),
    h3("Prompt for your AI"),
    prompt(`Harden this app against browser attacks. Make sure no user content is rendered as raw HTML; sanitise where rich text is needed. Add security headers: a Content-Security-Policy without unsafe-inline, frame-ancestors 'none', HSTS, X-Content-Type-Options and Referrer-Policy. Restrict CORS to http://localhost:3000 and https://<your-app>.vercel.app. Add CSRF protection to every route that changes data, and make ?next= accept only relative paths.

Make every page render fresh on each visit, so the CSP nonce also works in the production build.

Show me the diff file by file.

To match our app:
- Compare the Origin header with our own address on every request that changes data, and answer 403 for other sites.
- Send all the security headers on my laptop too, not only in production.`),
    h3("Your task"),
    ol(
      "Run the prompt, then repeat the four attacks and clean up again. No pop-up should open, and the email should stay the same.",
      "Test login, the cart and a review by hand. A wrong CSP can switch off your own buttons.",
      "Test a live build. Stop `npm run dev`, then run these one at a time and log in:",
    ),
    shell("npm run build\nnpm start"),
    ol(
      "Did login work, with no password in the address bar? Then stop it and start `npm run dev` again. If not, your CSP is blocking your own scripts: make sure every page renders fresh on each visit.",
      "Review: is user content shown as raw HTML anywhere? (No.) Do routes that change data check where the request came from? (Yes.)",
    ),

    h2("check", "Check"),
    p("Run `npm run check:day6`. Your target is **9 of 9**."),
    note("\"SQL injection happens when user text becomes part of a database command. I use parameterised queries or an ORM, and check every input against a schema on the server.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check and three lines: one input you now reject, one normal input you made sure still works, and why both matter."),
    tip("**Module 2 complete.** Once you pass today's quiz, the Module 2 assessment opens: 12 questions, pass mark 10. Have your three Day 5 lines ready."),
    p("**Bonus:** check your live site with a header scanner after you deploy. Which grade do you get?"),
    p("**Share it:** \"A product photo's file name ran a command on the server. Never trust input, not even a file name.\""),

    h2("quiz", "Day 6 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 6; Day 7 then opens the next day."),
    passQuiz(
      4,
      {
        q: "Where must the safety check on input happen?",
        options: ["On the server", "Only in the browser form", "In the database backup", "In the AI chat"],
        answer: 0,
        why: "Anyone can skip your form and send a request straight to the server.",
      },
      {
        q: "What's the difference between XSS and CSRF?",
        options: [
          "XSS runs a bad script in your site. CSRF sends a request from another site",
          "XSS is about passwords, CSRF about images",
          "They are the same attack",
          "CSRF only works on phones",
        ],
        answer: 0,
        why: "XSS gets code into your page; CSRF borrows the user's cookie from somewhere else.",
      },
      {
        q: "Why list the fields a user may update, instead of the ones they may not?",
        options: [
          "You'll always miss something on a blocked list",
          "Allow lists are shorter to type",
          "Blocked lists are slower",
          "The database needs it",
        ],
        answer: 0,
        why: "Accept name and phone, and role: admin can never slip in, however it is spelled.",
      },
      {
        q: "A search box gets the text ' OR 1=1 --. How do you stop it changing the query?",
        options: [
          "Use parameterised queries, so the text always stays text",
          "Remove the search box",
          "Make the text lower case",
          "Hide the error message",
        ],
        answer: 0,
        why: "That's SQL injection. Parameters keep user text out of the command itself.",
      },
      {
        q: "Your new input rules block a real Hindi search like पनीर. What is that?",
        options: [
          "Also a bug: a rule that blocks real users must be fixed",
          "Fine, safety comes first",
          "A browser problem",
          "Expected, Hindi isn't supported online",
        ],
        answer: 0,
        why: "Test normal use too. Allow letters from every language.",
      },
      {
        q: "Which header stops your page being hidden inside another site (clickjacking)?",
        options: ["frame-ancestors 'none' in the CSP", "CORS: *", "Cache-Control", "Referrer-Policy"],
        answer: 0,
        why: "frame-ancestors 'none' tells the browser never to show your page inside another one.",
      },
    ),
  ],
};
