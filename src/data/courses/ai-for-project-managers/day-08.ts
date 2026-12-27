import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 8 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day08: CourseModule = {
  slug: "twenty-drafts-a-week",
  number: 8,
  title: "Twenty drafts a week",
  summary: "Find the step that limits the whole project before you add AI.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 8 video: Twenty drafts a week",
      file: "day-08.mp4",
      minutes: 9,
      captions: "/videos/ai-for-project-managers/day-08.vtt",
      poster: "/videos/ai-for-project-managers/day-08-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("articles", "Twice as many drafts, the same date"),
    p(
      "A team must publish 120 help articles. Writers finish 10 a week, two reviewers can check 6, and nothing is published without a review. AI lifts the writers to 20 a week, and the plan now says \"half the time\".",
    ),
    example(
      "**Still 6 a week**, so still 20 weeks. Only the pile changed: it grew by 4 a week, and now it grows by 14. Use AI just before the review, for broken links, missing steps and style. If reviews go from 6 to 10 a week, the project drops to 12 weeks.",
      "The answer",
    ),

    h2("why", "The slowest step sets the pace"),
    p(
      "Work leaves a project only as fast as its slowest step (the **bottleneck**) lets it through. Speeding up any other step doesn't just fail to help. It builds a pile in front of the slow one.",
    ),
    warn(
      "The first step is the easiest place to use AI, and drafts, tasks started and hours saved all go up. Put the number from the **end** of the line on the wall instead.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Find the pile.** Don't ask who's slowest. Walk along the steps and look for work that's standing still.",
      "**Help that step, and nothing else.** First take away the jobs that don't belong there. Then add AI.",
      "**Walk the line again.** Once you fix the slowest step, another one becomes the slowest. Follow the pile.",
    ),

    h2("no-pile", "When there's no pile"),
    p(
      "If everyone inside is waiting, too little work is coming in. Find the **first person who's waiting** and ask what for. The pile may be in someone else's building.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "Faster drafting helps if the extra time goes into cleaner drafts that are quicker to review.",
      "Ask \"What's in your way?\", never \"Why are you slow?\"",
      "Don't speed up a safety check by removing it.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The insurance claims",
      brief: "A team clears old insurance claims in four steps. Sorting: 90 a day. Reading: 70 a day. Deciding: 25 a day. Paying: 60 a day. There are 2,000 claims. The manager wants AI for reading, to get it to 140 a day.",
      tasks: [
        "How many claims are finished each day now, and how many days will it take?",
        "What would the AI for reading change?",
        "Where would you use AI, and for what?",
        "If deciding goes up to 80 a day, which step is the slowest?",
      ],
      model: [
        "**25 a day**, because deciding is the slowest step. 2,000 ÷ 25 is 80 working days.",
        "Nothing at the end of the line. The pile in front of deciding would just grow faster.",
        "Just before deciding: a one-page summary of each claim with the missing documents marked, so the person who decides doesn’t have to search. A person still decides.",
        "**Paying**, at 60 a day. The project would take about 34 days, and that’s the next place to look.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Will the project finish sooner?",
      "A team prints and ships photo books. Designing: 40 a day. Printing: 15 a day. Packing: 50 a day. Decide what each change does.",
      {
        kind: "classify",
        buckets: [
          { id: "yes", label: "Finishes sooner" },
          { id: "no", label: "Changes only the pile" },
        ],
        items: [
          { text: "AI doubles the designs to 80 a day.", bucket: "no", why: "Printing still lets 15 through. The pile in front of it grows." },
          { text: "The printer runs through lunch, for 4 more books a day.", bucket: "yes", why: "It helps the slowest step, so 19 come out instead of 15." },
          { text: "A new machine packs 100 a day.", bucket: "no", why: "Packing already waits for the printer." },
          { text: "AI checks files before printing, so fewer books are printed twice.", bucket: "yes", why: "Reprints use up the slowest step. Fewer of them means more finished books." },
          { text: "The design team works on Saturdays.", bucket: "no", why: "More designs, the same 15 prints." },
          { text: "Someone else changes the paper, so the printer operator never has to stop.", bucket: "yes", why: "It takes a side job away from the slowest step, and that’s often free." },
        ],
      },
      "Only the changes that touch printing move the date.",
    ),

    h2("quiz", "Day 8 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 8; Day 9 then opens the next day."),
    passQuiz(
      4,
      {
        q: "Step A does 30 a week, step B does 8, step C does 20. How many get finished each week?",
        options: [
          "8",
          "20",
          "30",
          "About 19, the average",
        ],
        answer: 0,
        why: "The slowest step sets the pace for everything.",
      },
      {
        q: "In that same line, AI doubles step A to 60. What changes?",
        options: [
          "The pile in front of step B grows faster",
          "Finished work doubles",
          "Step C becomes the slowest step",
          "The project ends in half the time",
        ],
        answer: 0,
        why: "Nothing extra gets through B. It just stands in front of it.",
      },
      {
        q: "What’s the quickest way to find the slowest step?",
        options: [
          "Look for the place where work stands still and waits",
          "Ask everyone who the slowest person is",
          "Look for the team with the most tasks started",
          "Look for the step with the oldest software",
        ],
        answer: 0,
        why: "Piles are easy to see, and nobody has to be blamed.",
      },
      {
        q: "You’ve helped the slowest step, and it’s now fast. What next?",
        options: [
          "Walk the line again, because another step is now the slowest",
          "Keep improving the same step",
          "Stop, because the line has no slowest step anymore",
          "Add AI to every step",
        ],
        answer: 0,
        why: "There’s always a slowest step. The pile moves, and you follow it.",
      },
      {
        q: "Nobody on the team has a pile, and everyone’s waiting. Where do you look?",
        options: [
          "Before the first step, where the work comes from",
          "At the last step",
          "At the person who talks the most",
          "At the AI tool’s settings",
        ],
        answer: 0,
        why: "If everyone is empty, too little is coming in. The pile may be outside your team.",
      },
      {
        q: "Which number belongs on the wall?",
        options: [
          "Articles published each week",
          "Drafts written each week",
          "Hours saved by AI",
          "Tasks started",
        ],
        answer: 0,
        why: "People outside the team only get something from what comes out at the end.",
      },
    ),

    h2("today", "Use it today"),
    p("Draw your project’s steps in a row, write how many a week get through each one, and check whether your AI helps the slowest."),
    ul(
      "Every step has a number, or an honest guess.",
      "You found the biggest pile, or the first person who’s waiting.",
      "You asked that person what’s in their way.",
    ),
    takeaways(
      "Speed up any step except the slowest one, and the project doesn’t finish sooner.",
      "Extra work in front of the slow step just becomes a pile.",
      "Use AI at the slowest step, or right before it.",
      "After every fix, walk the line again. The pile moves.",
    ),
  ],
};
