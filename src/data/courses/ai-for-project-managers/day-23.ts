import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 23 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day23: CourseModule = {
  slug: "everything-is-on-track-they-said",
  number: 23,
  title: "Everything is on track, they said",
  summary: "Find the actions on your side that a vendor’s date depends on.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 23 video: Everything is on track, they said",
      file: "day-23.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-23.vtt",
      poster: "/videos/ai-for-project-managers/day-23-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("portal", "June 1, with a string on it"),
    p(
      "AI sums up a contract: \"Vendor delivers the payment portal by June 1.\" The contract says: \"Delivery is eight weeks after the client supplies test data.\" It's April 20. Your data team hasn't started and needs two weeks. Your launch is June 15, and the vendor says everything is on track.",
    ),
    example(
      "**June 29 at the earliest.** Two weeks of data work ends on May 4, and eight weeks later is June 29. The vendor isn't lying. Its clock hasn't started. Today: start the data, ask whether a first batch can start the clock, and tell your sponsor.",
      "The answer",
    ),

    h2("why", "Follow the string"),
    p(
      "Most dates from outside depend on something: a sign-off, access, an empty room. An AI summary likes a clean date, so the condition falls off. Follow the string, and it often ends on your own desk.",
    ),
    warn(
      "You watch the vendor, because vendors are often late. The clock that matters is in your own building, and nobody there has heard of it.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Find every \"after you\".** \"List everything we have to do, give, sign or decide before each vendor can start or finish. Exact words, and the page.\"",
      "**Count backward** from the date you need. Items without a date are the most dangerous, because nobody will remind you.",
      "**Change the Monday question.** Not \"Are you on track?\" but **\"What are you waiting for from us?\"**",
    ),

    h2("stuck", "When both sides are waiting"),
    p(
      "Ask each side: \"What's the smallest thing that would let you start?\" Three example prices and one yes or no can end two weeks of silence.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "Sometimes the vendor is simply late. Do your part on time and in writing.",
      "Not everything is in the contract. Ask.",
      "For big commitments, read the page yourself or ask someone who knows contracts.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The new kitchen",
      brief: "A hotel (fictional) reopens on October 5. The contract says: “The kitchen is installed three weeks after the client approves the final drawings and clears the room.” AI wrote: “Kitchen installed by September 28.” It’s August 24. The drawings need another week from your architect. Clearing the room takes two weeks, and it can only start when a storage space is rented, which takes three days. Nobody has been told.",
      tasks: [
        "When can the vendor’s three weeks start?",
        "When is the kitchen ready?",
        "Name three things for today, each with an owner.",
      ],
      model: [
        "The drawings are ready on August 31. Storage takes 3 days, then clearing takes 14, so the room is empty on September 10. The later one counts: **September 10**.",
        "Three weeks later is **October 1**. That leaves four days before you reopen, not a week.",
        "For example: the office manager rents storage today. The architect confirms August 31 in writing. You ask the vendor, “Can you start in half of the room, and what else are you waiting for from us?”",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Whose clock is it?",
      "Read each line from a contract, and decide who has to act first.",
      {
        kind: "classify",
        buckets: [
          { id: "us", label: "We have to act first" },
          { id: "them", label: "The vendor’s job" },
        ],
        items: [
          { text: "“Installation begins once the site is cleared.”", bucket: "us", why: "Clearing the site is almost always the client’s job. Check, and give it an owner." },
          { text: "“The vendor tests the system before handover.”", bucket: "them", why: "Their work, their clock." },
          { text: "“Delivery is four weeks from written approval of the sample.”", bucket: "us", why: "Someone on your side has to approve it, in writing." },
          { text: "“Training takes place after the client names 12 participants.”", bucket: "us", why: "Twelve names. It’s easy to forget, and it blocks everything." },
          { text: "“The vendor orders all materials.”", bucket: "them", why: "You can ask when, but it’s theirs." },
          { text: "“Work continues when access cards are issued.”", bucket: "us", why: "Your security desk issues them. Do they know?" },
        ],
      },
      "Look for “once”, “after”, “from” and “when.”",
    ),

    h2("quiz", "Day 23 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 23; Day 24 then opens the next day."),
    passQuiz(
      4,
      {
        q: "A contract says, “Ready 6 weeks after you send the photos.” You need two weeks for the photos. When is it ready?",
        options: [
          "8 weeks from now, if you start today",
          "6 weeks from now",
          "4 weeks from now",
          "6 weeks after the contract was signed",
        ],
        answer: 0,
        why: "Their six weeks start when you hand over the photos.",
      },
      {
        q: "A vendor says, “Everything’s on track,” but hasn’t started. How can that be true?",
        options: [
          "Their clock only starts when you deliver something",
          "They’re lying",
          "They work faster than planned",
          "They’ve forgotten the project",
        ],
        answer: 0,
        why: "“On track” can simply mean, “We’re ready when you are.”",
      },
      {
        q: "Which question gets you the most from a vendor?",
        options: [
          "“What are you waiting for from us?”",
          "“Are you on track?”",
          "“Can you go faster?”",
          "“How’s it going?”",
        ],
        answer: 0,
        why: "It gives them permission to say what feels rude to tell a client.",
      },
      {
        q: "A contract lists something you owe, with no date. Why is that risky?",
        options: [
          "Nobody will remind you, and the vendor will simply wait",
          "It means it isn’t needed",
          "The vendor must do it instead",
          "It can’t be put in the plan",
        ],
        answer: 0,
        why: "Give it a date yourself, by counting backward.",
      },
      {
        q: "The wall must be ready on September 1, takes 7 weeks to build, and needs drawings that take 3 weeks. When do you ask for the drawings?",
        options: [
          "About 10 weeks before September 1",
          "About 7 weeks before September 1",
          "About 3 weeks before September 1",
          "On September 1",
        ],
        answer: 0,
        why: "7 weeks of building plus 3 weeks of drawing.",
      },
      {
        q: "Your vendor waits for your finance team, and finance waits for the vendor. What do you do?",
        options: [
          "Ask each side for the smallest thing that lets the other start",
          "Decide who’s right",
          "Wait for the next report",
          "Extend the deadline for both",
        ],
        answer: 0,
        why: "Nobody needs the whole thing to begin.",
      },
    ),

    h2("today", "Use it today"),
    p("Pick one vendor date, find what it depends on, and give your part to one person with a day."),
    ul(
      "You read the exact words in the contract.",
      "You counted backward to find your real deadline.",
      "You asked the vendor, “What are you waiting for from us?”",
    ),
    takeaways(
      "A vendor’s date is usually a promise with a condition.",
      "The condition is often something that you have to do first.",
      "Count backward, and give your part an owner and a day.",
      "Stop asking “Are you on track?” Ask “What are you waiting for from us?”",
    ),
  ],
};
