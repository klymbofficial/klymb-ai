import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, table, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 21 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day21: CourseModule = {
  slug: "vendor-b-has-no-name",
  number: 21,
  title: "Vendor B has no name",
  summary: "Decide what must stay out of an AI tool, beyond the names.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 21 video: Vendor B has no name",
      file: "day-21.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-21.vtt",
      poster: "/videos/ai-for-project-managers/day-21-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("bids", "The names are gone"),
    p(
      "You want AI to compare three sealed bids, all marked confidential. Your approved private tool is slow, so a colleague suggests a public one. You've changed the names to Vendor A, B and C. The file still has every price, and this line: \"Vendor B, the region's only firm with a cold-storage license, already runs our Lakeside site.\"",
    ),
    example(
      "**Don't paste it.** That line names Vendor B as clearly as its logo would, next to its confidential price. Use the approved tool. If you only need a method, ask the public tool how to compare bids, with no details.",
      "The answer",
    ),

    h2("why", "Small details add up"),
    table(
      ["What you say","How many people it fits"],
      [
        ["Works in your company","200"],
        ["…in finance","20"],
        ["…started in March","3"],
        ["…comes on a red bike","1"],
      ],
    ),
    p(
      "Each detail fits many. Together, they fit one.",
    ),
    warn(
      "You've searched for every name, so the file looks clean. But you know too much to notice what a sentence gives away, and you can't take text back from a public tool.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Ask who gave it to you,** and what they expected you to do with it. That decides which tool is allowed.",
      "**Take out what the question doesn't need.** \"The school principal from the hill road waited three hours with her twins\" becomes \"A patient with two small children waited three hours.\"",
      "**Let someone who knows the field guess.** They must be allowed to see it. If they can name anyone, change it.",
    ),

    h2("secrets", "Secrets without names"),
    p(
      "\"We're closing the evening clinic, and we haven't told them yet\" names nobody, and it's still a secret. Ask a second question: **would it hurt anyone if this came out early?**",
    ),

    h2("limits", "Where it stops"),
    ul(
      "Approved tools are there for real work. If yours is too slow, say so, or people will go around it.",
      "Laws and contracts differ from place to place. If you aren't sure, ask the person responsible for data before you paste.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The complaint letters",
      brief: "You run a renovation at a (fictional) hotel. You want AI to find patterns in guest complaints. One letter, with the name removed, says: “As the bride at the only wedding on May 14, I was given room 212 with no hot water, and your manager with the red beard laughed.” You have an approved tool for guest data and a free public one.",
      tasks: [
        "Which details point to a person?",
        "Rewrite the letter so that it’s still useful for finding patterns.",
        "Which tool do you use, and why?",
      ],
      model: [
        "The bride at the only wedding on May 14, and room 212, point to the guest. The red beard points to the manager.",
        "“A guest at an event had no hot water in the room, and felt that a manager didn’t take it seriously.”",
        "The approved one. The guest wrote to the hotel, not to a public tool. Even there, use the shorter version, because the pattern doesn’t need the rest.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Paste it into a public tool?",
      "You have a free public AI tool open. Sort each text. All of them have the names removed.",
      {
        kind: "classify",
        buckets: [
          { id: "ok", label: "Fine to ask" },
          { id: "no", label: "Keep it out" },
        ],
        items: [
          { text: "“What should a fair comparison of three bids include?”", bucket: "ok", why: "It’s a method. There’s no detail in it." },
          { text: "“Our only supplier in the north offered 14% off if we sign by Friday.”", bucket: "no", why: "Anyone in the business can guess who it is, and the offer is confidential." },
          { text: "“Explain the difference between a deposit and a guarantee.”", bucket: "ok", why: "It’s general knowledge." },
          { text: "“An employee who came back from surgery last week keeps missing deadlines. What do I do?”", bucket: "no", why: "Health details about a real person. Colleagues would know who it is." },
          { text: "“We’re going to announce a merger on the 9th. Write a cheerful post.”", bucket: "no", why: "No names, but it’s a secret until the 9th." },
          { text: "“Give me five polite ways to say that a delivery is late.”", bucket: "ok", why: "Nobody is in it." },
        ],
      },
      "Two questions: could someone guess who it is, and would it hurt if it came out early?",
    ),

    h2("quiz", "Day 21 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 21; Day 22 then opens the next day."),
    passQuiz(
      4,
      {
        q: "A file says, “Supplier X, the only one with a ferry to the island.” The name is removed. Is it anonymous?",
        options: [
          "No, because the description fits only one company",
          "Yes, because there’s no name",
          "Yes, if the price is removed, too",
          "No, because it mentions a ferry",
        ],
        answer: 0,
        why: "A detail that fits only one is as good as a name.",
      },
      {
        q: "Why is it hard to judge your own file?",
        options: [
          "You know so much that you don’t notice what a detail gives away",
          "You don’t have the time",
          "AI tools don’t allow it",
          "You can’t remember the names",
        ],
        answer: 0,
        why: "To you, it’s only background. Ask someone who knows the field and is allowed to see it.",
      },
      {
        q: "You only need to know how to compare bids. What do you give a public tool?",
        options: [
          "A general question, without anything from the file",
          "The file, with letters for names",
          "Only the prices",
          "The file, with a note that says “confidential”",
        ],
        answer: 0,
        why: "A method doesn’t need any details.",
      },
      {
        q: "What’s the first question about any file from outside?",
        options: [
          "Who gave me this, and what did they expect me to do with it?",
          "How long is it?",
          "Which tool is the fastest?",
          "Are there any names in it?",
        ],
        answer: 0,
        why: "It tells you whose decision it is, and which tools are allowed.",
      },
      {
        q: "“We’re closing the Friday shift, but we haven’t told anyone yet.” What’s the problem with pasting this into a public tool?",
        options: [
          "It’s a secret that could hurt people if it came out early",
          "It names a person",
          "It’s too short",
          "There’s no problem, because nobody is named",
        ],
        answer: 0,
        why: "Some secrets have no names in them.",
      },
      {
        q: "Your approved tool is so slow that people use a free one. What do you do?",
        options: [
          "Say so, and push to get it fixed, while keeping the rule",
          "Allow the free one on busy days",
          "Ask people to remove the names",
          "Ignore it",
        ],
        answer: 0,
        why: "If the safe way is painful, people go around it. Fixing that is part of the job.",
      },
    ),

    h2("today", "Use it today"),
    p("Look at the last three things you pasted into an AI tool, and ask both questions about each one."),
    ul(
      "You know who gave you each text, and what they expected.",
      "You checked whether details together point to someone.",
      "You know which tool is approved for confidential work, or whom to ask.",
    ),
    takeaways(
      "Removing a name doesn’t remove an identity.",
      "Each detail fits many people. Together, they can fit one.",
      "Ask for the method, and keep the details out.",
      "Ask two things: could someone guess who this is, and would it hurt if it came out early?",
    ),
  ],
};
