import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 5 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day05: CourseModule = {
  slug: "whoever-speaks-first",
  number: 5,
  title: "Whoever speaks first",
  summary: "Collect estimates so that the AI’s number can’t shape your team’s.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 5 video: Whoever speaks first",
      file: "day-05.mp4",
      minutes: 9,
      captions: "/videos/ai-for-project-managers/day-05.vtt",
      poster: "/videos/ai-for-project-managers/day-05-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("four", "Four estimates, two views"),
    p(
      "You need to move 300 customer accounts. AI says 12 days, and you put that in the invite. Three engineers say 11, 12 and 13. Dana, who never saw the invite and ran the last move, says 25, because every account had handmade settings.",
    ),
    example(
      "**Don't plan with 12 yet.** You have two views, not four: the AI's and Dana's. Test her reason: open ten accounts today and count the handmade settings. Then have everyone estimate again, in writing, before anyone talks. The average, about 15, still leans on the number you planted.",
      "The answer",
    ),

    h2("why", "Why the first number pulls"),
    p(
      "When people see a number before thinking for themselves, they start from it, adjust a little and stop too early. This is called **anchoring**. Nobody feels it happen, and people honestly believe the number is their own.",
    ),
    warn(
      "You share the AI's number to save time, and everyone lands close to it. It looks like four sources agree. It's one source and three echoes.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Silent and in writing.** Keep the AI's number to yourself. Ask each person to reply only to you, with a number and the one thing that worries them most.",
      "**Ask the odd one first.** \"What do you know that the rest of us might not?\" A strange number often has a fact behind it.",
      "**Again, then the AI.** Share the facts, not the numbers, and go around once more. Open the AI's number last, and ask it what it might be missing.",
    ),

    h2("boss", "When the anchor is a person"),
    p(
      "A director's \"about ten days, no pressure\" pulls harder than an AI's number, and you can't erase it. Stop asking for the total. **Ask for the pieces**: how many a night, how long the last one took, what went wrong. Then do the math in front of everyone.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "For a small or familiar job, ask one person or use your own records.",
      "Answering alone doesn't make people right. Four people can miss the same thing, so always ask for the worry too.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "Forty kitchens",
      brief: "You need an estimate for refitting 40 hotel kitchens. You told the group chat, “AI thinks 60 days, what do you all think?” The answers: 58, 60, 62 and 65. Then a supplier who wasn’t in the chat mentions that ovens arrive five at a time, every two weeks.",
      tasks: [
        "How many separate views do you have about the total?",
        "What does the supplier’s fact tell you?",
        "You can’t take the 60 back. Write three questions that get you a better estimate.",
      ],
      model: [
        "**One**, the AI’s, plus four answers that started from it. The supplier gives you a fact, not an estimate.",
        "40 kitchens at 5 every two weeks is 8 deliveries. If the first arrives on day one, the last arrives 14 weeks later, about 98 days. So 60 days can’t work unless deliveries change.",
        "Ask for pieces, not totals: “How long did the last kitchen take you, from oven to sign-off?” “How many can your crew do at the same time?” “What went wrong on the last one?”",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Its own view, or an echo?",
      "You’re estimating a data cleanup. AI said 20 days. Sort each answer by how much it can tell you.",
      {
        kind: "classify",
        buckets: [
          { id: "own", label: "A separate view" },
          { id: "echo", label: "May be an echo" },
        ],
        items: [
          { text: "“I saw the 20 in your message. I’d say 21.”", bucket: "echo", why: "The number came first, and the answer sits right beside it." },
          { text: "“I haven’t seen any number. I cleaned a file like this in March, and it took 34 days.”", bucket: "own", why: "It comes from a real job, and no number came before it." },
          { text: "“Everyone else said about 20, so 20 sounds right.”", bucket: "echo", why: "That’s the group’s number, not a new one." },
          { text: "“We get two hours a day on that system. That’s the limit.”", bucket: "own", why: "It’s a fact about the work. No total can bend it." },
          { text: "A second AI tool, asked: “Is 20 days about right?”", bucket: "echo", why: "The question carries the anchor. Ask it for its own estimate, without your number." },
          { text: "A written answer that arrived before you shared anything: “15. I’m worried about duplicates.”", bucket: "own", why: "Alone, in writing, and with a worry you can check." },
        ],
      },
      "What counts is what each person saw before they answered.",
    ),

    h2("quiz", "Day 5 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 5; Day 6 then opens the next day."),
    passQuiz(
      4,
      {
        q: "You share an AI estimate of 30 days, and three people answer 28, 30 and 33. How much does their agreement prove?",
        options: [
          "Very little, because they all started from the same number",
          "A lot, because three experts agree",
          "That the AI was right",
          "That the job is easy to estimate",
        ],
        answer: 0,
        why: "It’s one source with three echoes. If 30 is wrong, they’re all wrong together.",
      },
      {
        q: "What’s the best way to use an AI estimate with a team?",
        options: [
          "Keep it to yourself until everyone has answered in writing",
          "Put it in the invite to save time",
          "Read it out at the start of the meeting",
          "Average it with the team’s numbers before you talk",
        ],
        answer: 0,
        why: "Once people have seen a number, they can’t unsee it. Open the AI’s last, and ask it to explain the gap.",
      },
      {
        q: "One estimate is twice as high as the others. What do you ask that person?",
        options: [
          "“What do you know that the rest of us might not?”",
          "“Why are you being so careful?”",
          "“Can you come closer to the others?”",
          "“Are you sure you understood the job?”",
        ],
        answer: 0,
        why: "An odd number often has a fact behind it. This question asks for the fact, not a defense.",
      },
      {
        q: "Four people see your number, then you average their answers. What’s wrong with that?",
        options: [
          "The average still leans on the number you planted",
          "Averages are always wrong",
          "Four people is too few",
          "You should use the lowest answer",
        ],
        answer: 0,
        why: "Averaging only helps when the views are separate.",
      },
      {
        q: "A director has already said “about ten days” in front of the team. How do you get useful numbers now?",
        options: [
          "Ask for facts the ten doesn’t answer, then do the math yourself",
          "Ask everyone to forget what they heard",
          "Ask for estimates in writing, and trust them",
          "Use the ten, because it comes from the top",
        ],
        answer: 0,
        why: "You can’t erase an anchor. Facts from memory, like how long the last one took, are hard to bend.",
      },
      {
        q: "When is silent, written estimating not worth the effort?",
        options: [
          "When the job is small, or your own records already show how long it takes",
          "When people disagree",
          "When there’s an AI tool available",
          "When the deadline is important",
        ],
        answer: 0,
        why: "Your own records beat anyone’s guess. For a one-day job, just ask.",
      },
    ),

    h2("today", "Use it today"),
    p("Take one estimate you need this week, and collect three answers alone and in writing before anyone sees a number."),
    ul(
      "You didn’t share the AI’s number, or yours.",
      "Each answer came with one worry.",
      "You talked to the odd one first.",
    ),
    takeaways(
      "Whoever speaks first shapes every number after it, and nobody feels it happen.",
      "Collect answers alone, in writing, with one worry each.",
      "Start with the number that doesn’t fit.",
      "Open the AI’s number last, and ask it to explain the difference.",
    ),
  ],
};
