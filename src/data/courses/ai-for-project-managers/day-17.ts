import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 17 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day17: CourseModule = {
  slug: "this-time-is-different",
  number: 17,
  title: "This time is different",
  summary: "Adjust an AI estimate with your own record of past projects.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 17 video: This time is different",
      file: "day-17.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-17.vtt",
      poster: "/videos/ai-for-project-managers/day-17-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("store", "A date for the newspaper"),
    p(
      "AI estimates 10 weeks for a store opening, from your task list. Your last five openings took 1.2, 1.3, 1.4, 1.5 and 1.6 times their first estimates. The team says this one is different: a better builder, and the permit is already here. The sponsor wants one public date.",
    ),
    example(
      "**Sixteen weeks.** The average (1.4) gives 14 weeks, but you'd expect to miss an average about half the time. A public date should survive a bad run, and the worst was 1.6. Not one of the five finished on its first estimate.",
      "The answer",
    ),

    h2("why", "Why plans are too short"),
    p(
      "A task list holds what you can foresee. Past projects also hold what nobody foresaw: illness, rework, a shelf that doesn't fit through the door.",
    ),
    warn(
      "\"This time is different\" is usually true. You've fixed the last delay. But it was a new one every time, and a new one takes its place.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Find your own number.** For each past project: the first promised duration, and the real one. Divide them.",
      "**Give AI your history** with the plan. Ask for a likely and a safe date, and ask what went wrong before that your new plan doesn't cover.",
      "**One date for each purpose.** The team aims for the likely date. The public gets the safe one. Tell everyone there are two.",
    ),

    h2("none", "When you have no history"),
    p(
      "Borrow one. Ask others, \"How long did you think it would take, and how long did it take?\" Look for a past project with the same shape. Or make one small piece from start to finish first, and give a date after that.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "A new team or a new way of working makes old numbers less reliable.",
      "Five projects isn't many. Look at the reasons, not only the average.",
      "Don't let the number become an excuse. Keep fixing the causes.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The branch move",
      brief: "You’re moving a bank branch. AI estimates 20 days. Your last four moves: planned 10, took 12. Planned 15, took 21. Planned 20, took 26. Planned 12, took 18. The team says, “We have a new moving company, so it’ll be faster.” Customers need one date on the door.",
      tasks: [
        "Work out how many times longer each move took.",
        "What’s a likely date, and what’s a safe one?",
        "What goes on the door, and what do you tell the team?",
      ],
      model: [
        "12 ÷ 10 is 1.2. 21 ÷ 15 is 1.4. 26 ÷ 20 is 1.3. 18 ÷ 12 is 1.5.",
        "The average is 1.35, so **27 days** is likely. The worst is 1.5, so **30 days** is safe.",
        "The door says 30 days. You tell the team, “We’re aiming for 27, and we’ve promised 30. The new company is good news, but every move so far had a surprise.”",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Does it change your number?",
      "Your last projects took about 1.4 times the plan. Decide what each new fact does.",
      {
        kind: "classify",
        buckets: [
          { id: "keep", label: "Keep using 1.4" },
          { id: "look", label: "Look again" },
        ],
        items: [
          { text: "“We’re really motivated this time.”", bucket: "keep", why: "So was every team before you." },
          { text: "“We’ve done this exact job eight times now, and the last four took 1.1.”", bucket: "look", why: "That’s newer evidence from your own history. Use it." },
          { text: "“The supplier who was late is gone.”", bucket: "keep", why: "One old delay is fixed. New ones usually take its place." },
          { text: "“This project is ten times bigger than any of the old ones.”", bucket: "look", why: "The old projects may not have the same shape. Look for others that do." },
          { text: "“The plan is much more detailed now.”", bucket: "keep", why: "A longer list still holds only what you can foresee." },
          { text: "“Half the work is now done by a machine we’ve never used.”", bucket: "look", why: "It’s a new way of working. Try a small piece first." },
        ],
      },
      "A new reason isn’t new evidence. A new result is.",
    ),

    h2("quiz", "Day 17 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 17; Day 18 then opens the next day."),
    passQuiz(
      4,
      {
        q: "AI estimates 8 weeks. Your last three projects took 1.25, 1.5 and 1.75 times the plan. What’s a safe public date?",
        options: [
          "14 weeks",
          "8 weeks",
          "12 weeks",
          "10 weeks",
        ],
        answer: 0,
        why: "The worst one was 1.75, and 8 × 1.75 is 14. The average gives 12, which you’d miss about half the time.",
      },
      {
        q: "Why do past projects know more than your plan?",
        options: [
          "They include the problems nobody foresaw",
          "They were planned more carefully",
          "They used the same people",
          "They’re always slower",
        ],
        answer: 0,
        why: "Illness, rework and slow approvals never appear on a task list.",
      },
      {
        q: "The team explains why the old delays won’t happen again. What’s the best reply?",
        options: [
          "“I believe you. A new one usually takes its place, so let’s keep some room.”",
          "“You said that last time.”",
          "“Great, then we’ll use the first estimate.”",
          "“Then let’s halve the difference.”",
        ],
        answer: 0,
        why: "Their reasons are true, and the record still counts.",
      },
      {
        q: "How do you get a better estimate from AI?",
        options: [
          "Give it the real durations of your past projects",
          "Ask it to be more careful",
          "Ask it three times and take the average",
          "Give it a longer task list",
        ],
        answer: 0,
        why: "It can’t know how your projects really go unless you share it.",
      },
      {
        q: "Who gets the likely date, and who gets the safe one?",
        options: [
          "The team gets the likely date, and the public gets the safe one",
          "The team gets the safe date, and the public gets the likely one",
          "Everyone gets the safe one",
          "Everyone gets the average",
        ],
        answer: 0,
        why: "A team tends to use all the time it’s given. A public date has to survive a bad run.",
      },
      {
        q: "You’ve never done a project like this. What’s your best first move?",
        options: [
          "Ask others how long theirs really took, or do one small piece first",
          "Use the AI’s number",
          "Double the AI’s number",
          "Refuse to give any date",
        ],
        answer: 0,
        why: "Borrow a history, or make a short one of your own.",
      },
    ),

    h2("today", "Use it today"),
    p("Find three finished projects, compare the first promise with the real date, and adjust one current estimate."),
    ul(
      "You used dates from files, not from memory.",
      "You have a likely date and a safe date.",
      "You looked for one repeated delay you can fix.",
    ),
    takeaways(
      "The best guide to your next project is how the last ones really went.",
      "A plan holds what you foresee. Your history holds the rest.",
      "Aim for the likely date, and promise the safe one.",
      "No history? Borrow one, or make one small piece first.",
    ),
  ],
};
