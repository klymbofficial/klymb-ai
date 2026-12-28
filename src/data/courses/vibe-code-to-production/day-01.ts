import type { CourseModule } from "../types";
import { h2, p, ul, ol, note, tip, warn, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 1 of Vibe Code to Production. From the student handbook. */
export const day01: CourseModule = {
  slug: "day-01",
  number: 1,
  title: "Your code is not private",
  summary: "Find VibeKart's leaked keys, move them to the server, and put your app online.",
  minutes: 60,
  blocks: [
    clip("day-01", "Day 1 video: Aapka code private nahi hai", 6),

    h2("goal", "Goal"),
    p("Find VibeKart's leaked keys, move them to the server, and put your app online. Check: `npm run check:day1`."),
    note("Your secret key is in a .env file. Is it safe now?", "Think first"),

    h2("learn", "Learn"),
    ul(
      "**The browser is a shop counter.** Anything you put there, every customer can see. The server is the back room, for staff only. Secrets belong in the back room.",
      "**Watch the name.** In Next.js, a variable that starts with `NEXT_PUBLIC_` is copied into the browser's files when browser code uses it. In Vite apps, `VITE_` does the same. Never put a secret in one.",
      "**Deleted is not gone.** Git remembers old versions, so a key you once committed is still in the history. Rotate it: turn the old key off and make a new one.",
      "**.gitignore** lists the files Git must never save. .env belongs there.",
      "**Status codes tell the truth.** 200 means all good, 400 means bad input, 401 means not logged in, 404 means not found. AI code often returns 200 for everything.",
    ),

    h2("build", "Build it with me"),
    ol(
      "Open the Zing Phone X1 page. Press F12, open **Network**, and click **Summarise reviews with AI**.",
      "Click the completions request and look under **Headers** for Authorization. That is VibeKart's secret AI key, visible to every visitor.",
      "Now let the script find every leaked key, including the ones in Git history:",
    ),
    shell("npm run attack:day01-find-key"),

    h2("prompt", "Prompt for your AI"),
    prompt("Audit this project for secrets exposed to the browser. List every API key, token and database URL, where it is read, and whether that code runs in the browser or on the server. Move every third-party call to a server route, use server-only environment variables, and add .env to .gitignore. Make the endpoints return 400 for bad input, 401 without login and 404 for missing items. Don't change any other behaviour. Show me the diff file by file."),
    tip("`NEXT_PUBLIC_DATA_KEY` and `NEXT_PUBLIC_RAZORPAY_KEY_ID` are meant to be public. Leave them alone."),

    h2("task", "Your task"),
    ol(
      "Run the prompt on a new branch. Read the diff file by file.",
      "Answer three questions. Is there a secret in any `NEXT_PUBLIC_` variable? (No.) Is .env in .gitignore? (Yes.) Did the AI change only the files you expected, with no new packages? (Yes.)",
      "Open http://localhost:4000/console and click **Rotate key** for all three keys. Put the new keys in .env.local only, using the server-only names your AI chose. Restart `npm run dev`.",
      "Put the app online with Vercel. Follow SETUP.md, \"Day 1: deploy to Vercel\". Add your settings in Vercel, not in the code.",
      "Copy your live address into .env.local as `DEPLOY_URL=`.",
    ),
    warn("On the live site you can browse, search and log in. Checkout, email and the AI assistant need the practice services, so they work only on your laptop. Don't share the live link yet. The app still has serious problems."),

    h2("check", "Check"),
    p("Run `npm run check:day1`. Your target is **6 of 6**: no keys in the browser files, no working keys in Git history, three correct status codes, and a live site that loads."),
    note("\"If a key reaches GitHub, I rotate it first. Then I move it to a server-only variable, add .env to .gitignore, and check whether the old key was misused.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check, your live address (to your mentor only) and three lines: which key was leaking, why visitors could see it, and what you changed. Hide any key in your screenshots."),
    p("**Bonus:** search one of your own older projects for `sk-`, `NEXT_PUBLIC_` and `VITE_`. Write down what you find."),
    p("**Share it:** \"I found a secret API key in an app in 10 seconds, using only the browser. Then I fixed it.\""),

    h2("quiz", "Day 1 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 1; Day 2 then opens the next day."),
    passQuiz(
      4,
      {
        q: "Why can visitors see a key used in browser code?",
        options: [
          "Browser code is downloaded to their computer, so everything in it can be read",
          "Only if they hack the server",
          "Only if the site has no password",
          "They can't: keys are always encrypted",
        ],
        answer: 0,
        why: "The browser is the shop counter. Whatever code runs there is sent to every visitor, keys included.",
      },
      {
        q: "You deleted a leaked key from the code. What must you still do?",
        options: [
          "Rotate it: turn the old key off and make a new one",
          "Nothing, it's gone",
          "Rename the file it was in",
          "Make the repository private",
        ],
        answer: 0,
        why: "Git keeps every old version, so the key is still in the history. Only turning it off makes it useless.",
      },
      {
        q: "Someone asks for their orders without logging in. Which status code is right?",
        options: ["401", "200", "404", "500"],
        answer: 0,
        why: "401 means \"not logged in\". 200 would say all is well, which is exactly the lie AI code often tells.",
      },
      {
        q: "Which variable is safe to hold a secret in a Next.js app?",
        options: [
          "A server-only variable such as OPENAI_API_KEY, read only in server code",
          "NEXT_PUBLIC_OPENAI_KEY",
          "VITE_OPENAI_KEY",
          "A constant at the top of a page component",
        ],
        answer: 0,
        why: "Anything starting with NEXT_PUBLIC_ (or VITE_ in Vite) is copied into the browser's files.",
      },
      {
        q: "What does adding .env to .gitignore do?",
        options: [
          "Git never saves that file, so its secrets don't reach GitHub",
          "It encrypts the file",
          "It deletes the keys already in the Git history",
          "It hides the file from your editor",
        ],
        answer: 0,
        why: "It stops future commits. A key already committed is still in the history, which is why you rotate it.",
      },
      {
        q: "The AI says \"Fixed!\" after moving the keys. What do you do next?",
        options: [
          "Read the diff file by file, then run npm run check:day1",
          "Merge it into main straight away",
          "Ask the AI if it is sure",
          "Deploy and see if anyone complains",
        ],
        answer: 0,
        why: "\"Fixed!\" is not proof. The diff and the check are.",
      },
    ),
  ],
};
