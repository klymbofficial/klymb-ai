import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, table, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 9 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day09: CourseModule = {
  slug: "the-expert-with-no-free-hours",
  number: 9,
  title: "The expert with no free hours",
  summary: "Decide how much open time a shared specialist needs.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 9 video: The expert with no free hours",
      file: "day-09.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-09.vtt",
      poster: "/videos/ai-for-project-managers/day-09-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("helen", "The efficiency gain"),
    p(
      "Four projects share one security specialist. Each request takes her half a day. AI balances the load and moves her from 80% booked to 95%. A rule of thumb for a simple line of requests: **jobs ahead of you ≈ busy share ÷ free share.**",
    ),
    table(
      ["Booked","Jobs ahead","Wait at half a day each"],
      [
        ["50%","1","half a day"],
        ["80%","4","2 days"],
        ["90%","9","4½ days"],
        ["95%","19","9½ days"],
      ],
    ),
    example(
      "**Don't accept the plan.** She does a little more work, and four projects wait almost five times as long. Keep her near 80%, and move simple questions to someone else or to a checklist.",
      "The answer",
    ),

    h2("why", "Why the wait jumps"),
    p(
      "Questions don't arrive evenly. Open time is where the bumps get flattened. Without it, each bump lands on top of the last one, and the final few percent cost the most.",
    ),
    warn(
      "The chart shows what you gain (a few more hours) but not what you pay, because the waiting happens in other people's projects.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Find the shared people.** Not the busy ones, the ones several teams wait for.",
      "**Measure the wait, not the work.** For the last ten requests: when was each one sent, and when was it finished?",
      "**Open some time.** Take away work that isn't theirs, block a labeled gap, and watch the waiting time.",
    ),

    h2("gap", "What can go into the gap"),
    p(
      "Only work that can be **put down at any minute**: reading, improving a guide, or training a second person. Training is the best choice, because it ends the problem.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "This is for shared people with random requests. Steady, planned work can fill a calendar without harm.",
      "80% is a starting point. If a late answer is very costly, leave more room.",
      "The rule is rough. It assumes one person and one line.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The data analyst",
      brief: "Three teams share one data analyst. Each request takes her about one day. She’s 75% booked. AI suggests 90%, “to use idle capacity.” Her list also includes a weekly slide deck that nobody else needs her for.",
      tasks: [
        "With the rule of thumb, how long is the average wait now, and at 90%?",
        "What do you answer?",
        "What would you take off her list, and what would you put in a protected gap?",
      ],
      model: [
        "Now: 75 ÷ 25 is 3 jobs, or about **3 days**. At 90%: 90 ÷ 10 is 9 jobs, or about **9 days**.",
        "“No. We’d gain a few hours of her time, and three teams would wait three times as long. Let’s keep her near 75% and measure the wait.”",
        "Move the slide deck to one of the teams. In the gap: a guide to her most common requests, or training a second person. Both can be dropped when a request arrives.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Fill it, or leave a gap?",
      "For each person at a (fictional) hospital building project, decide whether a full calendar does harm.",
      {
        kind: "classify",
        buckets: [
          { id: "gap", label: "Leave a gap" },
          { id: "full", label: "Full is fine" },
        ],
        items: [
          { text: "The one engineer who approves every electrical change, for five teams", bucket: "gap", why: "Everybody waits for her, and changes come up at random." },
          { text: "A painter with six weeks of planned rooms", bucket: "full", why: "The work is steady, and nobody is waiting for a random answer." },
          { text: "The lawyer who answers contract questions from all the teams", bucket: "gap", why: "Shared, with random requests. A full week turns into long waits." },
          { text: "A writer working on one long manual", bucket: "full", why: "One task, planned well ahead. No line forms." },
          { text: "The only person who can reset the access cards", bucket: "gap", why: "People stand outside the door while they wait. Or train a second person." },
          { text: "A crew laying floors, one building after another", bucket: "full", why: "A planned sequence, not random requests." },
        ],
      },
      "Ask two things: do several teams wait for this person, and do the requests come at random?",
    ),

    h2("quiz", "Day 9 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 9; Day 10 then opens the next day."),
    passQuiz(
      4,
      {
        q: "A shared expert goes from 80% to 90% booked, and each job takes one day. By the rule of thumb, what happens to the wait?",
        options: [
          "It goes from about 4 days to about 9",
          "It goes up by 10%",
          "It stays the same",
          "It goes from about 8 days to about 9",
        ],
        answer: 0,
        why: "80 ÷ 20 is 4 jobs, and 90 ÷ 10 is 9 jobs.",
      },
      {
        q: "Why does some empty time shorten the line?",
        options: [
          "Requests come in bumps, and open time clears them",
          "People work faster when they’re rested",
          "Fewer requests are sent",
          "It makes each job shorter",
        ],
        answer: 0,
        why: "Without open time, a new bump lands on top of the last one.",
      },
      {
        q: "Whose calendar should you worry about first?",
        options: [
          "A person several teams wait for",
          "The person with the most meetings",
          "The most expensive person",
          "The newest person",
        ],
        answer: 0,
        why: "A full calendar only hurts others when others are waiting.",
      },
      {
        q: "An expert says, “It only takes me a day.” What do you check?",
        options: [
          "The days from request to finished answer",
          "Whether a day is really enough",
          "How many hours she worked last week",
          "Whether AI could do it in an hour",
        ],
        answer: 0,
        why: "The work takes a day. The wait may be three weeks, and she may not know.",
      },
      {
        q: "It’s a quiet month, and your boss wants to fill the expert’s gap. Which work fits there?",
        options: [
          "Work she can put down the moment a request arrives",
          "A report due on Friday",
          "A weekly meeting",
          "Nothing at all",
        ],
        answer: 0,
        why: "The gap works as long as she can drop what she’s doing. Training a second person is ideal.",
      },
      {
        q: "When is a 95% full calendar fine?",
        options: [
          "When the work is steady and planned, and nobody waits for random answers",
          "When the person agrees to it",
          "When the AI plan says it’s balanced",
          "When the project is late",
        ],
        answer: 0,
        why: "The long line comes from random requests to a shared person.",
      },
    ),

    h2("today", "Use it today"),
    p("Name one person that at least two teams wait for, measure how long they wait, and open two hours in that person’s week."),
    ul(
      "You counted days from sent to finished, for at least five requests.",
      "You moved one thing that isn’t really theirs.",
      "The open time has a label, so nobody fills it.",
    ),
    takeaways(
      "A fully booked expert slows down every project that needs them.",
      "The last few percent cost the most: 80% booked is 4 jobs ahead of you, 95% is 19.",
      "Measure how long people wait, not how busy the expert is.",
      "Fill a gap only with work that can be put down at once.",
    ),
  ],
};
