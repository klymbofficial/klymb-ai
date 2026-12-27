import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, table, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 15 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day15: CourseModule = {
  slug: "its-only-one-question",
  number: 15,
  title: "It’s only one question",
  summary: "Estimate a late change by listing the finished work that it reopens.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 15 video: It’s only one question",
      file: "day-15.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-15.vtt",
      poster: "/videos/ai-for-project-managers/day-15-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("form", "What one question costs"),
    p(
      "An insurance claim form is nearly done when someone asks for one more question. AI estimates 3 days. But the form feeds 4 tested screens (2 days each to retest), and a training video shows the old form (4 days to redo). The printed posters don't show it.",
    ),
    table(
      ["Work","Days"],
      [
        ["Build the question","3"],
        ["Retest 4 screens","8"],
        ["Redo the video","4"],
        ["**Total**","**15**"],
      ],
    ),
    example(
      "It's **15 days of work**, and the AI's 3 days are only a fifth of that. Offer to add it in the first update after launch, when those screens get tested anyway.",
      "The answer",
    ),

    h2("why", "Finished work leans on finished work"),
    p(
      "Tests, training and approvals were true about the old version. Change it, and each of them goes from \"finished\" to \"maybe\", without anyone telling you. The later it is, the more is leaning on it.",
    ),
    warn(
      "You ask, \"How long does it take to add this?\" and get a fair answer, for an empty page.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**List what's finished.** Not the plan. The things that are done.",
      "**Ask who trusted it.** Give AI the list: \"Which of these could depend on this? For each one, tell me why.\" Then check every line yourself.",
      "**Find a cheaper moment.** Is there a time when these things will be open anyway? Offer two prices: now, and then.",
    ),

    h2("less", "When you can't wait"),
    p(
      "Make the change **touch less**. One screen instead of four, and one sentence under the video instead of a new one, turned 15 days into 5.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "Early in a project, little is leaning on anything. Say yes more easily.",
      "If something is wrong or unsafe, fix it now.",
      "Show the list, not only the total.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The new logo",
      brief: "Two weeks before a (fictional) coffee shop chain opens a new shop, the owner wants a slightly different logo. The designer needs 1 day. Finished work that shows the logo: the sign (6 days to remake), cups (already printed, 5 days to reprint) and the website (half a day). The floor plan and the staff contracts don’t show it. In three months, the cups run out and will be reordered.",
      tasks: [
        "What does the change cost now?",
        "What does it leave alone?",
        "Offer the owner a cheaper way.",
      ],
      model: [
        "1 + 6 + 5 + 0.5 is **12.5 days of work**, not 1.",
        "The floor plan and the contracts. Say so, because it shows you’ve looked.",
        "Change the website now (half a day, plus the designer’s day), print the new logo on the next cup order, and change the sign later. The opening stays safe.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Does it have to be reopened?",
      "A museum (fictional) wants to change its opening time from 9:00 to 10:00, three weeks before it opens. Which finished things are affected?",
      {
        kind: "classify",
        buckets: [
          { id: "open", label: "Reopen it" },
          { id: "ok", label: "Still true" },
        ],
        items: [
          { text: "The printed visitor leaflet with the opening hours", bucket: "open", why: "It would tell people the wrong time." },
          { text: "The staff schedule, which starts at 8:30", bucket: "open", why: "Shifts are built around the opening time." },
          { text: "The paintings’ insurance", bucket: "ok", why: "It doesn’t depend on the hour. Check the paper once to be sure." },
          { text: "The school bookings for 9:15", bucket: "open", why: "Those classes would stand in front of a closed door." },
          { text: "The color of the walls", bucket: "ok", why: "Nothing about it changes." },
          { text: "The approved agreement with the café, “open with the museum from 9:00”", bucket: "open", why: "An approval counts as finished work, too, and this one names the time." },
        ],
      },
      "For each finished thing, ask: is this still true after the change?",
    ),

    h2("quiz", "Day 15 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 15; Day 16 then opens the next day."),
    passQuiz(
      4,
      {
        q: "AI says a late change takes 2 days to build. What does that number leave out?",
        options: [
          "The finished work that the change reopens",
          "The time to write the request",
          "The cost of the AI tool",
          "The next project",
        ],
        answer: 0,
        why: "Tests, training and approvals that relied on the old version may all need another look.",
      },
      {
        q: "A change takes 2 days to build, reopens 3 tests of 1 day each and a 5-day guide. How much work is it?",
        options: [
          "10 days",
          "2 days",
          "8 days",
          "5 days",
        ],
        answer: 0,
        why: "2 + 3 + 5 is 10.",
      },
      {
        q: "Why does the same request cost more in month five than in month one?",
        options: [
          "More finished work is leaning on it",
          "People work more slowly",
          "AI estimates go up",
          "The request gets bigger",
        ],
        answer: 0,
        why: "The change is the same size. What stands on top of it has grown.",
      },
      {
        q: "What’s the best thing to give AI when you check a late change?",
        options: [
          "Your list of finished work, with the question “Which of these could depend on this?”",
          "The request on its own",
          "The original plan from month one",
          "The budget",
        ],
        answer: 0,
        why: "It can look for links across the whole list. You check which are real.",
      },
      {
        q: "A late change is a good idea, but expensive now. What do you look for?",
        options: [
          "A later moment when the affected parts will be open anyway",
          "A way to hide the cost",
          "A second estimate that’s lower",
          "A reason to refuse it for good",
        ],
        answer: 0,
        why: "When things get tested or replaced anyway, most of the cost disappears.",
      },
      {
        q: "A new law means the change can’t wait. How do you bring the cost down?",
        options: [
          "Change it so that fewer finished things are touched",
          "Skip the testing",
          "Build it faster",
          "Launch without telling anyone",
        ],
        answer: 0,
        why: "One screen instead of four, a note instead of a new video. The savings are in what it touches.",
      },
    ),

    h2("today", "Use it today"),
    p("Take one late request, and list the finished work it would reopen before you answer."),
    ul(
      "You used your list of finished work, not the plan.",
      "The total includes testing, training and approvals.",
      "You have a cheaper moment, or a version that touches less.",
    ),
    takeaways(
      "The cost of a late change is mostly in the finished work it reopens.",
      "AI’s estimate is for an empty page, unless you give it your list of finished work.",
      "Look for a moment when those things will be open anyway.",
      "If you can’t wait, make the change touch less.",
    ),
  ],
};
