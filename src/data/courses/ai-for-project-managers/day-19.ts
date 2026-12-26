import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 19 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day19: CourseModule = {
  slug: "the-answer-you-asked-for",
  number: 19,
  title: "The answer you asked for",
  summary: "Ask AI for the case against your plan before you present it.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 19 video: The answer you asked for",
      file: "day-19.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-19.vtt",
      poster: "/videos/ai-for-project-managers/day-19-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("server", "Same plan, two questions"),
    p(
      "You ask AI, \"Is our 8-week server move realistic?\" It says yes and praises your clear phases. A teammate pastes in the same plan and writes, \"It's three months later, and this move failed. What happened?\" It lists four causes. One is that the network switch lands on finance's year-end weekend. You look, and it does.",
    ),
    example(
      "**Take the clash into the room**, because you checked it. The praise is worth very little. Don't accept all four causes either. Asked for failure, the tool will always find some.",
      "The answer",
    ),

    h2("why", "It follows your voice"),
    p(
      "\"Is this good?\" points at yes, and these tools lean toward what you seem to hope for. \"It failed. Why?\" makes bad news easy to say. The plan didn't change, and neither did the tool. You moved the starting point.",
    ),
    warn(
      "The praise is specific and well written, so it feels like a review. If it told you nothing new and moved no line, it was a compliment.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Tell it the plan failed.** \"It's the day after. It was a mess. Use only what's in this plan. Tell me what happened, hour by hour.\" A story has to name the gate and the time, so you can check it.",
      "**Turn causes into questions** with real answers, and go and get them.",
      "**Ask people too.** Five quiet minutes, in writing. AI finds holes in what you wrote. People find holes in what you didn't.",
    ),

    h2("twenty", "When you get twenty fears"),
    p(
      "Ask two questions about each one: **Does our plan make this likely? If it happens, can we still go on?** Fix what's likely and serious. Prepare one phone call for the rare and serious. Let the rest go.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "Too early, it kills a new idea. Too late, it only makes you nervous.",
      "If the tool doesn't mention a risk, that doesn't make it safe. It only read your plan.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The language app launch",
      brief: "You ask AI, “Is our launch plan for a language app solid?” It says, “Very solid.” Then you write, “It’s two months after launch, and it failed. What happened?” It answers: (1) the app store review took nine days, and you’d planned two, (2) the main server was hacked, (3) your one support person got 900 emails, (4) a rival launched the same day.",
      tasks: [
        "Write one question with a real answer for each cause.",
        "Use the two questions to decide: fix, prepare or let go?",
        "What do you say in the launch meeting?",
      ],
      model: [
        "(1) How long did our last three store reviews take? (2) When was the server last tested, and by whom? (3) How many emails did we get per 1,000 users last time? (4) Do we know of any rival’s date?",
        "Fix the review time and the support, because the plan itself makes them likely. For the hack, check that a recent backup works. Let the rival go: you can’t control it, and you could still launch.",
        "“We looked for ways this could fail. Two came from our own plan, and we’ve changed both.” Then name them.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Which way does the question lean?",
      "Sort these questions by the answer they invite, from a person or from an AI tool.",
      {
        kind: "classify",
        buckets: [
          { id: "yes", label: "Invites “yes, great”" },
          { id: "open", label: "Invites the truth" },
        ],
        items: [
          { text: "“This budget looks reasonable, right?”", bucket: "yes", why: "“Right?” tells everyone what you’re hoping for." },
          { text: "“Which line in this budget would you bet against?”", bucket: "open", why: "It assumes that one line is weak, so naming it isn’t rude." },
          { text: "“Can you confirm that the timeline works?”", bucket: "yes", why: "“Confirm” has only one comfortable answer." },
          { text: "“It’s June, and we’re four weeks late. What happened?”", bucket: "open", why: "The failure is already there, so people can explain it." },
          { text: "“What would a customer who hates this say?”", bucket: "open", why: "It gives permission to be critical, through someone else." },
          { text: "“Don’t you think the new design is better?”", bucket: "yes", why: "It asks for agreement, not for an opinion." },
        ],
      },
      "If your question contains the answer, that’s the answer you’ll get.",
    ),

    h2("quiz", "Day 19 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 19; Day 20 then opens the next day."),
    passQuiz(
      4,
      {
        q: "AI praises your plan in detail after you ask, “Is this realistic?” How should you treat that?",
        options: [
          "As a reflection of how you asked",
          "As an expert review",
          "As proof that there are no big risks",
          "As a sign that the tool is broken",
        ],
        answer: 0,
        why: "The question pointed at yes. Ask for the case against, and check what comes back.",
      },
      {
        q: "You ask, “It failed. Why?” and get five causes. What do you do with them?",
        options: [
          "Check each one against your own facts",
          "Fix all five",
          "Ignore them, because you asked for failure",
          "Send them to the sponsor",
        ],
        answer: 0,
        why: "Asked for failure, the tool will always find some. Only checking shows which are real.",
      },
      {
        q: "Why ask for a story, hour by hour, instead of a list of risks?",
        options: [
          "A story has to name details that you can check",
          "Stories are shorter",
          "AI is better at fiction",
          "The team will enjoy it more",
        ],
        answer: 0,
        why: "“Crowd problems” can’t be checked. “One gate for 4,000 people at six” can.",
      },
      {
        q: "Which risk could AI not find in your plan?",
        options: [
          "One that nobody wrote down",
          "Two events on the same weekend",
          "A task with no owner",
          "A step in the wrong order",
        ],
        answer: 0,
        why: "It only sees what you gave it. That’s why you ask your team, too.",
      },
      {
        q: "AI gives you twenty ways to fail. Which do you spend time on?",
        options: [
          "The ones your own plan makes likely, or that would stop everything",
          "All twenty, in order",
          "The most unusual ones",
          "None, because they’re guesses",
        ],
        answer: 0,
        why: "Two questions sort them: does our plan make this likely, and could we still go on?",
      },
      {
        q: "When is the best time to ask, “It failed. Why?”",
        options: [
          "When the plan is written, but can still change",
          "In the first ten minutes of an idea",
          "The night before the launch",
          "After the project ends",
        ],
        answer: 0,
        why: "Too early kills the idea. Too late only makes you nervous.",
      },
    ),

    h2("today", "Use it today"),
    p("Take a plan you’re proud of, tell AI that it failed, and check every cause it gives you."),
    ul(
      "You asked it to use only what’s in the plan.",
      "Every cause became a question with a real answer.",
      "At least two people answered the same question in writing.",
    ),
    takeaways(
      "Ask AI if your plan is good, and it tends to agree. Tell it the plan failed, and it looks for the holes.",
      "Treat each cause as a question, not a fact.",
      "AI finds holes in what you wrote. People find holes in what you didn’t.",
      "If a review changes nothing, it was a compliment.",
    ),
  ],
};
