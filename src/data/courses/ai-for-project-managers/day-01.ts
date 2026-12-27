import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 1 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day01: CourseModule = {
  slug: "the-plan-with-no-questions",
  number: 1,
  title: "The plan with no questions",
  summary: "Find what an AI plan guessed or left out, before the team commits to it.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 1 video: The plan with no questions",
      file: "day-01.mp4",
      minutes: 11,
      captions: "/videos/ai-for-project-managers/day-01.vtt",
      poster: "/videos/ai-for-project-managers/day-01-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("clinic", "Forty good tasks"),
    p(
      "A (fictional) clinic group is replacing its booking system. AI writes a 40-task plan with go-live on December 18. Your notes say: the trainer is free all month, the old contract ends on January 31, IT allows no system changes from December 15 to January 5, and the front desk wants shorter training. The sponsor wants to approve the plan today.",
    ),
    example(
      "**Change the go-live date first.** December 18 falls inside the IT block. Go live before it starts, or after it ends and before January 31. The training request changes one task. The block breaks the plan.",
      "The answer",
    ),

    h2("why", "It guessed, and didn't say so"),
    p(
      "AI has seen many plans, and it has never seen your company. Where it doesn't know something, it writes what's normal. Lines from you and lines it filled in look the same. And you may not notice what you left out, because the facts everyone knows feel too obvious to mention.",
    ),
    warn(
      "We edit the lines on the page, so the plan feels checked. But projects often break on a line that isn't there.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Ask for the guesses.** \"List everything you assumed about our company. For each one, tell me what changes in the plan if it's wrong.\"",
      "**Sort by damage.** If this guess is wrong, do you fix one task, or lose your launch date? Check the second kind first.",
      "**Don't ask if it's okay.** Ask people to describe their work: \"What does your last week of the month look like?\"",
    ),
    p(
      "Then give the tool what you've learned, and ask for the plan again. One wrong guess can sit under several tasks.",
    ),

    h2("blanks", "What the tool can't list"),
    p(
      "The list only shows guesses about things the tool thought of. For the blanks, ask someone who's been there for years: **\"What do we have to do here that a newcomer wouldn't know about?\"**",
    ),

    h2("limits", "Where it stops"),
    ul(
      "Small, familiar and easy to undo? Read the plan, and go.",
      "Treat the list as questions to ask, not as a full confession.",
      "Telling the tool more at the start helps, but you'll still leave out what feels obvious.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The office move",
      brief: "AI writes a plan for moving a (fictional) company of 80 people to a new office. It has 30 tasks: pack on Thursday, move on Friday, start work on Monday. You ask what it assumed, and it lists: the elevator is free on Friday, the internet works on Monday, everyone packs their own desk, the movers have insurance, and the plants fit into the truck.",
      tasks: [
        "Which guesses could cost you the Monday start, and which only change a task?",
        "Write a question for the building manager about the elevator, without asking if it’s okay.",
        "Whom do you ask about the blanks, and what do you say?",
      ],
      model: [
        "The elevator and the internet could cost you Monday. The desks, the insurance and the plants change one task each, though you should still settle the insurance before Friday.",
        "“What usually happens with the elevator on a Friday?” You may hear about another company’s delivery, or a booking rule.",
        "Someone who has worked there for years, or who moved with the company last time: “What do we have to do for a move here that a newcomer wouldn’t know about?”",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Fix a task, or lose the date?",
      "AI planned a (fictional) product launch for May 10. These are its guesses. If each one is wrong, what happens?",
      {
        kind: "classify",
        buckets: [
          { id: "task", label: "You fix one task" },
          { id: "date", label: "You could lose the date" },
        ],
        items: [
          { text: "The brochure has 8 pages.", bucket: "task", why: "If it’s 12 pages, you change the print order." },
          { text: "Legal needs two days to approve the claims.", bucket: "date", why: "If it’s three weeks, nothing can be printed in time." },
          { text: "The team prefers morning meetings.", bucket: "task", why: "You move the meeting." },
          { text: "The factory works on public holidays.", bucket: "date", why: "If it’s closed in early May, there’s no product to launch." },
          { text: "The photos are in the shared folder.", bucket: "task", why: "Someone sends them to you." },
          { text: "The new product name is free to use.", bucket: "date", why: "If it isn’t, the box, the website and the ads all change." },
        ],
      },
      "Check the ones that could move your date first.",
    ),

    h2("quiz", "Day 1 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 1; Day 2 then opens the next day."),
    passQuiz(
      4,
      {
        q: "An AI plan reads well, and every task makes sense. What’s the biggest risk?",
        options: [
          "Something about your company that it guessed or left out",
          "Spelling mistakes",
          "Too many tasks",
          "The wrong order of tasks",
        ],
        answer: 0,
        why: "It writes what’s normal, and your project breaks where it isn’t normal.",
      },
      {
        q: "Why did you leave the yearly IT block out of your request?",
        options: [
          "It’s so familiar that it didn’t feel like information",
          "You forgot to open the calendar",
          "IT didn’t tell you",
          "AI tools don’t accept dates",
        ],
        answer: 0,
        why: "The more obvious something is to you, the less likely you are to say it.",
      },
      {
        q: "AI lists 14 guesses. Which do you check first?",
        options: [
          "The ones that could move the launch date",
          "The ones that look wrong",
          "The first three",
          "All 14, in order",
        ],
        answer: 0,
        why: "A guess that looks wrong is one you’d catch anyway. Go for the damage.",
      },
      {
        q: "Which question gets you the best answer from the finance lead?",
        options: [
          "“What does your last week of the month look like?”",
          "“Is the last week of the month okay for testing?”",
          "“Can you approve this plan?”",
          "“You’re free at the end of the month, right?”",
        ],
        answer: 0,
        why: "It’s easy to say yes to a small question. Asking about their work brings out the facts.",
      },
      {
        q: "One guess was wrong. Why ask the tool to write the plan again, instead of fixing the task yourself?",
        options: [
          "The same guess may sit under several other tasks",
          "It’s more polite",
          "The tool learns it for all its users",
          "Editing by hand isn’t allowed",
        ],
        answer: 0,
        why: "You’d fix the one that you noticed, and miss the others.",
      },
      {
        q: "All the tool’s guesses are settled. What could still be missing?",
        options: [
          "Something the tool never thought of",
          "Nothing",
          "A better title",
          "More tasks from the tool",
        ],
        answer: 0,
        why: "A tool can show its guesses. It takes a person to show you the blanks.",
      },
    ),

    h2("today", "Use it today"),
    p("Take one AI plan that you’re working on, and ask it for its guesses before you edit a single line."),
    ul(
      "You asked the tool what it assumed about your company.",
      "You checked the guesses that could move your date with someone who’d know.",
      "You asked an experienced colleague what a newcomer wouldn’t know.",
    ),
    takeaways(
      "AI fills every gap in a plan with what’s normal, and rarely says so.",
      "Projects often break on the line that isn’t there.",
      "Check the guesses that could move your date, not the ones that look wrong.",
      "The tool can show you its guesses. People show you the blanks.",
    ),
  ],
};
