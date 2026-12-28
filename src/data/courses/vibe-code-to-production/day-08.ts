import type { CourseModule } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 8 of Vibe Code to Production: two videos, Part A and Part B. From the student handbook. */
export const day08: CourseModule = {
  slug: "day-08",
  number: 8,
  title: "Secrets, uploads and packages",
  summary: "Lock sensitive data, then check everything that comes in from outside: files, links, packages and bots.",
  minutes: 90,
  blocks: [
    clip("day-08-a", "Day 8 Part A: Secrets and encryption", 6, { part: "Part A · Secrets and encryption" }),
    clip("day-08-b", "Day 8 Part B: Uploads, packages and bots", 6, { part: "Part B · Uploads, packages and bots" }),

    h2("goal", "Goal"),
    p("Lock sensitive data, then check everything that comes in from outside: files, links, packages and bots. Two sittings of about 45 minutes. Check: `npm run check:day8`."),

    h2("part-a", "Part A: Secrets and encryption"),
    note("A copy of your database leaks. Passwords are hashed. Are the sellers' PAN numbers safe?", "Think first"),
    h3("Learn"),
    ul(
      "**HTTP is an open postcard. HTTPS is a locked box.** Send every visitor to HTTPS. The HSTS header tells the browser to use it from then on.",
      "**A certificate is your site's ID card,** with an expiry date. Hosts like Vercel renew it for you. Set an expiry alert anyway.",
      "**Hash or encrypt?** Hash what you only compare (passwords). Encrypt what you must read again (PAN).",
      "**Keep the key away from the locker.** The encryption key goes in an environment variable, never in the database. Keep a safe copy: if the key is lost, so is the data.",
      "**Change a password without downtime:** make the new one, move the app to it, check, then switch off the old one. Write the steps in a runbook.",
      "**An audit log** records who did what, to what, when and from which IP. Never write secrets in it.",
    ),
    h3("Build it with me"),
    shell("npm run attack:day08-plain-http\nnpm run attack:day08-pan-dump\nnpm run attack:day08-naive-rotation"),
    p("Look closely at the dump. The GSTIN column contains the whole PAN in its middle ten letters."),
    h3("Prompt for your AI"),
    prompt(`Make this app redirect all HTTP to HTTPS and send an HSTS header. Encrypt the PAN column at field level with a key from an environment variable, and migrate the existing rows. Add an audit_log table that records actor, action, target, time and IP for every admin action. Write a short runbook for rotating the database password without downtime.

First list every column that contains a PAN, including GSTIN.

Never print the key.

Show me the diff file by file.

To match our app:
- Redirect only when the x-forwarded-proto header says http, and never on localhost. Do this in development mode too.
- An admin refund must add one row to audit_log.`),
    h3("Your task"),
    ol(
      "Run the prompt. Check that the list of columns includes GSTIN. The day's check looks only at the PAN column, so this one is on you.",
      "Run the PAN migration on a Neon test branch first, then on your main one.",
      "Delete .vibekart/sample-dump.csv. It still has the PAN numbers in plain text.",
      "Follow your own runbook once, step by step. Fix any step that was unclear.",
      "Is the PAN stored as plain text anywhere, including logs? (No.)",
    ),
    tip("On your laptop, the plain-HTTP attack still answers 200 after the fix, because localhost has no HTTPS. That's fine. Trust the check."),

    h2("part-b", "Part B: Uploads, packages and bots"),
    note("The package razorpay-payment-verify-utils is installed and the app works. Is the package safe?", "Think first"),
    h3("Learn"),
    ul(
      "**AI invents package names.** Attackers can publish harmful packages under those names. This is called slopsquatting.",
      "**Three checks before you install:** is it on npm, do many people use it, and was it updated recently?",
      "**npm audit** lists known security holes in your packages. **Dependabot** tells you when an update is out.",
      "**Four gates for uploads:** limit the size, check the real type inside the file, re-create the image, and store it in a private place.",
      "**SVG files can carry code.** Don't accept them as photos.",
      "**SSRF** tricks your server into fetching something from inside your own network. Block internal addresses and don't follow redirects.",
      "**Bots:** add a CAPTCHA such as Turnstile to signup, plus a rate limit.",
    ),
    h3("Build it with me"),
    shell("npm run attack:day08-fake-package\nnpm run attack:day08-big-upload\nnpm run attack:day08-svg-upload\nnpm run attack:day08-ssrf\nnpm run attack:day08-bot-signups"),
    h3("Prompts for your AI"),
    prompt(`Check every package in package.json: does it exist on the npm registry, how many weekly downloads does it have, when was it last updated, and does it have known vulnerabilities? Flag anything suspicious and don't install anything new. Then add upload limits: 5 MB max, images only (checked by file content), re-encode images, private storage. Block private and internal IP addresses in the fetch-by-URL feature.

Show me the diff file by file.

To match our app:
- Answer 413 for a file over 5 MB before you read all of it. Reject SVG files. Don't follow redirects when you fetch a link.`),
    p("Next, remove the fake package:"),
    prompt("Remove the package razorpay-payment-verify-utils and its vendor folder. Replace it with one small function in our own code that does the same job. Show me every file that used it."),
    p("Then stop the bots:"),
    prompt("Add Cloudflare Turnstile to the signup page, and limit signups per IP address. Use the test keys from docs/days/day08.md. Check the token on the server only when TURNSTILE_SECRET_KEY is set. Add the turnstileToken field to the signup schema, and allow https://challenges.cloudflare.com for scripts and frames in our CSP. Don't add any package."),
    h3("Your task"),
    ol(
      "If the AI asks to install sharp for images, do the three checks yourself, then decide. It's a real package that comes with Next.js.",
      "Run the five attacks again and read the status codes: 413 for the big file, a 4xx for the SVG, 400 for the internal link.",
      "Upload one normal photo. It must still work.",
      "Turn on Dependabot in your fork's settings.",
      "Run an OWASP ZAP baseline scan on your own app. Write down its top three findings.",
      "Review: did the AI install a package you didn't approve? (No.) Is the limit 5 MB, with files kept private? (Yes.)",
    ),

    h2("check", "Check"),
    p("Run `npm run check:day8`. Your target is **8 of 8**."),
    warn("The check looks only at the PAN column. The GSTIN column hides the same PAN, so a green check is not enough on its own."),
    note("\"Before I install a package an AI suggests, I check that it's on npm, how many people use it and when it was updated. If the job takes one line, I write it myself.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check, your password-rotation runbook, and three lines on the GSTIN trap: why a green check was not enough."),
    p("**Bonus:** run `npm audit` on one of your older projects. How many high or critical problems does it have?"),
    p("**Share it:** \"An AI had installed a package that doesn't exist on npm. It did one line of maths.\""),

    h2("quiz", "Day 8 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 8; Day 9 then opens the next day."),
    passQuiz(
      4,
      {
        q: "Why encrypt a PAN instead of hashing it?",
        options: ["You need to read it again", "Hashing is too slow", "Encryption needs no key", "PANs are too long to hash"],
        answer: 0,
        why: "Hash what you only compare, like passwords. Encrypt what you must read back.",
      },
      {
        q: "What do you check before installing a package an AI suggests?",
        options: [
          "That it exists on npm, is widely used and is maintained",
          "That its name sounds right",
          "That the AI is confident",
          "That it has a logo",
        ],
        answer: 0,
        why: "AI invents package names, and attackers publish under them (slopsquatting).",
      },
      {
        q: "A file is called photo.png. Is it safely an image?",
        options: ["Not until you check its content", "Yes, the name says so", "Yes, if it's under 5 MB", "Only on Windows"],
        answer: 0,
        why: "Anyone can name a file anything. Check the real type inside it, then re-create the image.",
      },
      {
        q: "Where does the encryption key for the PAN column belong?",
        options: [
          "In an environment variable, with a safe copy kept elsewhere",
          "In the same database table",
          "In the code, so it's never lost",
          "In the audit log",
        ],
        answer: 0,
        why: "Keep the key away from the locker. If the key is lost, so is the data.",
      },
      {
        q: "The fetch-by-URL feature is asked to load http://169.254.169.254/. What is this attack?",
        options: [
          "SSRF: tricking your server into fetching something inside your own network",
          "XSS",
          "Brute force",
          "Slopsquatting",
        ],
        answer: 0,
        why: "Block private and internal addresses, and don't follow redirects.",
      },
      {
        q: "Why not accept SVG files as product photos?",
        options: ["SVG files can carry code", "They are too big", "Browsers can't show them", "They have no colours"],
        answer: 0,
        why: "An SVG is text that can include scripts. Accept only real image formats.",
      },
    ),
  ],
};
