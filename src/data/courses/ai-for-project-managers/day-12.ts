import type { CourseModule } from "../types";
import { h2, p, ul, ol, tip, warn, example, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 12 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day12: CourseModule = {
  slug: "polished-until-its-harmless",
  number: 12,
  title: "Polished until it’s harmless",
  summary: "Rewrite a softened AI update so the sponsor knows what to decide, and by when.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 12 video: Polished until it’s harmless",
      file: "day-12.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-12.vtt",
      poster: "/videos/ai-for-project-managers/day-12-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("lab", "Two versions of bad news"),
    p(
      "You wrote: \"Testing starts two weeks late unless you approve a second test lab by Wednesday. It costs $8,000.\" Asked to make it professional, AI wrote: \"We're working closely with partners on testing capacity. There may be some timeline impact, and we're exploring options, including extra lab space.\"",
    ),
    example(
      "**Send yours**, with the request first: \"Please approve $8,000 for a second test lab by Wednesday. Without it, testing starts two weeks late.\" The AI version lost the decision, the day, the cost and what happens otherwise.",
      "The answer",
    ),

    h2("why", "Why it goes soft"),
    p(
      "To a writing tool, \"professional\" sounds calm and careful, with nothing definite. It rounds off every corner, and **the corners were the message**. A little discomfort is what makes a sponsor act.",
    ),
    warn(
      "The smooth version is a relief for you, too. Then there are two calm people and one late project.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Write the request first**, starting with \"Please\". Add the cost, and what happens without an answer.",
      "**Tell AI what to keep.** \"Make this shorter and friendlier. Keep the request first. Don't change the date, the price, or what happens if we miss it. Tell me anything a busy person could misunderstand.\"",
      "**Look for the number and the day** before you send. Then check the soft words (\"may\", \"some\", \"exploring\") and write the plain fact under each one.",
    ),
    tip(
      "\"We don't know yet, and we'll know on Friday\" isn't soft. It has a day in it.",
      "When you don't know yet",
    ),

    h2("nothing", "When there's nothing to decide"),
    p(
      "Your sponsor still has something to do: tell the people who have the old date. If the news is really bad, call first and write afterward.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "Clear isn't harsh. Be kind, and keep the date.",
      "Don't sound the alarm every week.",
      "Feedback to a person is different. Gentle is right there.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The missing interpreters",
      brief: "You run a conference with guests from nine countries. You need 6 interpreters and have 3. The agency will hold 3 more until Friday noon for $4,500. Without them, four sessions run without interpretation. AI wrote: “Language support is progressing well, and we’re looking at ways to strengthen coverage across some sessions.”",
      tasks: [
        "What did the AI version lose?",
        "Write the message to your sponsor in two sentences, request first.",
        "Write the instruction you’d give the AI to shorten it safely.",
      ],
      model: [
        "All four: the decision, the deadline, the cost and what happens otherwise. “Progressing well” also points the wrong way.",
        "“Please approve $4,500 for three more interpreters by Friday noon. Without them, four sessions run without interpretation.”",
        "“Make this shorter and friendlier. Keep the request first. Don’t change Friday noon, $4,500, or the four sessions.”",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Can a sponsor act on it?",
      "Read each sentence from an update about a (fictional) harbor project. Could the sponsor do something with it?",
      {
        kind: "classify",
        buckets: [
          { id: "act", label: "They can act" },
          { id: "soft", label: "Polished until it’s harmless" },
        ],
        items: [
          { text: "“We’re actively managing some supplier challenges.”", bucket: "soft", why: "Which supplier, which challenge, and what do you need?" },
          { text: "“Please choose crane A or B by the 12th. After that, both are gone until fall.”", bucket: "act", why: "It has the decision, the day and what happens if not." },
          { text: "“There may be a modest impact on the opening.”", bucket: "soft", why: "How many days? “Modest” hides the number." },
          { text: "“We don’t know the cause yet. The diver’s report comes on Tuesday, and I’ll call you then.”", bucket: "act", why: "It’s honest about what isn’t known, and it has a day." },
          { text: "“Options are being explored with all parties.”", bucket: "soft", why: "Nobody has to do anything after reading this." },
          { text: "“We’re opening on July 9, not June 25. Please tell the ferry company.”", bucket: "act", why: "There’s nothing to approve, but there’s a clear job." },
        ],
      },
      "Look for a request, a number and a day.",
    ),

    h2("quiz", "Day 12 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 12; Day 13 then opens the next day."),
    passQuiz(
      4,
      {
        q: "What four things does a sponsor need in a message about a problem?",
        options: [
          "The decision, the deadline, the cost and what happens otherwise",
          "The history, the team, the risks and the lessons",
          "A greeting, a summary, a chart and a thank-you",
          "The cause, the person responsible, the apology and the plan",
        ],
        answer: 0,
        why: "With these four, a busy person can answer in one word.",
      },
      {
        q: "You ask AI to make bad news “more professional.” What’s the usual risk?",
        options: [
          "It softens the number, the date and the request",
          "It makes the message too aggressive",
          "It adds false numbers",
          "It makes the message too short",
        ],
        answer: 0,
        why: "Calm and careful wording rounds off exactly the parts the reader needed.",
      },
      {
        q: "Which instruction to AI is the safest for bad news?",
        options: [
          "“Make it shorter. Don’t change the date, the price or what happens if we miss it.”",
          "“Make it sound senior.”",
          "“Make it more positive.”",
          "“Rewrite it so nobody worries.”",
        ],
        answer: 0,
        why: "Let the tool work on how it sounds, and tell it what it can’t touch.",
      },
      {
        q: "You truly don’t know how late you’ll be. What do you write?",
        options: [
          "“We don’t know yet. We’ll know on Friday, and I’ll tell you then.”",
          "“There may be some delay.”",
          "“Everything is under control.”",
          "Nothing, until you know",
        ],
        answer: 0,
        why: "It’s honest, and the day makes it something the reader can use.",
      },
      {
        q: "The delay has already happened, and there’s nothing to approve. What should the message still contain?",
        options: [
          "The new date, and what the sponsor should tell others",
          "Only an apology",
          "A softer description of the delay",
          "A list of options that are no longer possible",
        ],
        answer: 0,
        why: "Your sponsor may have given the old date to other people. Let them fix it early.",
      },
      {
        q: "When is soft wording the right choice?",
        options: [
          "When you give personal feedback to someone who’s had a hard week",
          "When a deadline needs a decision",
          "When costs have doubled",
          "When a sponsor dislikes drama",
        ],
        answer: 0,
        why: "News that someone has to act on needs its corners. Feedback to a person is different.",
      },
    ),

    h2("today", "Use it today"),
    p("Find the last message where AI helped you give bad news, and rewrite it with the request first."),
    ul(
      "It has a decision or a clear job, a day, a cost, and what happens otherwise.",
      "You replaced every “may” and “some” with the plain fact.",
      "You told the AI what it wasn’t allowed to change.",
    ),
    takeaways(
      "AI can polish bad news until nobody acts on it.",
      "Put the request first: the decision, the day, the cost, and what happens otherwise.",
      "Let AI change how it sounds, never what it says.",
      "Before you send it, look for a number and a day.",
    ),
  ],
};
