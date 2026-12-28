import type { CourseModule } from "../types";
import { h2, p, ul, ol, note, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 2 of Vibe Code to Production. From the student handbook. */
export const day02: CourseModule = {
  slug: "day-02",
  number: 2,
  title: "Git is your undo button",
  summary: "Catch what an AI \"fix\" secretly broke, keep the good part, and release version 1.1.0.",
  minutes: 60,
  blocks: [
    clip("day-02", "Day 2 video: Git undo button", 5),

    h2("goal", "Goal"),
    p("Catch what an AI \"fix\" secretly broke, keep the good part, and release version 1.1.0. Check: `npm run check:day2`."),
    note("The AI says \"Fixed the seller dashboard\" and the app still runs. Would you accept the change?", "Think first"),

    h2("learn", "Learn"),
    ul(
      "**A commit is a save point.** Commit every time the app works, in small steps.",
      "**A branch is a side road.** main always holds working code. The AI works on the side road. If it goes wrong, you drop the branch and main is untouched.",
      "**A diff shows exactly what changed.** Red lines were removed. Green lines were added. The AI's message is a claim; the diff is the truth.",
      "**A pull request** is the review page before a branch joins main.",
      "**Version numbers have three parts:** MAJOR breaks old things, MINOR adds something, PATCH fixes something small.",
      "**package-lock.json** remembers the exact version of every package. Always commit it. Check a package's license before you use it in a client project.",
    ),

    h2("build", "Build it with me"),
    ol(
      "Commit your work, so `git status` shows nothing to commit.",
      "Apply an AI's \"fix\". The script puts it on a new branch called ai/fix-seller-sorting:",
    ),
    shell("npm run attack:day02-apply-ai-patch"),
    p("See which files changed, then read every line:"),
    shell("git show --stat HEAD\ngit show HEAD"),
    p("The task was sorting. Three files changed. One is the real fix. One lost its login check, so anyone can change a price. One adds an old package nobody asked for."),

    h2("prompt", "Prompts for your AI"),
    p("Use this one to clean up the branch:"),
    prompt('We are on the branch ai/fix-seller-sorting. Keep only the sorting change in src/app/api/seller/products/route.ts. Put back the requireSeller check in src/app/api/seller/products/[id]/route.ts exactly as it is on main. Remove the "request" package from package.json. Don\'t change anything else. Then list every file that is still different from main, and why.'),
    p("Use this one for every bug from now on. It's filled in for today's bug as an example:"),
    prompt("Before you change anything, create a new branch called fix/seller-sorting. Make the smallest change that fixes this bug: the seller dashboard shows the oldest products first. Don't touch files outside src/app/api/seller, don't add packages, and don't remove any validation or auth checks. When you finish, list every file you changed and why, so I can review the diff."),

    h2("task", "Your task"),
    ol(
      "Clean up the branch with the first prompt. Run `npm install`, then commit.",
      "Check the result with `git diff main`. Only the sorting line should be left.",
      "Push the branch and open a pull request. GitHub may choose the original VibeKart repo. Change **base repository** to your own fork.",
      "Review it. Does the diff remove a login or permission check? (No.) Did package.json get a package you didn't ask for? (No.) Then merge, and run `git switch main` and `git pull`.",
      "Add a `## 1.1.0` heading to CHANGELOG.md with two plain lines on what changed. Commit it.",
      "Tag the release:",
    ),
    shell("git tag v1.1.0\ngit push\ngit push --tags"),

    h2("check", "Check"),
    p("Run `npm run check:day2`. Your target is **4 of 4**. Two were already green at the start. If you merge the AI's patch without reading it, one of them turns red."),
    note("\"If an AI changes 40 files for one bug, I read the diff on its branch, look for deleted checks and new packages, keep only what's needed, test it, and then merge.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check and the link to your merged pull request. In three lines, name one change you rejected, how you spotted it, and what could have happened. You need this for the Module 1 assessment."),
    p("**Bonus:** make a small commit, then undo it with `git revert HEAD`. What does the history look like now?"),
    p("**Share it:** \"The AI said it fixed the sorting. It also deleted the login check. This is why I read the diff.\""),

    h2("quiz", "Day 2 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 2; Day 3 then opens the next day."),
    passQuiz(
      4,
      {
        q: "What do red lines in a diff mean?",
        options: ["They were removed", "They were added", "They have errors", "They are comments"],
        answer: 0,
        why: "Red is removed, green is added. A removed login check shows up as red.",
      },
      {
        q: "Why should the AI work on a branch?",
        options: [
          "So main stays safe if it goes wrong",
          "Branches run faster",
          "GitHub won't accept AI code on main",
          "So the AI can see the history",
        ],
        answer: 0,
        why: "If the AI's work is bad, you drop the branch. main still holds working code.",
      },
      {
        q: "You fixed a small typo in version 1.1.0. What's the next version?",
        options: ["1.1.1", "1.2.0", "2.0.0", "1.1.0 again"],
        answer: 0,
        why: "A small fix is a PATCH, the last number. MINOR adds something; MAJOR breaks old things.",
      },
      {
        q: "The AI was asked to fix sorting and changed three files. What do you look for first?",
        options: [
          "Removed login or permission checks, and packages nobody asked for",
          "Whether the code is nicely formatted",
          "How many lines it added",
          "Whether the commit message is polite",
        ],
        answer: 0,
        why: "Today's patch hid a deleted requireSeller check and an old package inside a \"sorting\" fix.",
      },
      {
        q: "Why do you always commit package-lock.json?",
        options: [
          "It records the exact version of every package, so every install is the same",
          "It holds your secrets",
          "GitHub needs it to show the README",
          "It makes the app faster",
        ],
        answer: 0,
        why: "Without it, a new install can pull a different version than the one you tested.",
      },
      {
        q: "What is a pull request for?",
        options: [
          "Reviewing a branch's changes before they join main",
          "Downloading the latest code",
          "Deleting a branch",
          "Asking the AI for help",
        ],
        answer: 0,
        why: "It is the review page: you read the whole diff once more before you merge.",
      },
    ),
  ],
};
