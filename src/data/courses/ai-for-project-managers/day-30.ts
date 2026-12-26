import type { CourseModule } from "../types";
import { h2, p, ul, ol, tip, warn, example, table, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 30 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day30: CourseModule = {
  slug: "five-minutes-at-nine-oclock",
  number: 30,
  title: "Five minutes at nine o’clock",
  summary: "Go from a pile of AI reports to one clear request, on your own.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 30 video: Five minutes at nine o’clock",
      file: "day-30.mp4",
      minutes: 11,
      captions: "/videos/ai-for-project-managers/day-30.vtt",
      poster: "/videos/ai-for-project-managers/day-30-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("museum", "The last one's yours"),
    p(
      "A (fictional) museum opens a new wing on September 1. Today is July 6. The AI summary says: \"On track. 85% complete. $12,000 under budget.\" The raw notes say:",
    ),
    ul(
      "The lights arrive **6 weeks after** you send the final wall plan.",
      "The wall plan has been \"nearly done\" for three weeks.",
      "Putting up the lights takes **2 weeks**.",
      "In June, you accepted three small changes to those walls.",
    ),
    example(
      "Plan out today → lights on **August 17** → up by **August 31** → one day to spare. Say: \"**We open on September 1 only if the wall plan is final today. Please stop all design changes now.**\" Then ask the vendor to start with the finished walls.",
      "The answer",
    ),

    h2("why", "Where the parts meet"),
    p(
      "Everyone told the truth about their own piece, and the AI added up the pieces. The trouble sits **between** \"nearly done\" and \"six weeks after\". No tool was looking there. That space is your job.",
    ),
    warn(
      "Good managers answer every problem in the order it came. It's a useful morning, and the one thing that moves the date waits. Ask first: which one decides the others?",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Find what everything waits for.** Start at the end and walk backward. What takes the longest, and has it started?",
      "**Let the AI argue.** \"I think everything depends on this. Where am I wrong? Show me the lines.\"",
      "**One sentence, one request.** The date, what it hangs on, what you need, and by when.",
    ),

    h2("no", "When the sponsor says no"),
    p(
      "Don't argue, and don't say \"I'll try\". Offer the choice: open later, open with less, or decide by noon. It's their decision, and now they're making it on purpose.",
    ),

    h2("keep", "What to keep from this course"),
    table(
      ["When you see…","Ask…"],
      [
        ["a summary","What's missing from it?"],
        ["a number","Who counted it, and what does it do to the date?"],
        ["a sure answer","How could this be wrong?"],
        ["a step that can't be undone","Who's the person who says yes?"],
      ],
    ),
    tip(
      "Tools will change. Your judgment about what matters, what's missing and what to ask for will still be yours.",
      "From here on",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "Your own five minutes",
      brief: "Try one more, without help. A (fictional) swimming pool reopens on October 1. Today is August 10. The AI summary says: “90% complete. All suppliers confirmed.” The notes say: the water test needs a full pool and takes 1 week. Filling takes 3 days. Before that, the tiles must dry for 2 weeks. The tiles need 1 week to lay, and they arrive 3 weeks after you choose the color. The color has been “almost decided” since July. The town council meets tonight.",
      tasks: [
        "Walk backward from October 1. When must the color be chosen?",
        "Write your one sentence for the council.",
        "The council wants to “think about it for a week.” What do you answer?",
      ],
      model: [
        "Test 7 days, filling 3, drying 14, laying 7, delivery 21: that’s 52 days. October 1 minus 52 days is **August 10. Today.**",
        "“We’ll reopen on October 1 only if you choose the tile color tonight. I’ve brought two that are ready to order.”",
        "“That’s fine. Then we reopen on October 8 at the earliest. Or you choose between these two tonight. Which would you prefer?”",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "The one thing, or one of the things?",
      "A theater opens in 8 weeks. The stage floor takes 6 weeks to make after someone signs the drawing, then 1 week to install. Sort what’s on your desk this morning.",
      {
        kind: "classify",
        buckets: [
          { id: "first", label: "It decides the date" },
          { id: "later", label: "It can wait or be passed on" },
        ],
        items: [
          { text: "The stage drawing hasn’t been signed", bucket: "first", why: "6 weeks plus 1 week leaves you one week. Every day counts." },
          { text: "There’s a typo in the program", bucket: "later", why: "Someone can fix it in a minute. It moves nothing." },
          { text: "The person who signs the drawing goes on vacation tomorrow", bucket: "first", why: "This is the same problem, and it’s now urgent." },
          { text: "You’re $3,000 under budget", bucket: "later", why: "Good to know. It may only mean that bills are late." },
          { text: "The architect wants to change the shape of the stage", bucket: "first", why: "A change means a new drawing, and the six weeks start again." },
          { text: "The café wants to know the color of the napkins", bucket: "later", why: "Let the café decide." },
        ],
      },
      "Ask of each one: if this slips by a week, does the opening slip, too?",
    ),

    h2("quiz", "Day 30 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 30, and the course."),
    passQuiz(
      4,
      {
        q: "The lights arrive 6 weeks after the final plan, and installing them takes 2 weeks. You open in 8 weeks, and the plan is “nearly done.” What’s the headline?",
        options: [
          "We only make the date if the plan is final today",
          "We’re on track",
          "The plan is nearly done",
          "The lights are late",
        ],
        answer: 0,
        why: "6 plus 2 is 8. There’s no time left for “nearly”.",
      },
      {
        q: "Every team says that it’s on track. Where do you look?",
        options: [
          "At the points where one team waits for another",
          "At the team that’s furthest behind",
          "At the budget",
          "At last month’s report",
        ],
        answer: 0,
        why: "Each piece can be fine while the gap between them isn’t.",
      },
      {
        q: "You have 12 open problems. Which one comes first?",
        options: [
          "The one that decides the others",
          "The one at the top of the list",
          "The quickest one",
          "The one from the most important person",
        ],
        answer: 0,
        why: "Problems arrive in the order people wrote to you, not in the order of size.",
      },
      {
        q: "What’s the best way to use AI once you have your own view?",
        options: [
          "“Here’s what I think. Where am I wrong? Show me the lines.”",
          "“Summarize everything again.”",
          "“Tell me that this is right.”",
          "“Make my view sound better.”",
        ],
        answer: 0,
        why: "You’ve got a view. Now you need someone to argue with it, with proof.",
      },
      {
        q: "Which one belongs in your five minutes with the sponsor?",
        options: [
          "The date, what it hangs on, what you need, and by when",
          "Everything that went well",
          "The percentage complete",
          "All open problems, to be honest",
        ],
        answer: 0,
        why: "It gives them something that they can decide.",
      },
      {
        q: "Your sponsor refuses your request. What do you say?",
        options: [
          "“Then one of these has to give. Which one would you like?”",
          "“I’ll try my best.”",
          "“That’s your fault, then.”",
          "Nothing, and you hope that it works out",
        ],
        answer: 0,
        why: "It turns a no into a choice, and the choice is theirs.",
      },
    ),

    h2("today", "Use it from here on"),
    p("Take your own project, find the one thing everything is waiting for, and say your one sentence to someone who can say yes."),
    ul(
      "You walked backward from the end date.",
      "You asked AI, “Where am I wrong?”",
      "Your sentence has a date, what it hangs on, what you need, and by when.",
    ),
    takeaways(
      "Trouble sits where the parts meet, and nobody else is looking there.",
      "Find the one thing that decides the others, and do that first.",
      "One sentence: the date, what it hangs on, what you need, and by when.",
      "AI is good at the pieces. The space in between is yours.",
    ),
  ],
};
