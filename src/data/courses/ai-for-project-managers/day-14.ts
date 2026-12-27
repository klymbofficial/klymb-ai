import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, table, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 14 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day14: CourseModule = {
  slug: "six-small-favors",
  number: 14,
  title: "Six small favors",
  summary: "Judge a small change against the spare time that’s left, not the whole project.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 14 video: Six small favors",
      file: "day-14.mp4",
      minutes: 9,
      captions: "/videos/ai-for-project-managers/day-14.vtt",
      poster: "/videos/ai-for-project-managers/day-14-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("six", "The sixth favor"),
    p(
      "Your 26-week project has 10 spare days before launch. Over two months you accepted five small changes, each adding 2 days to the work that sets the launch date. AI rated each one \"low impact: under 2% of the schedule.\" Now a sixth arrives, the same size.",
    ),
    example(
      "**Not as it stands.** Five changes at 2 days used all 10 spare days, so the sixth moves the launch. Offer a choice: swap it for an accepted change, launch 2 days later, or do it after launch.",
      "The answer",
    ),

    h2("why", "Compared with what?"),
    table(
      ["The same 2 days, next to…","Looks like"],
      [
        ["26 weeks of work","under 2%"],
        ["10 spare days","a fifth"],
        ["what's left after five changes","more than everything"],
      ],
    ),
    p(
      "AI compared the change with the whole plan, because nobody told it about the spare time or the other five.",
    ),
    warn(
      "Each request comes from a nice person with a good reason, and refusing something so small feels petty. You're the only one who can see all of them, so you have to add them up.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Write down the spare time** on day one, and decide how much of it may go to favors.",
      "**Keep a running total.** For each change: what it is, days added, days left. Give AI the list and ask, \"If we add this one, what's left?\"",
      "**Offer a trade.** \"I've got one day left, and this needs two. Which of these would you drop?\"",
    ),

    h2("columns", "Days of work, days at the end"),
    p(
      "A change only uses spare time if it makes the end later. Three days of photos by someone nobody is waiting for may add nothing. Keep two columns: **days of work** and **days added to the end**.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "Some changes, like a safety problem, are worth a later launch.",
      "Small changes often take longer than people say. Check the first few.",
      "Keep some spare days for bad luck.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The new clinic",
      brief: "A clinic project has 15 spare days. Accepted so far: extra sockets (3 days), a new reception desk (4 days), better signs (2 days) and a second sink (5 days). All of them added days to the end. Now the head doctor asks for a glass door: 3 days. AI says, “Low impact: 1.5% of the schedule.”",
      tasks: [
        "How many spare days are left before the glass door?",
        "What does the glass door do to the opening?",
        "Write your answer to the head doctor.",
      ],
      model: [
        "3 + 4 + 2 + 5 is 14, so **1 day** is left.",
        "It needs 3 days, so the opening moves by 2 days, and there’s nothing left for surprises.",
        "“I’d like to do it. We have one spare day left, and the door needs three. We can swap it for the second sink, open two days later, or fit it after we open. Which would you choose?”",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Does it use up spare time?",
      "A team is building a (fictional) bike path. The paving decides the finish date. Sort each request.",
      {
        kind: "classify",
        buckets: [
          { id: "uses", label: "Uses spare days" },
          { id: "free", label: "Doesn’t move the end" },
        ],
        items: [
          { text: "Make the path half a meter wider. Two more days of paving.", bucket: "uses", why: "Paving sets the finish date, so two days are two days." },
          { text: "A designer, who has finished her work, makes a nicer map.", bucket: "free", why: "It’s work, but nothing on the way to the end waits for it." },
          { text: "The paving crew helps to put up benches for a day.", bucket: "uses", why: "Benches aren’t paving, but the crew’s day is lost." },
          { text: "Someone from the city rewrites the press release.", bucket: "free", why: "It’s done by another person, and nobody’s waiting." },
          { text: "Stop paving for a morning, so the mayor can visit.", bucket: "uses", why: "Half a day of the work that sets the date. Small, and it counts." },
          { text: "Plant trees in the fall, after the path is open.", bucket: "free", why: "It’s after the end, so it can’t delay it." },
        ],
      },
      "Ask: does the work that sets the end date have to wait for this?",
    ),

    h2("quiz", "Day 14 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 14; Day 15 then opens the next day."),
    passQuiz(
      4,
      {
        q: "A project has 8 spare days. Three accepted changes each used 2. A new request adds 3 days to the end. What’s true?",
        options: [
          "It moves the launch by a day",
          "It fits, with 2 days left",
          "It’s low impact, because 3 days is small",
          "It fits exactly",
        ],
        answer: 0,
        why: "8 minus 6 leaves 2 days. The request needs 3.",
      },
      {
        q: "AI rates a change “low impact, 1% of the schedule.” What’s missing?",
        options: [
          "How much spare time is left, and what you’ve already accepted",
          "The name of the person who asked",
          "A more exact percentage",
          "The total budget",
        ],
        answer: 0,
        why: "The comparison with the whole project hides the running total.",
      },
      {
        q: "What do you say to a good stakeholder when no spare days are left?",
        options: [
          "“Which of these would you swap it for?”",
          "“No.”",
          "“Yes, we’ll manage somehow.”",
          "“Ask me again next month.”",
        ],
        answer: 0,
        why: "Showing the list and offering a trade lets them make the choice with you.",
      },
      {
        q: "Why do small changes slip through so easily?",
        options: [
          "They come one at a time, and nobody adds them up",
          "People hide them",
          "AI always rates them too high",
          "They’re never written down by the people who ask",
        ],
        answer: 0,
        why: "Each one is compared with the whole project, and each person only sees their own.",
      },
      {
        q: "A change takes 4 days of work by someone whose work nobody is waiting for. How many spare days does it use?",
        options: [
          "Probably none, but check that it doesn’t pull in others",
          "4",
          "2",
          "It depends on who asked",
        ],
        answer: 0,
        why: "Spare time is only used when the end moves.",
      },
      {
        q: "You decide to give away every spare day to favors. What’s the risk?",
        options: [
          "Nothing is left for bad luck",
          "People will stop asking",
          "The AI will rate changes too high",
          "There’s no risk if everyone agrees",
        ],
        answer: 0,
        why: "Rain, illness and rework use the same spare days, and they don’t ask first.",
      },
    ),

    h2("today", "Use it today"),
    p("Add up every small change you’ve accepted in your project, and work out how many spare days are really left."),
    ul(
      "You know how many spare days you started with.",
      "Each change has two numbers: days of work, and days added to the end.",
      "The number that’s left is at the top of your change list.",
    ),
    takeaways(
      "Projects rarely drown in one big change. They drown in small ones that nobody added up.",
      "Compare a change with the spare time that’s left, not with the whole project.",
      "Give AI the running total, and ask what’s left.",
      "Offer a trade instead of a no.",
    ),
  ],
};
