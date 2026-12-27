import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, table, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 4 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day04: CourseModule = {
  slug: "eighty-percent-again",
  number: 4,
  title: "Eighty percent, again",
  summary: "Judge progress from finished pieces, not from reported percentages.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 4 video: Eighty percent, again",
      file: "day-04.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-04.vtt",
      poster: "/videos/ai-for-project-managers/day-04-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("early", "Two weeks early?"),
    p(
      "A team has ten weeks to build twenty reports. After week six, the lead says 80% done, and AI projects a finish in week eight. You look closer: all twenty are started, users have accepted eight, at a steady two a week, and nobody has tested the other twelve.",
    ),
    example(
      "**Week twelve**, unless something changes. Twelve reports left at two a week is six more weeks. That's two weeks late, not two weeks early. The AI did good arithmetic on a soft number.",
      "The answer",
    ),

    h2("why", "Why 80% feels honest"),
    p(
      "Early work is quick and easy to see. The hard parts (numbers that don't match, joining things up, checking, sign-off) come last and hide inside the final 20%. The person isn't lying. They're looking at how much has been cleared, not at what's left.",
    ),
    warn(
      "A guess looks weak when a person says it. The same guess looks strong inside a chart. Every point on that line is somebody's feeling on a Friday afternoon.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Cut the work into pieces** of about the same size that are either finished or not. Finished includes a yes from someone who'll use it. There's no half.",
      "**Find the rate.** Count finished pieces each week. Give AI those counts, not the percentages, and ask for a slow, a normal and a good case.",
      "**Ask what would raise the rate.** The slow step is often a person who's only free on Thursdays.",
    ),
    table(
      ["Library shelves left: 18","Shelves a week","Weeks left"],
      [
        ["Slow","2","9"],
        ["Normal","3","6"],
        ["Good","4","about 4½"],
      ],
    ),

    h2("zero", "When the count is zero"),
    p(
      "If nothing is accepted after five weeks because \"it all finishes together\", keep the zero and **change the pieces**. Ask for one thin slice that works from start to finish: one customer, one parcel, one delivery.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "If the easy pieces get done first, the rate will drop. Look at which ones are left.",
      "One week isn't a rate. \"We'll know more in three weeks\" is a good sentence.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The training videos",
      brief: "A team is making 24 short training videos in 12 weeks. It’s the end of week 7. The lead reports 75% done, and AI projects an early finish in week 10. All 24 scripts are written. 9 videos have been approved by the trainers, at a steady 3 every two weeks. The remaining 15 have been filmed but not edited.",
      tasks: [
        "Work out the finish week from approved videos.",
        "Explain to the sponsor in two sentences why that differs from the AI’s date.",
        "Name one question that could raise the rate.",
      ],
      model: [
        "**Week 17.** 15 videos left at 1.5 a week is 10 more weeks, and week 7 plus 10 is week 17. That’s five weeks late.",
        "“75% describes scripts and filming. Trainers have approved 9 of 24, at three every two weeks, so at this rate we finish in week 17.”",
        "For example: “What does each video wait for between filming and approval?” If it’s one editor or one trainer, that’s where help counts.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Does it count as finished?",
      "A team is setting up 12 new shops (fictional). Finished means the shop manager has opened the doors and served a customer. Sort each report.",
      {
        kind: "classify",
        buckets: [
          { id: "yes", label: "Count it: 1" },
          { id: "no", label: "Don’t count it: 0" },
        ],
        items: [
          { text: "“Shop 4 is 95% there. Only the card machine is missing.”", bucket: "no", why: "No customer has been served. 95% still counts as zero." },
          { text: "“Shop 2 opened on Monday, and the manager sold the first coffee.”", bucket: "yes", why: "The person who uses it has used it." },
          { text: "“Shop 7 is painted, stocked and beautiful.”", bucket: "no", why: "It looks finished. Nobody has opened the doors yet." },
          { text: "“Shop 9 opened. The sign is still the wrong color.”", bucket: "yes", why: "It meets the definition: open, and serving customers. The sign goes on a separate list." },
          { text: "“The team that built Shop 5 says it works perfectly.”", bucket: "no", why: "The builders’ yes isn’t the manager’s yes." },
          { text: "“We’ve started work on all twelve shops.”", bucket: "no", why: "Started says nothing about finished." },
        ],
      },
      "Two of twelve. It’s a smaller number than you’d like, and you can plan with it.",
    ),

    h2("quiz", "Day 4 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 4; Day 5 then opens the next day."),
    passQuiz(
      4,
      {
        q: "A team has finished 10 of 40 units after five weeks, at a steady 2 a week. How many more weeks at that rate?",
        options: [
          "15",
          "5",
          "20",
          "10",
        ],
        answer: 0,
        why: "30 units are left, and 30 ÷ 2 is 15 weeks.",
      },
      {
        q: "Why can “80% done” be honest and still mislead you?",
        options: [
          "It describes how the work feels, and the hard parts come last",
          "People usually lie about progress",
          "AI changes the number",
          "80% is too precise",
        ],
        answer: 0,
        why: "Early work is quick and visible. Checking, fixing and sign-off hide in the last 20%.",
      },
      {
        q: "AI draws a smooth line through weekly percentages and predicts a finish date. How strong is that date?",
        options: [
          "No stronger than the guesses it was built from",
          "Strong, because it uses several weeks of data",
          "Strong, because the line is smooth",
          "Useless, because AI can’t do math",
        ],
        answer: 0,
        why: "Good math on soft numbers gives a soft answer.",
      },
      {
        q: "What belongs in a good definition of “finished”?",
        options: [
          "A yes from someone who’ll use the result",
          "A yes from the person who built it",
          "More than 90% of the work",
          "A date in the plan",
        ],
        answer: 0,
        why: "The builder can’t see the problems they’ve stopped noticing. A user can.",
      },
      {
        q: "After five weeks, nothing in an app project has been accepted, “because it all comes together at the end.” What do you ask for?",
        options: [
          "One thin slice that works from start to finish",
          "A percentage for each part",
          "More detail in the weekly report",
          "A longer schedule",
        ],
        answer: 0,
        why: "A thin slice can be tried and accepted, so you can count again, and surprises arrive earlier.",
      },
      {
        q: "Your rate has been high for four weeks. What could still make it drop?",
        options: [
          "The team did the easy pieces first",
          "The pieces are all the same size",
          "Users are accepting the work",
          "You’re counting every week",
        ],
        answer: 0,
        why: "Look at which pieces are left, not only how many.",
      },
    ),

    h2("today", "Use it today"),
    p("Find one percentage in your own project and replace it with a count of finished pieces, a weekly rate and a date."),
    ul(
      "The pieces are about the same size.",
      "“Finished” includes a yes from someone who’ll use it.",
      "You looked at which pieces are left, not only how many.",
    ),
    takeaways(
      "“80% done” tells you how people feel. Finished pieces tell you how much is left.",
      "Finished means someone who’ll use it said yes. There’s no half.",
      "Give AI counts, not percentages, and ask for a slow, normal and good case.",
      "Then ask the question that manages the project: what would raise the rate?",
    ),
  ],
};
