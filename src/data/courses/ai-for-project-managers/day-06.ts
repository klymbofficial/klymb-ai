import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, table, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 6 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day06: CourseModule = {
  slug: "four-teams-one-date",
  number: 6,
  title: "Four teams, one date",
  summary: "Work out how likely a shared date is when several teams must all be ready.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 6 video: Four teams, one date",
      file: "day-06.mp4",
      minutes: 9,
      captions: "/videos/ai-for-project-managers/day-06.vtt",
      poster: "/videos/ai-for-project-managers/day-06-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("bank", "Four honest answers"),
    p(
      "A fictional bank launches a new card on May 1. The app, the call center, legal and printing must all be ready. Each is 90% sure, and their work isn't connected. AI says: \"All teams report high confidence. Launch risk is low.\"",
    ),
    example(
      "**About two in three.** Out of 100 launches, 90 have the app ready, 81 of those the call center too, 73 legal as well, and about 66 all four. Roughly one launch in three slips, even though every team told the truth.",
      "The answer",
    ),

    h2("why", "Why it drops so fast"),
    p(
      "One late team is enough to move the date, and an early team can't make up for it: the early week disappears, the late week stays. So a team can only leave a shared date alone or push it back.",
    ),
    table(
      ["Teams, each 90% sure","All on time"],
      [
        ["1","90%"],
        ["2","81%"],
        ["4","about 66%"],
        ["7","about 48%"],
      ],
    ),
    warn(
      "\"Every team is 90% sure\" answers the question \"How sure is a typical team?\" Your sponsor asked how sure you are that **nobody** is late.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**List only who can stop the date.** The garden and the gift shop can finish later.",
      "**Ask each one \"How many times out of ten?\" and multiply.** Look for the weakest number. That's where your week goes.",
      "**Change the shape.** Give one team an earlier date, or find a way to open without it at first. Five teams became three, and about 40% became about 73%, with nobody working faster.",
    ),

    h2("shared", "When teams share something"),
    p(
      "Multiplying assumes the teams aren't connected. If they all need the same inspector, supplier or room, they'll be late together. Stop multiplying, and look after that one thing.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "\"90%\" is a feeling, so treat the result as a warning light. Say \"about two in three\", not \"65.6%\".",
      "It's for things that must **all** happen. If any one of several suppliers would do, more is safer.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The city marathon",
      brief: "A city marathon (fictional) needs five things on race day: road permits, medical tents, timing chips, water stations and a phone app for spectators. The leads say 9, 9, 8, 9 and 7 times out of ten. Their work isn’t connected. The mayor asks how sure you are.",
      tasks: [
        "Work out the rough odds that all five are ready.",
        "Which one would you take off the day, and how?",
        "What are the odds after that?",
        "What do you tell the mayor, in one sentence?",
      ],
      model: [
        "0.9 × 0.9 × 0.8 × 0.9 × 0.7 is about **0.41**, roughly two in five.",
        "The spectator app. The race can start without it, so launch it when it’s ready. Medical tents and permits can’t come off.",
        "0.9 × 0.9 × 0.8 × 0.9 is about **0.58**. An earlier deadline for the timing chips, or a hand-timing backup, would raise it again.",
        "For example: “With all five it’s about two in five, so we’re making the app optional and bringing the timing chips forward by three weeks.”",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Multiply, or something else?",
      "For each case, decide how to think about the odds.",
      {
        kind: "classify",
        buckets: [
          { id: "mult", label: "All needed, not connected: multiply" },
          { id: "shared", label: "One shared cause: fix that" },
          { id: "any", label: "Any one will do: more is safer" },
        ],
        items: [
          { text: "Three separate contractors must each finish a different floor before you can open.", bucket: "mult", why: "All three are needed, and one doesn’t affect another." },
          { text: "Four teams need the same test room in the same week.", bucket: "shared", why: "If the room isn’t free, all four are late together. Look after the room." },
          { text: "You’ve asked three printers, and whichever is free first gets the job.", bucket: "any", why: "You need one yes out of three, so every extra printer helps." },
          { text: "The launch needs the website, the warehouse and the payment license.", bucket: "mult", why: "Three different things, and all must be ready." },
          { text: "Every team’s data comes from one export that Raj runs on Friday.", bucket: "shared", why: "One person and one export. That’s a single risk with a name." },
          { text: "Two backup speakers are ready in case the first one cancels.", bucket: "any", why: "Any one of the three can speak, so more names make it safer." },
        ],
      },
      "Listen for “all”, “the same” and “any”. They call for different answers.",
    ),

    h2("quiz", "Day 6 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 6; Day 7 then opens the next day."),
    passQuiz(
      4,
      {
        q: "Three teams must all be ready on one date. Each is 80% sure, and their work isn’t connected. About how likely is the date?",
        options: [
          "About 51%",
          "About 80%",
          "About 27%",
          "About 93%",
        ],
        answer: 0,
        why: "0.8 × 0.8 × 0.8 is about 0.51. Every honest 80% makes the shared date less likely.",
      },
      {
        q: "One of four teams finishes a week early. What happens to a launch that needs all four?",
        options: [
          "Usually nothing, because it waits for the others",
          "It moves a week earlier",
          "It becomes certain",
          "It moves two days earlier on average",
        ],
        answer: 0,
        why: "The early week disappears while the others finish. A late week stays.",
      },
      {
        q: "Which step helps most when five teams must meet on one day?",
        options: [
          "Find one the launch can start without, or give it an earlier date",
          "Ask every team to be more confident",
          "Ask for a fuller status report",
          "Add a sixth team to help",
        ],
        answer: 0,
        why: "Fewer teams on the day raises the odds more than asking everyone to try harder.",
      },
      {
        q: "All your teams need the same inspector, who comes on one day. What do you do with your multiplied odds?",
        options: [
          "Set them aside, and protect that one visit",
          "Keep them, because the teams are still separate",
          "Multiply by one more team",
          "Average them",
        ],
        answer: 0,
        why: "Multiplying assumes the teams aren’t connected. Here there’s one big risk with a name.",
      },
      {
        q: "Your rough math gives 0.656. How do you say it to a sponsor?",
        options: [
          "“About two in three”",
          "“Exactly 65.6 percent”",
          "“High confidence”",
          "“We can’t know”",
        ],
        answer: 0,
        why: "The inputs are feelings, so the result is a warning light. A precise figure claims too much.",
      },
      {
        q: "You need one working generator, and you can rent any of three. What happens when you add a fourth option?",
        options: [
          "The plan gets safer",
          "The plan gets riskier",
          "Nothing changes",
          "All four must now be ready",
        ],
        answer: 0,
        why: "When any one will do, more options help. It’s the word “all” that pulls the odds down.",
      },
    ),

    h2("today", "Use it today"),
    p("Pick one date in your project that several people must meet together, work out the rough odds, and take one of them off the day."),
    ul(
      "You listed only the ones who can stop the date.",
      "You looked for a person, supplier or room they share.",
      "One of them now has an earlier date, or isn’t needed on the day.",
    ),
    takeaways(
      "When several teams must all be ready, the shared date is less likely than any single team’s.",
      "Four teams at 90% give you about two in three.",
      "An early team can’t make up for a late one.",
      "Don’t ask for more certainty. Ask fewer teams to be on time together.",
    ),
  ],
};
