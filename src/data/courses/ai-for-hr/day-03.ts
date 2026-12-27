import type { CourseModule } from "../types";
import {
  h2,
  p,
  ul,
  ol,
  note,
  tip,
  warn,
  example,
  table,
  visual,
  passQuiz,
  takeaways,
  exercise,
  video,
} from "../blocks";

/**
 * Day 3 of AI for HR Practitioners, written from the approved lesson script
 * (the video's narration), so the page and the video say the same thing.
 * Leo, the candidates and Harbor Lane are fictional, and every score is made up.
 */
export const day03: CourseModule = {
  slug: "same-resume-new-score",
  number: 3,
  title: "Same resume, new score",
  summary:
    "Ask for an AI score three times, see how far it moves, and let the job decide when people tie.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 3 video: Same resume, new score",
      file: "day-03.mp4",
      minutes: 16,
      captions: "/videos/ai-for-hr/day-03.vtt",
      poster: "/videos/ai-for-hr/day-03-poster.jpg",
      credit:
        "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("two-points", "Two points behind"),
    p(
      "Leo (fictional) is hiring a training coordinator. He has six résumés and two interview slots, so he asks his approved chat tool to score each person out of 100. Grace gets 91 and takes the first slot. Tom gets 84 and Nora gets 82, so the second slot goes to Tom.",
    ),
    p(
      "Then his laptop restarts and the chat is gone. He asks again: same résumés, same question. This time Nora is five points ahead of Tom. He asks a third time, in a new chat, with only the order of the résumés shuffled. Now Mark is ahead.",
    ),
    table(
      ["Try", "Tom", "Nora", "Mark"],
      [
        ["1", "**84**", "82", "79"],
        ["2", "78", "**83**", "80"],
        ["3", "79", "77", "**81**"],
      ],
    ),
    p(
      "Three tries, three winners. Which try was right? There's no good answer. The tool can't tell these three people apart, and each time it wrote down a number anyway.",
    ),

    h2("why-it-moves", "Why the score moves"),
    p(
      "Ask a chat tool for a thank-you email twice and you get two different emails. Nobody is surprised: it writes a likely answer each time, not the one true answer. A score comes from the very same place. Small things can nudge it, like which résumé came first, how you worded the question, or what was said earlier in the chat. None of that is about Nora.",
    ),
    tip(
      "If a bathroom scale says 150 pounds and then 152, you don't think you gained two pounds. The scale wobbles, so you shrug at two and believe ten. Read an AI score the same way. But your weight is real, and **there's no true number hiding inside a résumé.** A score is closer to an opinion, written as a number.",
      "The bathroom scale",
    ),
    warn(
      "Leo wasn't being lazy. He was trying to be fair: a number doesn't know anyone, so the highest score feels like the honest choice. But if the winner changes each time you ask, **the winner is luck.**",
      "The trap: the number looks fairer than a person",
    ),

    h2("four-steps", "Four steps to read a score"),
    ol(
      "**Ask three times, on purpose.** Decide on three before you start. Use a new chat each time, because in the same chat the tool can see its last score and may simply agree with itself. Keep the wording the same and change the order of the résumés.",
      "**Write down the low and the high** for each person.",
      "**Compare the whole bar, not one number.** Do the bars overlap?",
      "**When the scores tie, let the job decide.**",
    ),
    table(
      ["Person", "Lowest", "Highest", "What it means"],
      [
        ["Grace", "88", "91", "**Clear yes:** her worst score beats everyone else's best"],
        ["Tom", "78", "84", "Tie"],
        ["Nora", "77", "83", "Tie"],
        ["Mark", "79", "81", "Tie"],
        ["Paul", "55", "61", "**Clear no**"],
        ["Jane", "44", "50", "**Clear no**"],
      ],
    ),
    p(
      "Tom's score can move six points, and the gap that nearly decided this was two. So Leo doesn't have a ranking from one to six. He has three groups: a clear yes, a tie and a clear no. That's less than the tool seemed to promise, but it's the part he can trust.",
    ),
    note(
      "The tool never tells you what it got wrong in the no pile, so open it and ask why it said no. Leo has only two to read. Paul has managed projects but never worked in training; Jane is a strong accountant, and this isn't an accounting job. Fair answers, and it took five minutes.",
      "Check the no pile",
    ),

    h2("job-decides", "Let the job decide"),
    p(
      "Asking a fourth time would only pick a new lucky winner. So Leo closes the tool and asks the manager: **what will this person do in the first month that would go badly if they'd never done it before?** Her answer is the Monday welcome session: twenty new people in a room, and the coordinator runs it alone.",
    ),
    p(
      "He writes that down **before** he opens the three résumés. If he read them first, he'd find a favorite, and then a reason to match. Tom has built online courses. Nora has booked rooms and tracked attendance. Mark has led a live session for new staff every week for two years. The slot goes to Mark.",
    ),
    example(
      "Grace and Mark both interview well, and Leo hires Grace. The work still mattered: the last slot went to someone for a reason. If Nora asks \"why not me?\", he doesn't have to say she was two points behind for about ten minutes. He can say the job runs a live session every Monday, and he chose someone who has done that. He writes it down, with the date.",
      "How it ends for Leo",
    ),
    p(
      "The same goes for any number a chat tool gives you about a person or a comment: a performance review rated from one to five, how unhappy a survey comment sounds, a ranking of four training companies. **If you asked again tomorrow, would you get the same number?** If you don't know, you don't know what the number means yet.",
    ),

    h2("your-turn", "Your turn: one slot left"),
    p(
      "An HR generalist (fictional) is hiring an office manager and has one interview slot left. An approved chat tool scores three résumés twice, in a different order each time. The company moves to a new building in May, and the office manager will run the move. Cho has run two office moves. Ana and Ben haven't run any.",
    ),
    table(
      ["Try", "Ana", "Ben", "Cho"],
      [
        ["1", "82", "79", "77"],
        ["2", "78", "81", "80"],
      ],
    ),
    exercise({
      title: "Who gets the slot?",
      brief: "Read the scores, decide who gets the slot, then open the answer.",
      tasks: [
        "Write the low and the high for each person. Do the bars overlap?",
        "Work out each person's average. Does it settle the question?",
        "Give the slot to one person.",
        "Write the one sentence you'd say if someone asked you why.",
      ],
      model: [
        "Ana runs from 78 to 82, Ben from 79 to 81 and Cho from 77 to 80. The bars overlap and the ranking changed, so it's a tie.",
        "No. Ana and Ben both average 80 and Cho averages 78.5. That's still a tie, and now it puts Cho last. Averaging two wobbly numbers gives you a tidier wobbly number.",
        "**Cho gets the slot.**",
        "\"The office manager will run our move in May, and Cho is the only one of the three who has run an office move.\"",
      ],
    }),

    h2("steady-not-right", "A harder one: the score that never moves"),
    p(
      "Same three people, same job, but now she uses a screening tool her company bought. She runs it five times, and the scores never move: Ana 84, Ben 80, Cho 76. Her manager says, \"Great, now we can trust it.\"",
    ),
    p(
      "He's half right. The gap isn't luck this time. But **steady isn't the same as right**: a clock that's ten minutes fast is very steady, and you'll still miss the train. Ask what it is scoring. The job description the tool was given lists supplies, budgets and front desk work. Nobody added the move in May, so Cho's best reason was invisible. She adds the move and runs all three again. You don't fix the person. You fix the rule.",
    ),

    h2("practice", "Practice: what does this score tell you?"),
    visual(
      "Harbor Lane's six scores",
      "Harbor Lane, a fictional hotel group, uses approved AI tools to score people and suppliers. Unless a line says otherwise, the tool was given everything the job needs, and each try was a new chat with the same question in a different order. Decide what to do with each result, then check.",
      {
        kind: "classify",
        buckets: [
          { id: "gap", label: "Real gap: use it" },
          { id: "tie", label: "Tie: a job reason decides" },
          { id: "check", label: "Fix what it's scoring" },
        ],
        items: [
          {
            text: "Three tries for a night manager. Priya runs from 80 to 85, and Dan from 78 to 84",
            bucket: "tie",
            why: "The bars sit almost on top of each other. Ask what the job needs in the first month, and let that choose.",
          },
          {
            text: "Three tries for a front desk role. Ines runs from 86 to 90, and Omar from 52 to 58",
            bucket: "gap",
            why: "Ines's worst score is far above Omar's best. The gap is big, and it stays big. Still open Omar's résumé and ask why the tool said no.",
          },
          {
            text: "A screening tool gives the same scores on all five runs. Its job description doesn't mention the night shifts the job needs",
            bucket: "check",
            why: "Steady isn't the same as right. The tool scored everyone for a job without night shifts. Add them, then run everyone again.",
          },
          {
            text: "Two tries for a housekeeping lead. Lena gets 84, then 79. Raj gets 80, then 81. Lena's average is one point higher",
            bucket: "tie",
            why: "The winner changed when they asked again. An average of two wobbly numbers is only a tidier wobbly number.",
          },
          {
            text: "Three tries at ranking four training companies. One never scores below 91, and no other ever scores above 74",
            bucket: "gap",
            why: "The bars never come close, so the order you asked in isn't choosing the winner.",
          },
          {
            text: "A tool rates performance reviews and never changes its mind. The rating guide it was given is last year's version",
            bucket: "check",
            why: "It is steadily scoring against the wrong guide. Give it this year's guide first, and have a person decide the final rating.",
          },
        ],
      },
      "Two real gaps, two ties that need a job reason, and two steady scores that were measuring the wrong thing.",
    ),

    h2("where-it-stops", "Where it stops"),
    ul(
      "**A score works** when the tool knows the whole job, the gap is big, and it stays big. Ninety against fifty, every time, tells you something.",
      "**It doesn't work as a tiebreaker**, and it isn't worth it for a handful of people. If you have three résumés, read three résumés.",
      "**Don't keep asking until your favorite wins.** That isn't a test. It's shopping.",
      "**Tools differ.** Some give the same score twice and some don't. Take five old résumés, run them twice in a tool your company has approved, and see what moves.",
    ),

    h2("quiz", "Day 3 quiz"),
    p(
      "Six questions. Answer at least **four** correctly to complete Day 3; Day 4 then opens the next day it's out.",
    ),
    passQuiz(
      4,
      {
        q: "You ask a chat tool to score the same résumé twice, with the same question. It says 84, then 78. What is the best explanation?",
        options: [
          "The tool writes a likely answer each time, so small things can move the number.",
          "The first score was a mistake and the second one corrected it.",
          "The tool learned more about the person between the two tries.",
          "The résumé must have been changed.",
        ],
        answer: 0,
        why: "A score is written the same way as an email: a likely answer, not the one true answer. The order of the résumés or the earlier chat can nudge it, and none of that is about the person.",
      },
      {
        q: "You want to find out how far a tool's scores wobble. How should you ask the second and third time?",
        options: [
          "In a new chat, with the same wording and the résumés in a different order",
          "In the same chat, with the same wording and the same order",
          "In a new chat, with a better-worded question each time",
          "In the same chat, asking the tool if it is sure",
        ],
        answer: 0,
        why: "A new chat stops the tool from agreeing with its last score. Keep the wording the same, since a different question should get a different answer. Change the order, because it shouldn't matter: if the scores move, that's wobble.",
      },
      {
        q: "After three tries, Sam runs from 85 to 89, Lee from 70 to 76, and Kim from 72 to 77. What can you say?",
        options: [
          "Sam is clearly ahead, and Lee and Kim are tied.",
          "The order is Sam, then Kim, then Lee.",
          "All three are tied, because every score moved.",
          "Nothing, because a score that moves is useless.",
        ],
        answer: 0,
        why: "Sam's worst score, 85, beats anyone else's best, 77. That gap is real. Lee's and Kim's bars overlap, so one point between them means nothing.",
      },
      {
        q: "Two people tie for the last interview slot. What should you do first?",
        options: [
          "Write down what the job needs in the first month, then open the two résumés.",
          "Read both résumés, pick the stronger one, then write down why.",
          "Average all the scores and take the higher one.",
          "Ask the tool once more, to break the tie.",
        ],
        answer: 0,
        why: "Write the need first. If you read the résumés first, you'll find a favorite and then a reason to match. Another try, or an average, only picks a new lucky winner.",
      },
      {
        q: "A screening tool gives exactly the same scores on every run. A colleague says that proves it can be trusted. What should you check first?",
        options: [
          "What it is scoring: does the job description it was given include everything the job needs?",
          "Whether it still gives the same scores after ten more runs.",
          "Whether the top person's score is above 80.",
          "Nothing. A score that never moves is right.",
        ],
        answer: 0,
        why: "Steady isn't the same as right, like a clock that's always ten minutes fast. If something important is missing from the job description, the tool leaves it out every single time.",
      },
      {
        q: "Which is a fair use of an AI score?",
        options: [
          "Separating people who score near 90 on every try from people who score near 50 on every try",
          "Choosing between an 84 and an 82",
          "Asking again until the person you prefer comes out on top",
          "Explaining to a candidate that they were turned down for being two points behind",
        ],
        answer: 0,
        why: "Use scores to split a clear yes from a clear no, when the tool knows the whole job. Use a job reason to choose between close ones, and to explain the choice.",
      },
    ),

    h2("this-week", "Your action this week"),
    p(
      "Think of one number an AI tool gives you in your own work: a score, a rating or a ranking. Ask for it again, in a new chat, with the same question and a different order. Write down the low and the high. If the winner changes, you have a tie, so write down what the job needs and let that decide.",
    ),
    ul(
      "You decided how many times to ask before you started.",
      "You used only a tool your organization has approved, and shared only what the task needs.",
      "You compared the whole bar, not one number.",
      "The reason for a close choice is about the job, and it's written down with the date.",
    ),
    takeaways(
      "If a gap disappears when you ask again, it was never really there.",
      "Ask three times: new chat, same wording, different order. Then compare the low and the high.",
      "Use scores to split a clear yes from a clear no. Use a job reason to choose between close ones.",
      "Steady isn't the same as right. Check what the tool is scoring.",
    ),
  ],
};
