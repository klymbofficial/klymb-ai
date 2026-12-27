import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 7 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day07: CourseModule = {
  slug: "four-days-or-sixteen",
  number: 7,
  title: "Four days or sixteen",
  summary: "Separate working time from waiting time before you shorten a schedule.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 7 video: Four days or sixteen",
      file: "day-07.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-07.vtt",
      poster: "/videos/ai-for-project-managers/day-07-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("contract", "Four days or sixteen"),
    p(
      "Contract drafting takes 20 working days: 5 of writing, 10 in legal's queue and 5 waiting for the finance director's weekly sign-off. With AI, the writing takes 1 day. Your sponsor wants the task cut to 4 days, \"because AI is five times faster.\"",
    ),
    example(
      "Put **16 days** on the schedule: 1 of writing and 15 of waiting. The writing really is five times faster, but it was only 5 of the 20 days. The next saving is in the queue.",
      "The answer",
    ),

    h2("why", "Work, and the space between work"),
    p(
      "Every task is two things: the time when someone has their hands on it, and the time when it lies in a pile. AI speeds up the hands. It does nothing to the pile. A faster draft just joins the same line sooner.",
    ),
    warn(
      "You measured the AI and it really is faster, so cutting every AI-assisted task feels earned. But only the working days get shorter.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Split every long task** into days of work and days of waiting. Don't guess: use the dates in old emails.",
      "**Find the longest wait** and ask what the person is waiting for. Often AI helps more there, for example by turning forty chairs into three in a photo.",
      "**Start the wait earlier.** Does the next person really need the final version? Then put work and wait on two separate lines.",
    ),

    h2("inside", "Look inside the work, too"),
    p(
      "\"Painting: 30 days, no waiting\" includes taping, drying and cleaning up. A sprayer that's three times faster only touches the painting itself, about a third of the day. Ask: **which part does the new tool really touch?**",
    ),

    h2("limits", "Where it stops"),
    ul(
      "With one person and no handovers, a faster tool is simply faster.",
      "Quick drafts give you options and earlier corrections, even if the date doesn't move.",
      "Some waits have a purpose. Paint has to dry, and people need a night before they sign something big.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The translated manual",
      brief: "Translating a product manual takes 18 working days: 6 of translating, 8 waiting for a technical expert to check it and 4 waiting for the print shop’s slot. AI cuts the translating to 1 day. Your manager wants the task down to 3 days, “because it’s six times faster.”",
      tasks: [
        "What do you put on the schedule?",
        "What’s the longest wait, and what would you ask about it?",
        "Name one wait that could start earlier.",
      ],
      model: [
        "**13 days:** 1 of translating plus 12 of waiting. The task is 5 days shorter.",
        "The expert’s 8 days. Ask what makes the check slow. If it’s the length, send only the pages with technical terms, or have AI mark them.",
        "The print slot. Book it on day one, before the text is checked, so those 4 days run at the same time as the expert’s check. That would bring it to about 9 days.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Work or waiting?",
      "These are parts of a 30-day task, “approve the new logo.” Sort each one. Only work gets shorter when you use a faster tool.",
      {
        kind: "classify",
        buckets: [
          { id: "work", label: "Work" },
          { id: "wait", label: "Waiting" },
        ],
        items: [
          { text: "The designer draws three versions.", bucket: "work", why: "Somebody has their hands on it. AI could shorten this." },
          { text: "The file is in the marketing director’s inbox.", bucket: "wait", why: "Nobody is working on it. A faster designer doesn’t change this." },
          { text: "The board meets on the first Thursday of the month.", bucket: "wait", why: "It’s a fixed slot. Try to be ready one meeting earlier." },
          { text: "A lawyer compares the logo with registered ones.", bucket: "work", why: "It’s real checking, and a tool might help with the search." },
          { text: "The lawyer will start when two other cases are done.", bucket: "wait", why: "That’s a queue. Ask whether an early version can go in now." },
          { text: "“Preparing files”: exporting for ten minutes, then waiting for the printer’s test page until Monday.", bucket: "wait", why: "The word sounds like work, but almost all of it is waiting." },
        ],
      },
      "Four of the six are waiting. That’s where the calendar goes.",
    ),

    h2("quiz", "Day 7 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 7; Day 8 then opens the next day."),
    passQuiz(
      4,
      {
        q: "A task takes 15 days: 3 of work and 12 of waiting. AI makes the work three times faster. How long is it now?",
        options: [
          "13 days",
          "5 days",
          "12 days",
          "3 days",
        ],
        answer: 0,
        why: "3 days of work become 1. The 12 days of waiting stay, so it’s 13.",
      },
      {
        q: "A draft reaches the legal team four days early. What usually happens?",
        options: [
          "It waits in the same line as before",
          "It’s checked four days earlier",
          "It’s checked faster, because AI wrote it",
          "The legal team’s other work gets shorter",
        ],
        answer: 0,
        why: "The people in the next step still have the same pile on the desk.",
      },
      {
        q: "How do you find out how much of a task is waiting?",
        options: [
          "Look at the dates in the emails from the last time you did it",
          "Ask the sponsor",
          "Ask AI for the usual share",
          "Assume half",
        ],
        answer: 0,
        why: "Your own dates show when it was sent and when the answer came.",
      },
      {
        q: "The longest wait is an owner who takes eleven days to choose a chair. What do you try first?",
        options: [
          "Find out what makes the choice hard, and help with that",
          "Send a reminder every day",
          "Choose the chair yourself",
          "Make the catalog longer",
        ],
        answer: 0,
        why: "People often wait because something’s missing. Three chairs in a photo of the real room got an answer the same day.",
      },
      {
        q: "A supplier always needs nine days to confirm. What can you still do?",
        options: [
          "Start that wait earlier, with whatever they really need",
          "Nothing, because the nine days are fixed",
          "Shorten the nine days on the schedule",
          "Ask AI to confirm instead",
        ],
        answer: 0,
        why: "If you can’t shorten a wait, run it at the same time as something else.",
      },
      {
        q: "A painter says a 30-day job has no waiting. A sprayer paints three times faster. What do you check?",
        options: [
          "Which part of the 30 days is actually painting",
          "Whether the painter is being honest",
          "Whether 10 days fits the budget",
          "Nothing. Put 10 on the schedule",
        ],
        answer: 0,
        why: "Taping, drying and cleaning up sit inside the word “painting.” The sprayer doesn’t touch them.",
      },
    ),

    h2("today", "Use it today"),
    p("Take the longest task that AI is supposed to speed up, and split it into days of work and days of waiting."),
    ul(
      "The numbers come from real dates, not a guess.",
      "You shortened only the work.",
      "You’ve chosen one wait to shorten or start earlier.",
    ),
    takeaways(
      "Most of a task’s calendar time is waiting, not work.",
      "AI shrinks the work and leaves the wait alone.",
      "Point AI at the longest wait, or start that wait earlier.",
      "When someone says “AI will halve it,” ask which half.",
    ),
  ],
};
