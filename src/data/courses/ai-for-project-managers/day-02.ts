import type { CourseModule } from "../types";
import { h2, p, ul, ol, tip, warn, example, table, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 2 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day02: CourseModule = {
  slug: "risks-that-fit-any-project",
  number: 2,
  title: "Risks that fit any project",
  summary: "Turn a generic AI risk into one with a cause, an early sign and an owner.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 2 video: Risks that fit any project",
      file: "day-02.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-02.vtt",
      poster: "/videos/ai-for-project-managers/day-02-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("twenty", "Twenty risks, and time for one"),
    p(
      "You're moving a warehouse. AI gives you twenty risks, scored and colored. The top one is \"Key staff may leave.\" Number fourteen is \"Supplier delays may occur.\" You know that one supplier makes all the shelving, that it missed its last two dates, and that the move can't start without it. Your two key people have been here nine years and seem happy.",
    ),
    example(
      "Work on **number fourteen**, and write it so someone can act: \"The shelving supplier missed its last two dates. If it hasn't shipped by the agreed day, the move slips. The buyer calls every Friday. Backup: rent shelving.\"",
      "The answer",
    ),

    h2("why", "Why AI risks come out so broad"),
    p(
      "The tool writes what turns up most often across a huge number of projects. To appear in thousands of projects, a risk has to be broad, and broad is what makes it hard to use. The score has the same problem: it describes projects in general, not yours.",
    ),
    tip(
      "Read the risk out loud and ask: **who does something different on Monday?** If nobody can say, it's decoration.",
      "The Monday test",
    ),

    h2("parts", "The parts of a useful risk"),
    table(
      ["Part","Question","Omar's station project"],
      [
        ["Cause","What can you point to?","The gates and the payment machines have never been connected"],
        ["Sign","What would you see first, and by when?","No joint test booked by the tenth"],
        ["Person","Who acts?","Grace checks both companies every Tuesday"],
        ["Backup","What if it happens anyway?","Staff check tickets by hand in week one"],
      ],
    ),

    h2("steps", "Three steps"),
    ol(
      "**Give the tool your facts.** Ask it to use only those, and to name the cause, the first sign and who could act.",
      "**Finish the sentence yourself.** Replace \"the technical team\" with one person, and ask them before you write the name.",
      "**Keep it short.** Write about five this way. Put the rest on a page called \"Not now\", and check the five signs every Friday.",
    ),
    warn(
      "Scoring, coloring and filing twenty risks feels like control. If nobody's work changes, nothing has been handled.",
      "The trap",
    ),

    h2("cannot-stop", "Risks you can't stop"),
    p(
      "A useful risk doesn't have to be one you can prevent. It has to be one where **knowing early lets you do something**. A storm on opening day has a sign (the forecast three days before) and a choice (a backup weekend, agreed now). With no sign and no choice, it's a worry: tell your sponsor, but don't list it as handled.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The hospital phone system",
      brief: "A hospital (fictional) is replacing its phone system in six weeks. AI’s top risk is “User adoption may be low.” Lower down is “Integration issues may arise.” You know that the new phones must connect to the nurse-call buttons, that the button maker’s engineer is on site only on the first Monday of each month, and that no test has been booked. Staff have asked for the new phones for two years.",
      tasks: [
        "Choose the risk to work on, and say which facts point to it.",
        "Write it with a cause, a sign with a date, a person and a backup.",
        "Say what you’d do with “User adoption may be low.”",
      ],
      model: [
        "**“Integration issues may arise.”** The phones must connect to the nurse-call buttons, the only engineer comes one day a month, and no test is booked.",
        "“The new phones have never been connected to the nurse-call buttons. If the button maker’s engineer isn’t booked for next month’s first Monday by the end of this week, we lose a month. The phone lead books it and confirms every Friday. Backup: keep the old phones running on the wards.” Your names and dates can differ, but all four parts should be there.",
        "Move it to “Not now.” Staff have asked for these phones for two years, so nothing points to it today.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Would anyone act on it?",
      "Six lines from a risk list for an office move (fictional). Decide what each one is, then check.",
      {
        kind: "classify",
        buckets: [
          { id: "ready", label: "Ready to use" },
          { id: "finish", label: "Real, but unfinished" },
          { id: "broad", label: "Fits any project" },
        ],
        items: [
          { text: "Costs may be higher than expected.", bucket: "broad", why: "No cause, no sign and nobody to act. It’s true of every project." },
          { text: "The lift can carry 400 kg and the server rack weighs 520. If the crane isn’t booked by the 5th, Lena books the backup firm.", bucket: "ready", why: "A cause you can point to, a sign with a date, a person and a backup." },
          { text: "The new lease isn’t signed yet, and the old one ends on June 30.", bucket: "finish", why: "The cause is real and specific. It still needs a sign with a date, and a person." },
          { text: "Communication problems may affect the project.", bucket: "broad", why: "You could paste this into any plan. Nobody would do anything different on Monday." },
          { text: "The internet provider quoted ten weeks, and we have eleven. Raj checks the order every Tuesday, and we’ve reserved mobile routers.", bucket: "ready", why: "Tight timing is the cause, the weekly check catches the sign, and Raj has a backup." },
          { text: "Two of the five movers we asked haven’t replied.", bucket: "finish", why: "It’s a real fact about this project. Say by when you need an answer, who chases it, and what happens then." },
        ],
      },
      "Broad lines leave the short list. Unfinished ones are worth ten more minutes.",
    ),

    h2("quiz", "Day 2 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 2; Day 3 then opens the next day."),
    passQuiz(
      4,
      {
        q: "What makes a risk on your list useful?",
        options: [
          "It names a cause you can point to, a sign to watch for and a person who acts",
          "It has a score and a color that everyone agreed on",
          "It also appears on most other projects’ lists",
          "It’s worded broadly, so it covers every case",
        ],
        answer: 0,
        why: "Without a cause, a sign and a person, nobody can act on it or tell when it has started.",
      },
      {
        q: "AI ranks “Key staff may leave” first and “Supplier delays may occur” fourteenth. Your only supplier has missed two dates. Why is the ranking wrong for you?",
        options: [
          "The score comes from projects in general, not from your facts",
          "The tool sorts its lists at random",
          "Staff leaving is never a serious risk",
          "Suppliers always matter more than people",
        ],
        answer: 0,
        why: "The tool never saw your supplier’s dates. It ranked what turns up most often elsewhere.",
      },
      {
        q: "Which question tests a risk fastest?",
        options: [
          "Who does something different on Monday?",
          "Is it red, yellow or green?",
          "Would another project manager agree with it?",
          "Is it in the top ten?",
        ],
        answer: 0,
        why: "If nobody’s work changes, the risk is decoration, however well it’s scored.",
      },
      {
        q: "The tool suggests “the technical team” as the owner of a risk. What do you do?",
        options: [
          "Choose one person and ask them before you write the name",
          "Keep it, because the whole team can help",
          "Write your own name on every risk",
          "Remove the risk, because it has no owner",
        ],
        answer: 0,
        why: "A group doesn’t pick up the phone. And a name nobody agreed to is only decoration.",
      },
      {
        q: "A storm could close your site on opening day. You can’t prevent it. Does it belong on the short list?",
        options: [
          "Yes, if there’s an early sign and a choice you can still make",
          "No, because you can’t control the weather",
          "Yes, but only with the highest score",
          "No, because storms are too rare to plan for",
        ],
        answer: 0,
        why: "Knowing early lets you act: check the forecast three days before, and agree on a backup date now.",
      },
      {
        q: "Your insurer requires a full risk register, and you’ve written five strong risks. What now?",
        options: [
          "Keep the full register, and work actively on your five",
          "Send the insurer only the five",
          "Rewrite every line of the register the same way this week",
          "Drop the five and go back to the full list",
        ],
        answer: 0,
        why: "The short list goes on top of a required list. It never replaces it, above all for safety.",
      },
    ),

    h2("today", "Use it today"),
    p("Take one line from a real risk list that would fit any project, and rewrite it with a cause, a sign with a date, and a person."),
    ul(
      "The cause is something you can point to today.",
      "The sign has a day on it.",
      "The person said yes before you wrote the name.",
    ),
    takeaways(
      "A risk that would fit any project won’t protect yours.",
      "Write the cause, the first sign with a date, and the person who acts.",
      "Give the tool your facts first. Its scores describe other projects.",
      "Five risks that someone watches are worth more than twenty with colors.",
    ),
  ],
};
