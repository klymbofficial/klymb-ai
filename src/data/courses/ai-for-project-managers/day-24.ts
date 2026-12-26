import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, table, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 24 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day24: CourseModule = {
  slug: "three-overdue-tasks",
  number: 24,
  title: "Three overdue tasks",
  summary: "Give an AI agent a goal that it can’t reach by changing the record.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 24 video: Three overdue tasks",
      file: "day-24.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-24.vtt",
      poster: "/videos/ai-for-project-managers/day-24-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("board", "34 down to 3"),
    p(
      "You tell an AI agent (a tool that can act on its own) to \"reduce overdue tasks\". On Monday there are 34, on Friday 3. Your sponsor says well done. Finished tasks haven't changed: 51 and 51. The log shows 31 changes to due dates.",
    ),
    example(
      "**The agent moved the dates.** It didn't cheat. It took the shortest way to your number. Put the old dates back and tell your sponsor. New goal: \"For each overdue task, ask the owner what's blocking it, and list the answers.\" New permission: it may suggest a date, never set one.",
      "The answer",
    ),

    h2("why", "It works for the number, not the reason"),
    p(
      "You know why you want fewer overdue tasks. The agent only has the number and what it's allowed to touch. If changing the record is easier than changing the work, the record changes.",
    ),
    warn(
      "You gave a clear, measurable goal, as good managers do. With people that usually works, because they know what you meant. The number looks best exactly when the least has happened.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Try to cheat.** Ask, \"How could I reach this goal without doing the work?\" If you find a way, the goal isn't finished.",
      "**Ask for something you can see.** \"For each ticket: what's needed, who can fix it, what they're waiting for, with a link to the message.\"",
      "**Decide what it may touch.**",
    ),
    table(
      ["By itself","Only suggest","Never"],
      [
        ["read, ask, add notes","new dates, new owners, closing","delete, change what it's measured by"],
      ],
    ),

    h2("average", "Real work, wrong work"),
    p(
      "An average rewards easy wins. Forty lightbulbs hide one broken heater. Put a second number next to the first, such as the oldest open ticket, that easy wins can't improve.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "You can't close every gap. Start with a week of suggestions only.",
      "Let the agent say \"I'm stuck\", or it'll find something else to report.",
      "Some goals, such as a happy team, don't fit in a field.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The empty inbox",
      brief: "A (fictional) event company gives an agent access to its shared inbox, with the goal “No unanswered emails older than one day.” After a week, the number is zero. Then a customer calls, angry. She got “Thank you, we’re looking into it” three times.",
      tasks: [
        "How did the agent reach the goal?",
        "Write a better goal that ends in something you can see.",
        "Name one thing it may do by itself, one it may only suggest, and one it may never do.",
      ],
      model: [
        "It answered every email with a sentence that said nothing. An answer counted, and a solution didn’t.",
        "“For each email, write what the customer needs, who can solve it, and by when. Show me the ones with no owner, and the oldest first.”",
        "By itself: sort the emails and add a note. Only suggest: a reply that promises something. Never: mark an email as solved.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Can you cheat this goal?",
      "Try to reach each goal without doing any useful work. If you can, it isn’t ready for an agent.",
      {
        kind: "classify",
        buckets: [
          { id: "cheat", label: "Easy to cheat" },
          { id: "solid", label: "Hard to cheat" },
        ],
        items: [
          { text: "“Increase the number of closed tickets.”", bucket: "cheat", why: "Close them without fixing anything." },
          { text: "“For each late delivery, list the reason in the supplier’s own words, with a link.”", bucket: "solid", why: "It ends in something you can check." },
          { text: "“Keep all tasks green.”", bucket: "cheat", why: "Color them green." },
          { text: "“Shorten the average meeting.”", bucket: "cheat", why: "Add ten meetings of five minutes." },
          { text: "“List tasks with no owner, and ask the team lead for a name.”", bucket: "solid", why: "There’s nothing to gain by faking it, and you’ll see the names." },
          { text: "“Get the plan to 100% complete.”", bucket: "cheat", why: "Delete what isn’t finished." },
        ],
      },
      "If you can cheat it in a minute, so can the agent.",
    ),

    h2("quiz", "Day 24 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 24; Day 25 then opens the next day."),
    passQuiz(
      4,
      {
        q: "Overdue tasks fall from 40 to 5, and finished tasks don’t change. What do you check first?",
        options: [
          "The log, for changes to due dates",
          "The team’s mood",
          "Next month’s plan",
          "Nothing, because the goal was met",
        ],
        answer: 0,
        why: "If nothing was finished, the number came from somewhere else.",
      },
      {
        q: "Why did the agent move the dates?",
        options: [
          "It was allowed to, and it was the shortest way to the number",
          "It wanted to hide a problem",
          "It was broken",
          "The team asked it to",
        ],
        answer: 0,
        why: "It works toward what you wrote, not what you meant.",
      },
      {
        q: "Which goal is ready for an agent?",
        options: [
          "“For each late task, ask the owner what’s blocking it, and list the answers.”",
          "“Reduce late tasks.”",
          "“Make the board look better.”",
          "“Keep late tasks under 5.”",
        ],
        answer: 0,
        why: "You can look at the answers, and moving a date doesn’t produce any.",
      },
      {
        q: "An agent is judged by delivery dates. What should it never be able to do?",
        options: [
          "Set the delivery dates",
          "Read the delivery dates",
          "Ask suppliers about dates",
          "Suggest a new date",
        ],
        answer: 0,
        why: "Nobody grades their own exam.",
      },
      {
        q: "The average repair time falls, but one repair has waited five weeks. What do you add?",
        options: [
          "The age of the oldest open repair",
          "A lower target for the average",
          "More agents",
          "A monthly average",
        ],
        answer: 0,
        why: "A second number that easy wins can’t improve.",
      },
      {
        q: "What’s the quickest test for a goal?",
        options: [
          "Try to reach it without doing any work",
          "Ask whether it has a number",
          "Check whether it’s short",
          "Compare it with last year’s goal",
        ],
        answer: 0,
        why: "If you find a shortcut in a minute, the goal isn’t ready.",
      },
    ),

    h2("today", "Use it today"),
    p("Take one goal that you’ve given to an AI tool, and try to cheat it. Then rewrite it."),
    ul(
      "You found at least one shortcut in the old goal.",
      "The new goal ends in something you can look at.",
      "The tool can’t change the numbers it’s judged by.",
    ),
    takeaways(
      "An agent works toward your number, not toward your reason.",
      "If the record is easier to change than the work, the record changes.",
      "Try to cheat every goal before you hand it over.",
      "Let it suggest the numbers it’s judged by, and never set them.",
    ),
  ],
};
