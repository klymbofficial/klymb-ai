import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, table, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 10 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day10: CourseModule = {
  slug: "someone-could-look-at-that",
  number: 10,
  title: "“Someone could look at that”",
  summary: "Turn AI meeting notes into tasks that people have really accepted.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 10 video: “Someone could look at that”",
      file: "day-10.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-10.vtt",
      poster: "/videos/ai-for-project-managers/day-10-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("three", "Three items, one promise"),
    p(
      "You're moving a 90-person office. After a call, AI lists three actions, and the transcript shows what was really said.",
    ),
    table(
      ["AI's action item","What was said","What you do"],
      [
        ["Sam: check server costs","\"Someone could look at server costs, I guess.\"","Ask Sam directly, or drop it"],
        ["Dana: send the floor plan by Thursday","\"You'll have the floor plan by Thursday.\"","Enter it"],
        ["Omar: talk to the union","He wasn't on the call","Call him now"],
      ],
    ),
    example(
      "Enter only Dana's. **Omar's is the dangerous one**: Friday's notice depends on it, and he doesn't know he has it.",
      "The answer",
    ),

    h2("why", "Why friendly words become tasks"),
    p(
      "\"Someone could check\" is an idea. In the room you hear the shrug. On the page it's a verb and a noun, so the tool gives it to whoever spoke last. A good idea needs a yes from the group. **A task needs a yes from one person.**",
    ),
    warn(
      "A name makes the worry go away. You think Omar has it, Omar thinks you have it, and hardly anyone corrects meeting notes.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Ask for the words.** \"List every possible task. For each one, give me the exact words, who said them, and whether they named a day.\"",
      "**Turn a maybe into a yes or a no.** \"Do you want this? I'd need it by the 9th. No is a fine answer.\"",
      "**Say it out loud.** In the last three minutes, each person says their own task and day. Listen for the silence.",
    ),

    h2("able", "Yes isn't enough"),
    p(
      "An owner has said yes **and** has the time. AI can hear the first, not the second. When someone takes on too much, ask in private: \"Which comes first? Which would you like to give away?\"",
    ),

    h2("limits", "Where it stops"),
    ul(
      "In a small team that knows each other well, a nod is enough.",
      "Don't read people's words back to them in public, or they'll stop thinking out loud.",
      "Tell people when a tool is recording, and ask first.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The product launch call",
      brief: "AI lists four actions. “Nina: update the price list.” “Tom: book the venue by the 14th.” “Priya: ask the printer about paper.” “David: approve the budget.” The transcript: Nina: “Prices will need updating at some point.” Tom: “I’ll book the venue by the 14th.” Priya: “I can ask the printer, sure.” David wasn’t on the call. The venue needs a deposit from the budget by the 14th.",
      tasks: [
        "Sort the four: promise, maybe, or nobody’s.",
        "Which one do you act on first, and why?",
        "Write the message you send to Priya.",
      ],
      model: [
        "Tom’s is a promise. Priya’s is a maybe: she said yes, but gave no day. Nina’s is an idea, so it’s nobody’s. David’s is nobody’s too, because he hasn’t heard of it.",
        "**David’s.** Tom’s booking needs a deposit, so even the one real promise fails if the budget isn’t approved by the 14th. Call David today.",
        "“Priya, could you ask the printer about paper by Tuesday? If that’s a bad week, tell me, and I’ll ask someone else.”",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Promise, maybe or nobody’s?",
      "Sort these sentences from a meeting about a school renovation (fictional).",
      {
        kind: "classify",
        buckets: [
          { id: "yes", label: "A promise" },
          { id: "maybe", label: "A maybe: ask" },
          { id: "none", label: "Nobody’s: find an owner" },
        ],
        items: [
          { text: "“I’ll have the paint colors on Wednesday.”", bucket: "yes", why: "Their own words, with a day." },
          { text: "“We should really tell the parents.”", bucket: "none", why: "“We” is nobody. Find one person." },
          { text: "“I can probably talk to the bus company.”", bucket: "maybe", why: "There’s a person, but “probably” and no day. Ask for a yes or a no." },
          { text: "“Marcus normally handles the keys.” (Marcus isn’t there.)", bucket: "none", why: "Somebody else said it for him. He doesn’t know." },
          { text: "“Leave the fire doors to me. Done by the 3rd.”", bucket: "yes", why: "It’s clear, and it has a day, even without “I will.”" },
          { text: "“Let me see if I have time for the photos.”", bucket: "maybe", why: "That’s an honest “I don’t know yet.” Agree on when they’ll tell you." },
        ],
      },
      "One person, in their own words, with a day.",
    ),

    h2("quiz", "Day 10 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 10; Day 11 then opens the next day."),
    passQuiz(
      4,
      {
        q: "In the transcript, Lena says, “Someone ought to check the insurance.” AI writes, “Lena: check the insurance.” What is this?",
        options: [
          "An idea that doesn’t have an owner yet",
          "Lena’s task, because she said it",
          "A task for the whole team",
          "A mistake you can ignore",
        ],
        answer: 0,
        why: "She named the work, not herself, and no day. Ask her, or find someone.",
      },
      {
        q: "Which action item do you deal with first?",
        options: [
          "One given to someone who wasn’t at the meeting, due on Friday",
          "One that someone promised for Thursday",
          "An idea with no deadline",
          "The first one on the list",
        ],
        answer: 0,
        why: "They don’t know they have it, and time is short.",
      },
      {
        q: "Why can AI notes be riskier than no notes?",
        options: [
          "A name beside a task takes away the worry that would have made you check",
          "They’re always wrong",
          "They take longer to read",
          "People argue about them",
        ],
        answer: 0,
        why: "Without notes, you’d wonder who’s doing it. With a name there, nobody does.",
      },
      {
        q: "What’s the best way to ask someone about a “maybe”?",
        options: [
          "“Do you want this? I’d need it by the 9th. No is a fine answer.”",
          "“You said you’d do this, right?”",
          "“Please confirm your action items.”",
          "“Can you try to fit this in?”",
        ],
        answer: 0,
        why: "It names the work and the day, and it makes a quick no possible. A quick no leaves time to find somebody else.",
      },
      {
        q: "How should a meeting end?",
        options: [
          "Each person says their own task and day",
          "You read out everyone’s tasks",
          "AI reads out the summary",
          "Everyone gets the notes by email",
        ],
        answer: 0,
        why: "People nod when you read tasks to them. Saying it themselves makes it a promise.",
      },
      {
        q: "Someone clearly says, “I’ll do it by Friday,” but already has 50 hours of work this week. What do you do?",
        options: [
          "Ask them in private what comes first and what they’d give away",
          "Enter it, because they said yes",
          "Give it to someone else without asking",
          "Ask in front of the team if they’re sure",
        ],
        answer: 0,
        why: "An owner needs a yes and the time. In public, most people will say it’s fine.",
      },
    ),

    h2("today", "Use it today"),
    p("Check the action items from your last meeting against the words people really said, and fix the ones nobody accepted."),
    ul(
      "Each item has one person, in their own words, with a day.",
      "You called anyone who has a task and wasn’t there.",
      "Your next meeting has three minutes at the end for this.",
    ),
    takeaways(
      "AI writes down what was said. A task exists when one person agrees to do it by a day.",
      "Ask the tool for exact words, not for action items.",
      "Make “no” easy. A quick no is better than a slow yes.",
      "End every meeting with people saying their own task and day.",
    ),
  ],
};
