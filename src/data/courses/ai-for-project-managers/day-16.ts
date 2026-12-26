import type { CourseModule } from "../types";
import { h2, p, ul, ol, tip, warn, example, table, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 16 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day16: CourseModule = {
  slug: "ten-thousand-under",
  number: 16,
  title: "Ten thousand under",
  summary: "Compare the money spent with the work finished, not with the calendar.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 16 video: Ten thousand under",
      file: "day-16.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-16.vtt",
      poster: "/videos/ai-for-project-managers/day-16-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("green", "Ten thousand under plan"),
    p(
      "You're halfway through a $200,000 office refit of 40 similar rooms.",
    ),
    table(
      ["By today","Planned","Real"],
      [
        ["Money spent","$100,000","$90,000"],
        ["Rooms finished","20","14"],
      ],
    ),
    p(
      "The AI dashboard says: \"Budget: green. $10,000 under plan.\"",
    ),
    example(
      "**Report red.** At $5,000 a room, 14 rooms should have cost $70,000, and they cost $90,000. That's about $6,430 a room, and 40 rooms at that rate come to about **$257,000**. The refit is late and over budget at the same time.",
      "The answer",
    ),

    h2("why", "Money follows work"),
    p(
      "You pay for a floor after it's laid. When work slows down, so do the bills, and delay looks like saving. The dashboard compared money with the calendar, because nobody had connected the list of rooms.",
    ),
    warn(
      "\"$10,000 over\" gets a meeting. \"$10,000 under\" gets a \"well done\". Ask \"why?\" both times.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Price the finished work.** Finished pieces × their planned cost = the value of what you've finished.",
      "**Compare it both ways.** Value below the plan means you're late. Value below the money spent means you're over budget.",
      "**Look at the finish.** Real cost per piece × all pieces. Then ask what makes each one more expensive, while there are plenty left.",
    ),
    tip(
      "Send the finished count every week with the spending. Then the tool can compare all three.",
      "Give it to AI",
    ),

    h2("red", "When red is good news"),
    p(
      "$38,000 spent instead of $30,000 looks bad. But if the team has finished 80 doors instead of 60, that's $40,000 of work for $38,000. Don't stop. Just warn finance that the bills are coming earlier.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "If pieces differ, use each one's planned cost instead of a count.",
      "Bills that come early or late can distort the picture.",
      "Early pieces are often slow. Treat the finish number as a reason to talk.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The bus shelters",
      brief: "A city is replacing 50 bus shelters for $150,000, so each was planned at $3,000. After three months, the plan was 30 shelters and $90,000. The team has finished 20 shelters and spent $76,000. AI writes: “Spending is $14,000 below plan. Good cost control.”",
      tasks: [
        "What’s the value of the finished work?",
        "Is the project late, over budget, or both?",
        "What will all 50 shelters cost at this rate?",
        "Rewrite the AI’s line.",
      ],
      model: [
        "20 × $3,000 is **$60,000**.",
        "**Both.** $60,000 is below the planned $90,000, so it’s late. It’s also below the $76,000 spent, so it’s over budget.",
        "$76,000 ÷ 20 is $3,800 a shelter. 50 × $3,800 is **$190,000**, which is $40,000 over.",
        "“We’ve finished 20 of the 30 shelters planned by now. Each one costs $3,800 instead of $3,000. At this rate, the project will cost about $190,000.”",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "What’s really going on?",
      "Each project planned $50,000 and 10 (fictional) playgrounds by today, so $5,000 each. Read what really happened.",
      {
        kind: "classify",
        buckets: [
          { id: "good", label: "In good shape" },
          { id: "late", label: "Late, but on cost" },
          { id: "over", label: "Costs more than planned" },
        ],
        items: [
          { text: "Spent $40,000. Finished 8.", bucket: "late", why: "8 are worth $40,000, so the cost is right, but it’s 2 behind." },
          { text: "Spent $58,000. Finished 12.", bucket: "good", why: "12 are worth $60,000. Ahead, and slightly cheaper." },
          { text: "Spent $45,000. Finished 7.", bucket: "over", why: "7 are worth $35,000. It’s late as well, though the dashboard shows $5,000 under." },
          { text: "Spent $50,000. Finished 10.", bucket: "good", why: "Exactly on plan, and this time it’s true." },
          { text: "Spent $50,000. Finished 8.", bucket: "over", why: "Spending is “on plan”, but the work is worth $40,000." },
          { text: "Spent $30,000. Finished 6.", bucket: "late", why: "The cost per playground is right. $20,000 “under” is just work that hasn’t happened." },
        ],
      },
      "The money alone can’t tell you. Ask what it bought.",
    ),

    h2("quiz", "Day 16 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 16; Day 17 then opens the next day."),
    passQuiz(
      4,
      {
        q: "A project planned 10 units and $20,000 by now. It has finished 6 and spent $15,000. What’s true?",
        options: [
          "It’s late and over budget",
          "It’s $5,000 under budget",
          "It’s late, but cheap",
          "It’s on plan",
        ],
        answer: 0,
        why: "6 units at $2,000 are worth $12,000. That’s below the plan and below the $15,000 spent.",
      },
      {
        q: "Why can a late project look under budget?",
        options: [
          "Work that hasn’t happened hasn’t been billed",
          "Late projects get discounts",
          "The budget grows with time",
          "AI rounds the numbers down",
        ],
        answer: 0,
        why: "Money follows work. The bills still come later.",
      },
      {
        q: "Which three numbers belong together in a report?",
        options: [
          "Work planned, work finished, money spent",
          "Money planned, money spent, days left",
          "Team size, hours, money spent",
          "Start date, end date, budget",
        ],
        answer: 0,
        why: "Without the finished work, you can’t tell saving from delay.",
      },
      {
        q: "You’ve finished 25 of 100 units and spent $30,000. The budget is $100,000. What will it cost at this rate?",
        options: [
          "$120,000",
          "$100,000",
          "$75,000",
          "$130,000",
        ],
        answer: 0,
        why: "$30,000 ÷ 25 is $1,200 a unit, and 100 units make $120,000.",
      },
      {
        q: "A dashboard shows $8,000 over plan. What do you ask first?",
        options: [
          "How much work is finished",
          "Who spent the money",
          "How to stop the spending",
          "Whether the budget can be raised",
        ],
        answer: 0,
        why: "If the team is ahead, the extra spending may be good news.",
      },
      {
        q: "When is counting finished pieces misleading?",
        options: [
          "When the pieces are very different in size",
          "When there are more than 50",
          "When the team is new",
          "When AI does the counting",
        ],
        answer: 0,
        why: "One lobby may equal ten rooms. Use the planned cost of each piece instead.",
      },
    ),

    h2("today", "Use it today"),
    p("Take your last budget report, and add the number that’s missing: the value of the work that’s finished."),
    ul(
      "You used finished pieces, not started ones.",
      "You compared the value with the plan and with the money.",
      "You know what the whole project costs at today’s rate.",
    ),
    takeaways(
      "Spending less than planned can mean that the work didn’t happen.",
      "Report three numbers together: work planned, work finished and money spent.",
      "Value below the plan is late. Value below the money is over budget.",
      "Ask “why?” about good numbers, too.",
    ),
  ],
};
