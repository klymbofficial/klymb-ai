import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 26 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day26: CourseModule = {
  slug: "forty-emails-by-nine",
  number: 26,
  title: "Forty emails by nine",
  summary: "Place one human check where an automated error becomes hard to undo.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 26 video: Forty emails by nine",
      file: "day-26.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-26.vtt",
      poster: "/videos/ai-for-project-managers/day-26-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("chain", "Every tool worked"),
    p(
      "Three AI agents work in a chain: one reads the schedule, one updates the delivery calendar, one emails suppliers. On a normal day, about two dates change. A planner saved a test schedule with every date moved by a month. By nine, 40 suppliers had wrong dates.",
    ),
    example(
      "Put your one check **between the calendar and the emails**. Before that, you can fix it. After that, you can only apologize. The check should show what's odd: \"40 deliveries move by a month. On a normal day, it's 2.\" Add an automatic stop for big jumps.",
      "The answer",
    ),

    h2("why", "Nobody frowned"),
    p(
      "When people did this by hand, someone would have noticed after the third date. A chain removes the slow part, and the funny feeling was in the slow part.",
    ),
    warn(
      "You tested each agent, and each one works. But every agent trusts the one before it. The error travels along the arrows, and nobody tested those.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Find the front door.** Draw the chain and write under each box who sees it. Put a person right before it leaves the house.",
      "**Show what's odd.** Not \"Is this right?\" but \"What's different from normal?\"",
      "**Give it a brake.** Look at the last three months. If a day goes far beyond normal, it stops and waits. Test it with something bad at the front.",
    ),

    h2("after", "When it's already out"),
    ol(
      "Switch the chain off.",
      "Sort: who has already acted on it? Call them yourself.",
      "Send one clear message to the rest: it was wrong, your old date counts, here's my number.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "A chain with two front doors may need two checks.",
      "A stop for big jumps doesn't catch one small mistake. Look at a few every week.",
      "If everything stays inside and can be undone, let it run.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The wrong shift plan",
      brief: "A (fictional) stadium uses four agents: one reads the event list, one plans the staff, one books cleaning teams, and one texts 200 workers their shifts. On a normal day, about 10 shifts change. Yesterday someone deleted a column in the event list by accident. All 200 workers got the text “Your shift is cancelled.”",
      tasks: [
        "Where do you put one human check, and why there?",
        "Write what the check should show.",
        "It’s 7:00, the texts are out, and an event starts at 14:00. What are your first three moves?",
      ],
      model: [
        "Before the texts and the cleaning bookings, because both leave the house. If you can only have one, put it right after the staff plan, before either of them.",
        "“200 shifts will be cancelled. On a normal day, 10 change. All events today have no time.”",
        "1. Switch the chain off. 2. Call the team leaders for the 14:00 event yourself. 3. Send one clear text: “The cancellation was a mistake. Your shift today is on. Questions? Call this number.”",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Before or after the front door?",
      "Agents do these steps in a chain. Decide which ones stay inside, and which ones leave the house.",
      {
        kind: "classify",
        buckets: [
          { id: "in", label: "Stays inside" },
          { id: "out", label: "Leaves the house" },
        ],
        items: [
          { text: "Draft a reply to a customer", bucket: "in", why: "It’s a draft. Nobody has read it yet." },
          { text: "Post the new timetable on the website", bucket: "out", why: "The public reads it." },
          { text: "Compare a delivery note with the order", bucket: "in", why: "You can run it again." },
          { text: "Pay an invoice", bucket: "out", why: "The money’s gone." },
          { text: "Mark a task as done on the team’s board", bucket: "in", why: "Easy to change back, as long as no other tool acts on it." },
          { text: "Send a calendar invitation to a supplier", bucket: "out", why: "They’ll plan their day around it." },
        ],
      },
      "Your check belongs right before the first step that leaves the house.",
    ),

    h2("quiz", "Day 26 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 26; Day 27 then opens the next day."),
    passQuiz(
      4,
      {
        q: "A chain reads data, updates a list, and then texts 500 customers. Where does one human check help most?",
        options: [
          "Right before the texts",
          "Right after the data is read",
          "After the texts",
          "Next to the list, once a week",
        ],
        answer: 0,
        why: "Everything before the texts can be undone.",
      },
      {
        q: "Each agent passed its test. Why can the chain still fail?",
        options: [
          "An error passes from one to the next, and each trusts the one before",
          "Tests are always wrong",
          "Three agents are slower than one",
          "It can’t, if each one works",
        ],
        answer: 0,
        why: "Test the arrows, not only the boxes.",
      },
      {
        q: "Which message helps a person catch the problem?",
        options: [
          "“60 orders today. Normal is 4. Send?”",
          "“Send orders? Yes / No”",
          "“All systems are working.”",
          "“60 orders are ready.”",
        ],
        answer: 0,
        why: "It shows what’s odd, next to what’s normal.",
      },
      {
        q: "What does an automatic stop need to know?",
        options: [
          "What a normal day looks like",
          "Why the data is wrong",
          "Who made the mistake",
          "How to write a good email",
        ],
        answer: 0,
        why: "It doesn’t need to be clever. It compares today with normal.",
      },
      {
        q: "Wrong dates have gone out to 40 suppliers. What do you do first?",
        options: [
          "Switch the chain off",
          "Let the agent send 40 corrections",
          "Find out whose fault it was",
          "Wait for complaints",
        ],
        answer: 0,
        why: "The bad file is still there, and it can run again.",
      },
      {
        q: "Why did people doing this by hand often catch such errors?",
        options: [
          "They worked slowly enough to notice something odd",
          "They were asked to check",
          "They had better software",
          "They never made mistakes",
        ],
        answer: 0,
        why: "The funny feeling was in the slow part. You have to put it back on purpose.",
      },
    ),

    h2("today", "Use it today"),
    p("Draw one chain where work passes from tool to tool, and mark the point where it leaves your house."),
    ul(
      "You wrote who sees each step.",
      "There’s one person right before the front door, and they see what’s odd.",
      "A stop works even when nobody’s looking.",
    ),
    takeaways(
      "A chain spreads a mistake as fast as it spreads good work.",
      "Put your check right before the step that you can’t undo.",
      "Show what’s strange, next to what’s normal.",
      "Add a stop for the night when nobody’s looking.",
    ),
  ],
};
