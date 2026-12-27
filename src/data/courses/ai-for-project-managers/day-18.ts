import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, table, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 18 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day18: CourseModule = {
  slug: "just-in-case",
  number: 18,
  title: "Just in case",
  summary: "Move hidden padding out of single tasks and into one shared buffer.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 18 video: Just in case",
      file: "day-18.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-18.vtt",
      poster: "/videos/ai-for-project-managers/day-18-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("padding", "Fifty, thirty or forty"),
    p(
      "Five tasks run one after another. Each owner said 10 days, but it usually takes 6, and the other 4 are \"just in case\". AI suggests cutting every task to 6 and promising 30 days.",
    ),
    table(
      ["Plan","Days","What happens with a surprise"],
      [
        ["Padding in every task","50","often used up before it's needed"],
        ["Everything cut","30","the end moves at once"],
        ["One shared buffer","40","someone takes days from the 10"],
      ],
    ),
    example(
      "Plan each task at 6 days, and put **one shared 10-day buffer** at the end. That's 10 days shorter than the padded plan, and it can still take a hit.",
      "The answer",
    ),

    h2("why", "Why hidden days don't protect you"),
    p(
      "People start later when they know there's room. Early finishes are rarely passed on, and delays always are. And bad luck doesn't hit everyone at once, so one shared reserve can be much smaller than five private ones.",
    ),
    warn(
      "Cutting all the padding looks efficient. Then one bad day moves the end, and next time people hide more. Padding isn't a lie. It's fear of being blamed.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Ask for two numbers.** \"How long does it usually take? And if things go badly?\" Plan with the first.",
      "**Build one buffer.** Add up the differences, keep about half, and put it at the end with a clear name. Ask AI which combinations would use it up.",
      "**Watch it shrink.** Every week, compare the work done with the buffer used. Act while there's still some left.",
    ),

    h2("protect", "When someone wants to spend it"),
    p(
      "Don't hide it again. Say what it buys: \"With these ten days, I can promise the 20th. Without them, I can only hope.\"",
    ),

    h2("limits", "Where it stops"),
    ul(
      "Fixed dates from outside, like a weekly truck, need a little room of their own.",
      "Half is a starting size. Your own records are better.",
      "If you sigh when someone uses the buffer, the padding comes back.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The food truck",
      brief: "A friend is setting up a food truck in four steps that follow each other: permit, kitchen, painting, stock. The owners said 12, 15, 8 and 9 days. Asked again, they said it usually takes 8, 9, 5 and 6 days.",
      tasks: [
        "How long is the padded plan, and how long is the usual work?",
        "How big is a shared buffer of about half, and what do you promise?",
        "After two steps, 6 buffer days are gone. What do you do?",
      ],
      model: [
        "12 + 15 + 8 + 9 is **44 days**. 8 + 9 + 5 + 6 is **28 days**.",
        "The difference is 16, so the buffer is **8 days**, and you promise **36 days**.",
        "Half the steps are done, but three quarters of the buffer is gone. Act now: order the stock early, or get help with the painting. Don’t wait until it’s empty.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Does it protect the date?",
      "Decide whether each habit protects the end date or wastes the safety.",
      {
        kind: "classify",
        buckets: [
          { id: "yes", label: "Protects the date" },
          { id: "no", label: "Wastes the safety" },
        ],
        items: [
          { text: "One 8-day buffer at the end, visible on the plan", bucket: "yes", why: "Whoever has bad luck can use it." },
          { text: "Each person quietly adds 30%", bucket: "no", why: "It’s usually used up by a late start, and nobody shares it." },
          { text: "Cutting every estimate to the best case", bucket: "no", why: "There’s nothing left to absorb a surprise." },
          { text: "Checking every week how much buffer is left", bucket: "yes", why: "You see trouble while you can still act." },
          { text: "Finishing two days early and “polishing” until the deadline", bucket: "no", why: "The early days never reach the next person." },
          { text: "Telling the next person at once when you finish early", bucket: "yes", why: "An early finish only helps if it’s passed on." },
        ],
      },
      "Safety helps when it’s shared, visible and passed on.",
    ),

    h2("quiz", "Day 18 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 18; Day 19 then opens the next day."),
    passQuiz(
      4,
      {
        q: "Four tasks in a row are padded from 5 to 9 days each. With a shared buffer of half the padding, how long is the plan?",
        options: [
          "28 days",
          "36 days",
          "20 days",
          "32 days",
        ],
        answer: 0,
        why: "4 × 5 is 20 days of work. The padding is 16, half of it is 8, and 20 + 8 is 28.",
      },
      {
        q: "Why does padding inside each task often fail?",
        options: [
          "People start later, and early finishes aren’t passed on",
          "It’s too small",
          "AI ignores it",
          "Managers forget to add it",
        ],
        answer: 0,
        why: "The hidden days are used up quietly, and only delays reach the next person.",
      },
      {
        q: "AI suggests removing all the padding. What’s missing from that plan?",
        options: [
          "Anything that can absorb a surprise",
          "The names of the owners",
          "A shorter deadline",
          "More tasks",
        ],
        answer: 0,
        why: "Five tasks in a row would all have to go smoothly.",
      },
      {
        q: "Why can a shared buffer be smaller than the padding it replaces?",
        options: [
          "Not every task goes badly at the same time",
          "People work faster without padding",
          "The sponsor prefers it",
          "Buffers are never used",
        ],
        answer: 0,
        why: "Private safety only helps one task. Shared safety goes where the bad luck is.",
      },
      {
        q: "Half the work is done, and 80% of the buffer is gone. What do you do?",
        options: [
          "Act now, while there’s still some left",
          "Wait until it’s empty",
          "Nothing, because half the work is done",
          "Hide the number from the sponsor",
        ],
        answer: 0,
        why: "The buffer is a warning light. Compare it with the work that’s left.",
      },
      {
        q: "Your sponsor wants to open earlier, because “there are ten free days.” What do you say?",
        options: [
          "“They’re why I can promise the date. Without them, I can only hope.”",
          "“You’re right, let’s use them.”",
          "“They’re not on the plan anymore.”",
          "“The AI put them there.”",
        ],
        answer: 0,
        why: "Say what the buffer buys, and let the sponsor choose with open eyes.",
      },
    ),

    h2("today", "Use it today"),
    p("Take three tasks that follow each other, ask for two numbers each, and build one shared buffer."),
    ul(
      "You asked “usually?” and “if it goes badly?”",
      "The buffer has a name on the plan, and everyone can see it.",
      "You’ve said that nobody gets blamed for using it.",
    ),
    takeaways(
      "Safety hidden in every task gets used up. Shared safety protects the date.",
      "Plan with the usual number, and keep about half the difference in one buffer.",
      "Watch how fast the buffer shrinks compared with the work.",
      "Don’t call it spare. Say what it buys.",
    ),
  ],
};
