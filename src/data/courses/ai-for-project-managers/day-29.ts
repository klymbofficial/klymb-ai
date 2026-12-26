import type { CourseModule } from "../types";
import { h2, p, ul, ol, note, warn, example, table, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 29 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day29: CourseModule = {
  slug: "sixty-percent-used",
  number: 29,
  title: "Sixty percent used",
  summary: "Decide whether to go on from what’s still ahead, not from what’s spent.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 29 video: Sixty percent used",
      file: "day-29.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-29.vtt",
      poster: "/videos/ai-for-project-managers/day-29-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("app", "$300,000 spent, $200,000 to go"),
    p(
      "A (fictional) retailer has spent $300,000 on a loyalty app. Finishing costs $200,000 more. It was expected to bring in $600,000. Now a rival gives the same thing away, and sales expects $150,000 at most. Stopping today costs $20,000. AI writes: \"60% of the budget is used. We recommend completing the project.\"",
    ),
    table(
      ["From today","Finish","Stop"],
      [
        ["You pay","$200,000","$20,000"],
        ["You get","$150,000 at most","nothing"],
        ["**Result**","**– $50,000**","**– $20,000**"],
      ],
    ),
    example(
      "**Stop.** It's at least $30,000 better. The $300,000 is gone either way, so it can't help you choose. Tell your sponsor that the first forecast was fair and the market changed.",
      "The answer",
    ),

    h2("why", "The past isn't on the menu"),
    p(
      "While a project is alive, the money is an investment. When you stop, the same money becomes a loss. We pay to put off that moment. But you can only choose what happens to the **next** dollar.",
    ),
    warn(
      "A committed manager asks AI for \"the case for finishing\" and gets a strong one. Every sentence is true, and nobody asked for the other side. Ask for both.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Cover the past.** Write today's date, and list only what's still ahead.",
      "**Ask what you get for it.** What does it cost from here, and what do we get from here?",
      "**Set the exit in advance.** On day one, agree when you'd stop, how often you'll check, and who checks. Choose someone who didn't start the project.",
    ),

    h2("both", "It works both ways"),
    p(
      "A project has spent $180,000 instead of $100,000. It needs $20,000 more and will bring in $50,000. **Finish it.** Being angry about the past is as misleading as being proud of it. How it got there is a question for the review.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "Safety and legal work isn't about profit.",
      "\"Cost to finish\" is a guess. Have someone outside the team check it.",
      "Tell the team first, in person, and say what you'll keep.",
    ),
    note(
      "They're simple teaching examples. Real decisions may include taxes, contracts and timing, so involve your finance team.",
      "About these numbers",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The half-built playground",
      brief: "A (fictional) town has spent $90,000 on a playground app that shows free places. It needs $40,000 more. A free map service has just added the same feature. The town now expects the app to save $15,000 in phone calls in total. Ending the contract costs $5,000. AI writes: “With 70% of the budget used, finishing is the responsible choice.”",
      tasks: [
        "Compare finishing and stopping from today.",
        "Which number in the AI’s sentence doesn’t help you decide?",
        "Write two sentences for the mayor.",
      ],
      model: [
        "Finish: pay $40,000, save $15,000, lose **$25,000**. Stop: lose **$5,000**. Stopping is $20,000 better.",
        "70% of the budget used. It describes the past, and it’s the same whichever way you choose.",
        "“From today, finishing the app would lose $25,000, and stopping would cost $5,000. It was a fair idea when we started, but now a free service does the same.”",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Does it belong in today’s decision?",
      "You’re deciding whether to finish a project. Sort these facts.",
      {
        kind: "classify",
        buckets: [
          { id: "yes", label: "Use it" },
          { id: "no", label: "Leave it out" },
        ],
        items: [
          { text: "It costs $60,000 to finish.", bucket: "yes", why: "It’s still ahead of you." },
          { text: "We’ve already spent $240,000.", bucket: "no", why: "It’s gone, whichever way you choose." },
          { text: "Ending the contract costs $8,000.", bucket: "yes", why: "It’s part of the price of stopping." },
          { text: "The team has worked on it for two years.", bucket: "no", why: "Thank them for it. It doesn’t change what the next dollar brings." },
          { text: "It’ll save us $90,000 from now on.", bucket: "yes", why: "That’s what you get for finishing." },
          { text: "We’re 80% over the first budget.", bucket: "no", why: "Good for the review, not for today’s choice." },
        ],
      },
      "Would it be the same if you stopped and if you went on? Then leave it out.",
    ),

    h2("quiz", "Day 29 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 29; Day 30 then opens the next day."),
    passQuiz(
      4,
      {
        q: "A project has cost $400,000. Finishing costs $100,000 and brings in $70,000. Stopping costs $10,000. What do you recommend?",
        options: [
          "Stop, because it’s $20,000 better",
          "Finish, because 80% is paid",
          "Finish, because it brings in $70,000",
          "Stop, because $400,000 was too much",
        ],
        answer: 0,
        why: "Finishing loses $30,000 and stopping loses $10,000. The $400,000 isn’t part of it.",
      },
      {
        q: "Why doesn’t past spending help you decide?",
        options: [
          "It’s the same whichever way you choose",
          "It’s usually wrong",
          "Finance already knows it",
          "It’s too large",
        ],
        answer: 0,
        why: "A number that’s the same on both sides can’t tell them apart.",
      },
      {
        q: "A project is far over budget. It needs $10,000 more and will bring in $40,000. What do you do?",
        options: [
          "Finish it, and look at the overspending in a review",
          "Stop it, because it’s over budget",
          "Stop it, to teach the team a lesson",
          "Start again",
        ],
        answer: 0,
        why: "From today, you pay 10 and get 40. The past can mislead you in both directions.",
      },
      {
        q: "You ask AI for “the case for finishing.” What’s the problem?",
        options: [
          "You’ll get a strong case for one side only",
          "It will refuse",
          "It will use false numbers",
          "It will recommend stopping",
        ],
        answer: 0,
        why: "It does what you asked. Ask for both sides, from today.",
      },
      {
        q: "When is the best time to decide what would make you stop?",
        options: [
          "Before the project starts",
          "When the budget runs out",
          "When the team is tired",
          "After the first mistake",
        ],
        answer: 0,
        why: "Nobody is attached to it yet, and later you’re only keeping an agreement.",
      },
      {
        q: "Which question clears your head best?",
        options: [
          "“If someone offered me this today, would I buy it?”",
          "“How much have we spent?”",
          "“Whose idea was it?”",
          "“How much of the plan is done?”",
        ],
        answer: 0,
        why: "It hides the past, and leaves the cost and the value from here.",
      },
    ),

    h2("today", "Use it today"),
    p("Take one project that you’ve been wondering about, and compare finishing and stopping from today."),
    ul(
      "You covered up what’s already been spent.",
      "You wrote down the cost and the value from here, for both.",
      "You asked whether you’d buy it today.",
    ),
    takeaways(
      "Money that’s spent is gone, whichever way you choose.",
      "Compare only what it costs from here with what you get from here.",
      "The past misleads both ways: “we’ve come so far” and “we’ve wasted so much.”",
      "Agree on when you’d stop before you start.",
    ),
  ],
};
