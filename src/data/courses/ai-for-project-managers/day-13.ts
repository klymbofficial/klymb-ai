import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 13 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day13: CourseModule = {
  slug: "page-six",
  number: 13,
  title: "Page six",
  summary: "Cut an AI-written report down to what its reader must decide.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 13 video: Page six",
      file: "day-13.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-13.vtt",
      poster: "/videos/ai-for-project-managers/day-13-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("six", "It was in the report"),
    p(
      "Your two-page monthly report became eight AI-written pages a week for 14 people. Page six asked the operations director for two trainers by the 20th. It's the 21st, and she never saw it.",
    ),
    example(
      "**Change the report.** She gets about 32 pages a month instead of 2. Send her three lines: what you need, by when, and what happens if not. Keep the full report in one place. Bold only helps until everything is bold.",
      "The answer",
    ),

    h2("why", "The reader pays"),
    p(
      "Writing used to cost you a morning, so you left things out. Now it's free, and nothing gets left out. But reading isn't free: 20 minutes for 14 people is more than four and a half hours a week. When it costs too much, people skim.",
    ),
    warn(
      "Nobody complains, so it seems welcome. Silence looks the same whether people read every word or none.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**One question per reader.** \"What do I need this person to do or decide before next week?\"",
      "**Three lines each.** What, by when, and what happens if not. Give AI your notes and the questions, and ask for one short message per person. Everyone else gets a link, once.",
      "**Test it.** Ask two readers, \"What did I ask you to do this week?\" If they can't say, rewrite it.",
    ),

    h2("long", "When someone wants the long version"),
    p(
      "Don't argue about length. Ask, \"What was the last thing you used it for?\" They may need one page on one topic, on one day.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "If a law or a contract requires the full report, write it.",
      "Never cut bad news to save space.",
      "Keep the long version, because one day you'll need the detail.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The newsletter nobody needs",
      brief: "Your weekly project report has 7 pages and goes to 9 people: the sponsor, 3 store managers, the IT lead, the lawyer and 3 people who “might be interested.” This week you need the sponsor to approve $6,000 by the 9th, and the IT lead to open test accounts by Monday. You need nothing from the others.",
      tasks: [
        "Who gets what this week?",
        "Write the three lines for the sponsor.",
        "How will you find out whether it worked?",
      ],
      model: [
        "The sponsor and the IT lead each get their own three lines. The other 7 get a link to the full report, once, and no message this week.",
        "“I need: approval for $6,000. By: the 9th. If not: …” and then the real result, for example, “the stores open without the new tills.”",
        "Ask both, a few days later: “What did I ask you to do this week?” If either can’t say, move the request to the top and make it shorter.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Message, link or nothing?",
      "You run the renovation of a (fictional) library. Decide what each person gets this week.",
      {
        kind: "classify",
        buckets: [
          { id: "three", label: "Three lines" },
          { id: "link", label: "A link to the full report" },
        ],
        items: [
          { text: "The city clerk, who must sign the street permit by the 3rd", bucket: "three", why: "There’s something to do, and a day." },
          { text: "A councilor who likes to stay informed", bucket: "link", why: "Nothing to decide this week. The link is there whenever they want it." },
          { text: "The electrician’s boss, who has to send a second crew on Monday", bucket: "three", why: "What, by when, and what happens if not." },
          { text: "A manager from another branch who once asked about the project", bucket: "link", why: "Once is enough. No weekly pages." },
          { text: "The head librarian, who must choose between two shelf layouts", bucket: "three", why: "It’s a decision. Give both options and a day." },
          { text: "Eight colleagues on the “project news” list", bucket: "link", why: "Eight people reading for twenty minutes is almost three hours." },
        ],
      },
      "If you can’t write “I need…” next to the name, it’s a link.",
    ),

    h2("quiz", "Day 13 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 13; Day 14 then opens the next day."),
    passQuiz(
      4,
      {
        q: "AI makes reports free to write. Who pays now?",
        options: [
          "The readers, with their time and attention",
          "Nobody",
          "The AI company",
          "The sponsor, through the budget",
        ],
        answer: 0,
        why: "The cost moves into other people’s calendars, where you don’t see it.",
      },
      {
        q: "Nobody has complained about your weekly report. What does that tell you?",
        options: [
          "Nothing, because silence looks the same whether they read it or not",
          "It’s useful",
          "It’s the right length",
          "They read all of it",
        ],
        answer: 0,
        why: "People rarely write back to say they don’t read something.",
      },
      {
        q: "A director missed a request on page six. What fixes this for good?",
        options: [
          "Send her three lines: what, by when, and what if not",
          "Put the request in bold",
          "Resend the report with a reminder",
          "Add a table of contents",
        ],
        answer: 0,
        why: "Bold and reminders work once. The problem is everything around the line.",
      },
      {
        q: "For seven of eleven readers, you can’t think of anything you need from them. What do they get?",
        options: [
          "A link to the full report, once",
          "The same report, in case it’s useful",
          "A shorter report every week",
          "A request to confirm that they’ve read it",
        ],
        answer: 0,
        why: "If you need nothing, don’t spend their attention. Then your next message will stand out.",
      },
      {
        q: "How do you test whether a report works?",
        options: [
          "Ask two readers what it asked them to do",
          "Count how many people opened it",
          "Check the spelling",
          "Ask if they liked it",
        ],
        answer: 0,
        why: "If they can’t say what it asked, they didn’t see it.",
      },
      {
        q: "A senior reader wants the long version back. What do you ask first?",
        options: [
          "“What was the last thing you used it for?”",
          "“Could you read it faster?”",
          "“Who told you it was gone?”",
          "“Would you like eight pages or six?”",
        ],
        answer: 0,
        why: "You learn what they need, and it’s often one page on one topic.",
      },
    ),

    h2("today", "Use it today"),
    p("Take your last report, list its readers, and replace it with three lines for each person you need something from."),
    ul(
      "Every name has either a request or a link.",
      "Each request has a day, and what happens if not.",
      "You asked two readers what it said.",
    ),
    takeaways(
      "When a report costs nothing to write, the reader pays.",
      "Don’t make the important line bigger. Take away what’s around it.",
      "Three lines: what I need, by when, and what happens if not.",
      "Silence isn’t thanks. Ask two readers what your report asked them to do.",
    ),
  ],
};
