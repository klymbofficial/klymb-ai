import type { CourseModule } from "../types";
import { h2, h3, p, ul, ol, note, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 17 of Vibe Code to Production: two videos, Part A and Part B. From the student handbook. */
export const day17: CourseModule = {
  slug: "day-17",
  number: 17,
  title: "Fast on any phone",
  summary: "Make VibeKart fast on a cheap phone and usable by everyone.",
  minutes: 90,
  blocks: [
    clip("day-17-a", "Day 17 Part A: Fast on 4G", 5, { part: "Part A · Fast on a 4G phone" }),
    clip("day-17-b", "Day 17 Part B: Everyone can use it", 5, { part: "Part B · Everyone can use it" }),

    h2("goal", "Goal"),
    p("Make VibeKart fast on a cheap phone and usable by everyone. Two sittings of about 45 minutes. Check: `npm run check:day17`."),

    h2("part-a", "Part A: Fast on a 4G phone"),
    note("The home page weighs 8 MB. What takes the most space: photos, code or text?", "Think first"),
    h3("Learn"),
    ul(
      "**Measure on a slow phone, not on your laptop.** Lighthouse is Google's free test. It pretends to be a slow phone and gives a score out of 100.",
      "**Photos:** send a small photo to a small screen, in a modern format such as WebP. Load photos lower on the page only when the user scrolls (lazy loading).",
      "**JavaScript:** remove big libraries that do small jobs. Give each page only its own code (code splitting).",
      "**Budget:** keep the home page's code under 200 KB, and let an automatic test guard it.",
      "**Debounce:** wait until typing stops, then search once.",
      "**Browser cache** keeps files so they aren't downloaded again. **A CDN** serves them from a nearby city.",
    ),
    h3("Build it with me"),
    shell("npm run attack:day17-lighthouse\nnpm run attack:day17-search-requests"),
    p("Write down the score, the page weight and the number of search requests."),
    h3("Prompt for your AI"),
    prompt(`Run a bundle analysis and list the 10 biggest dependencies with lighter alternatives. Code-split routes, convert images to the framework's image component with proper sizes and lazy loading, add long cache headers for hashed static files, debounce the search box by 300 ms, and add a CI check that fails if the main JavaScript bundle grows over 200 KB gzipped.

Don't change how any page looks.

Test login on a production build.

To match our app:
- All JavaScript that the home page loads must add up to 200 KB or less, gzipped.`),
    h3("Your task"),
    ol(
      "Run the prompt. Is the main bundle smaller? (Yes.) Do images use the framework's image component? (Yes.)",
      "Compare the home page before and after. It should look the same.",
      "Test the live build. Stop `npm run dev`. Run `npm run build`, then `npm start`, and log in. If the login button does nothing, see \"Test login on a live build too\" in docs/days/day06.md.",
      "Run both attacks again. The three Part A items should be green.",
    ),

    h2("part-b", "Part B: Everyone can use it"),
    note("Your mouse is broken. Can you still order from VibeKart with only the keyboard?", "Think first"),
    h3("Learn"),
    ul(
      "**A screen reader reads the page aloud.** Without names, it says \"button, button, image\". Give every photo alt text and every button and input a name.",
      "**Use real buttons and links.** Text that only looks like a button can't be reached with the keyboard.",
      "**Never remove the focus outline.** It shows keyboard users where they are. Always leave a way out of pop-ups.",
      "**Contrast:** pale grey text is hard to read in sunlight too.",
      "**Test at 360 pixels wide.** Nothing should scroll sideways.",
      "**Error boundary:** if the reviews break, only the reviews box shows an error. The page stays up.",
      "**SEO basics:** a title and description for each page, a sitemap and a robots.txt.",
    ),
    h3("Build it with me"),
    ol("Scan five pages for problems:"),
    shell("npm run attack:day17-axe"),
    ol(
      "Put your mouse away. Go from the cart to a placed order with only Tab and Enter. Where do you get stuck?",
      "In your browser's device toolbar, set the width to 360 and open the cart.",
    ),
    h3("Prompt for your AI"),
    prompt(`Review the checkout flow for accessibility: missing labels, missing alt text, buttons without names, focus order, colour contrast and keyboard traps. Fix them so the whole checkout works by keyboard alone. Add an error boundary around the reviews widget, custom 404 and 500 pages, page titles and meta descriptions, a sitemap and robots.txt.

Use real buttons and links. Don't change the design.

Show me the diff file by file.

To match our app:
- Nothing may scroll sideways on a screen 360 pixels wide.`),
    h3("Your task"),
    ol(
      "Run the prompt on the checkout pages. Does every button and input there have a name? (Yes.)",
      "Repeat the scan, the keyboard test and the 360-pixel test.",
      "Open a page that doesn't exist. You should see a friendly 404 page with a way back.",
    ),

    h2("check", "Check"),
    p("Run `npm run check:day17`. It takes about 3 minutes. Your target is **6 of 6**."),
    note("\"I measure with Lighthouse, fix images and extra JavaScript first, then measure again. I also test the full checkout with only the keyboard.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check, your Lighthouse score before and after, and a short screen recording of a keyboard-only checkout."),
    p("**Bonus:** close your eyes and use your phone's screen reader (TalkBack or VoiceOver) on your live site for one minute."),
    p("**Share it:** \"I put my mouse away and tried to buy something from our shop. I couldn't. Now I can.\""),

    h2("quiz", "Day 17 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 17; Day 18 then opens the next day."),
    passQuiz(
      4,
      {
        q: "A website is slow on mobile. What do you do first?",
        options: ["Measure it with Lighthouse", "Buy a bigger server", "Remove all photos", "Rewrite it"],
        answer: 0,
        why: "Measure on a pretend slow phone, fix the biggest things, then measure again.",
      },
      {
        q: "Someone types \"iphone\" in search. How many searches should reach the server?",
        options: ["One or two, not six", "Six, one per letter", "Zero", "Twelve"],
        answer: 0,
        why: "Debounce waits 300 ms after typing stops, then searches once.",
      },
      {
        q: "Why use a real <button> and not a styled <div>?",
        options: [
          "It works with the keyboard and screen readers",
          "It looks nicer",
          "Divs are slower",
          "Buttons can't be styled",
        ],
        answer: 0,
        why: "Text that only looks like a button can't be reached with Tab or announced properly.",
      },
      {
        q: "What usually makes a home page weigh 8 MB?",
        options: [
          "Large photos, then big JavaScript libraries",
          "The text",
          "The page title",
          "The cookies",
        ],
        answer: 0,
        why: "Send small, modern-format photos and lazy-load the ones lower down, then cut extra code.",
      },
      {
        q: "The reviews widget crashes. What should happen to the product page?",
        options: [
          "Only the reviews box shows an error; the page stays up",
          "The whole page shows a 500",
          "The user is logged out",
          "The page reloads forever",
        ],
        answer: 0,
        why: "An error boundary keeps one broken part from taking the page down.",
      },
      {
        q: "Why keep the focus outline?",
        options: [
          "It shows keyboard users where they are",
          "It's required for SEO",
          "It makes buttons bigger",
          "Browsers need it to load",
        ],
        answer: 0,
        why: "Without it, a keyboard user can't see which button Enter will press.",
      },
    ),
  ],
};
