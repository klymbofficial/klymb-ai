import type { CourseModule } from "../types";
import { h2, h3, p, ul, ol, note, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 19 of Vibe Code to Production: two videos, Part A and Part B. From the student handbook. */
export const day19: CourseModule = {
  slug: "day-19",
  number: 19,
  title: "Test it, ship it safely",
  summary: "Stop bad code before it goes live, and get back quickly when something slips through.",
  minutes: 90,
  blocks: [
    clip("day-19-a", "Day 19 Part A: Tests and pipelines", 5, { part: "Part A · Tests and pipelines" }),
    clip("day-19-b", "Day 19 Part B: Releasing safely", 5, { part: "Part B · Releasing safely" }),

    h2("goal", "Goal"),
    p("Stop bad code before it goes live, and get back quickly when something slips through. Two sittings of about 45 minutes. Check: `npm run check:day19`."),

    h2("part-a", "Part A: Tests and pipelines"),
    note("You run npm test and it says PASS. Is the code correct?", "Think first"),
    h3("Learn"),
    ul(
      "**A test that can't fail is useless,** like a smoke alarm without a battery. Break the code once and watch the test turn red.",
      "**Three sizes:** a unit test checks one part, an integration test checks parts together, and an end-to-end test drives the whole app. Have many small ones and a few big ones.",
      "**CI runs your tests on every change.** It protects you only when GitHub requires it before a merge. **CD** then puts a green change live.",
      "**Staging** is a rehearsal copy with its own database. Preview links must never use the live database.",
      "**Know these names:** Docker (a lunchbox with the app and everything it needs) and infrastructure as code (server settings kept in files).",
    ),
    h3("Build it with me"),
    ol("Commit your work, then make every order free:"),
    shell("npm run attack:day19-discount-bug\nnpm test"),
    ol("The test passes, because there is no test. Undo the bug:"),
    shell("npm run attack:day19-discount-bug -- --undo"),
    h3("Prompt for your AI"),
    prompt(`Write tests for checkout: unit tests for pricing and discounts (including 0%, 100% and invalid codes), an integration test for POST /orders against a test database, and one Playwright test for the full checkout. Add a GitHub Actions workflow that runs them on every pull request. Before you finish, break the discount logic on purpose and confirm the tests fail.

Keep npm test to unit tests only, because the required CI job has no database.

Put integration and E2E tests in separate commands and a separate job.

Keep applyPercent in src/lib/money.ts.

Tell me before adding any package.

To match our app:
- Keep the GitHub job named test. Use Node's built-in test runner for the unit tests.
- Write the full checkout test with the package @playwright/test. You may add this one package.`),
    h3("Your task"),
    ol(
      "Run the prompt. The AI will ask to add @playwright/test. Do your three package checks from Day 8, then approve it.",
      "Do the tests fail when the discount code is broken on purpose? (Yes.)",
      "Merge this work into main in your fork.",
      "On GitHub, open **Settings → Rules → Rulesets** and make a new branch ruleset for main. Turn on **Require status checks to pass** and add **test**. Make sure it's the job named test.",
      "Prove it. Plant the bug again on a new branch, push it and open a pull request. The merge button should be blocked. Take a screenshot, close the pull request and undo the bug.",
      "In Vercel, give the Preview environment its own DATABASE_URL.",
    ),

    h2("part-b", "Part B: Releasing safely"),
    note("A bad version is live and customers are unhappy. Do you look for the bug first, or go back to the old version?", "Think first"),
    h3("Learn"),
    ul(
      "**Roll back first, find the bug later.** Write the exact steps before you need them, and practise once.",
      "**A rollback brings back code, not the database.** Add a new column first. Remove the old one in a later release.",
      "**Canary:** give the new version to a few users first, like tasting one spoon before serving the food. **Blue-green** keeps two full copies and switches between them.",
      "**Feature flag:** the code is live, but the feature is on for only some users. Choose them by user ID, so each user always sees the same thing. New flags start off, and old flags get removed.",
      "**Kill switch:** turn off a risky feature in under a minute, without a deploy.",
      "**DNS is the internet's phone book.** Protect your domain account with two-step login.",
    ),
    h3("Build it with me"),
    ol(
      "Change the text on one button and put it live. This is your harmless \"bad release\".",
      "Start a timer. Go back to the previous version in Vercel. Stop the timer and write down the time.",
    ),
    h3("Prompt for your AI"),
    prompt(`Put the new checkout behind a feature flag that turns on for 10% of users, chosen consistently by user ID. Add a kill switch for the AI assistant that can be flipped from an admin setting without a deploy and takes effect within 60 seconds. Write ROLLBACK.md with the exact steps and commands to return to the previous version on Vercel.

Show me a test that about 10% of 1,000 user IDs get the flag.

To match our app:
- Keep isFeatureEnabled("new-checkout", userId) in src/lib/flags.ts.
- Use the admin setting assistant_enabled, and answer 503 when the assistant is off.
- Save ROLLBACK.md in the project folder with these headings: Steps, Commands and Verify. Put the commands in a code block, and leave nothing in angle brackets for me to fill in.`),
    h3("Your task"),
    ol(
      "Run the prompt. Is the new checkout off for most users? (Yes.) Does ROLLBACK.md list exact steps? (Yes.)",
      "Follow ROLLBACK.md for a second rollback. Was it faster? Fix any unclear step.",
      "As admin, switch the assistant off. Ask it something within a minute. Then switch it on again.",
    ),

    h2("check", "Check"),
    p("Run `npm run check:day19`. Your target is **6 of 6**. If your fork is private, add a read-only GITHUB_TOKEN to .env.local first. Confirm the two manual items yourself: a separate preview database and the rollback drill. The domain item is a bonus."),
    note("\"If a bad release goes live, I roll back or switch the flag off first, so customers are fine. Then I find the bug and add a test so it can't come back.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check, a screenshot of the blocked merge, your ROLLBACK.md, and your two rollback times."),
    p("**Bonus (only if you own a domain):** connect it to your app with HTTPS."),
    p("**Share it:** the screenshot of the blocked merge button, with the caption \"This button just saved every order.\""),

    h2("quiz", "Day 19 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 19; Day 20 then opens the next day."),
    passQuiz(
      4,
      {
        q: "How do you know a test works?",
        options: ["You saw it fail when the code was broken", "It says PASS", "The AI wrote it", "It runs fast"],
        answer: 0,
        why: "A test that can't fail is a smoke alarm without a battery.",
      },
      {
        q: "A bad release is live. What comes first?",
        options: ["Roll back", "Find the bug", "Write a blog post", "Wait for more complaints"],
        answer: 0,
        why: "Customers first: go back, then find the bug and add a test.",
      },
      {
        q: "Why choose feature-flag users by their ID?",
        options: [
          "So each user sees the same version every time",
          "IDs are secret",
          "It's random each time",
          "To give admins the flag",
        ],
        answer: 0,
        why: "Random on every visit would flip a user between old and new checkout.",
      },
      {
        q: "Your CI runs tests on every pull request. When does it actually protect main?",
        options: [
          "Only when GitHub requires the check to pass before a merge",
          "Always",
          "Only on weekends",
          "When the tests are long",
        ],
        answer: 0,
        why: "Without the ruleset, anyone can merge a red pull request.",
      },
      {
        q: "You roll back the code. What doesn't come back with it?",
        options: ["The database", "The old buttons", "The old prices in code", "The old routes"],
        answer: 0,
        why: "A rollback brings back code, not the database: add new columns first, remove old ones later.",
      },
      {
        q: "Preview links on Vercel should use which database?",
        options: [
          "Their own, never the live one",
          "The live database",
          "The developer's laptop",
          "No database at all",
        ],
        answer: 0,
        why: "Staging and previews are rehearsals. A test there must never change real orders.",
      },
    ),
  ],
};
