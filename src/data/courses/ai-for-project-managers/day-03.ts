import type { CourseModule } from "../types";
import { h2, p, ul, ol, tip, warn, example, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 3 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day03: CourseModule = {
  slug: "said-once-quietly",
  number: 3,
  title: "Said once, quietly",
  summary: "Find the weak warning signs that an AI status summary leaves out.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 3 video: Said once, quietly",
      file: "day-03.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-03.vtt",
      poster: "/videos/ai-for-project-managers/day-03-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("four-lines", "Four true lines"),
    p(
      "Five leads report on a payroll rollout. AI sums it up: \"Build on track, testing 70% complete, training ready, strong team spirit.\" In the raw notes, the data lead wrote: \"Still waiting on legal about the old records, should be fine.\" The same line was there two weeks ago, and the last test round, which needs those records, starts in nine days.",
    ),
    example(
      "Don't send it yet. **Call legal and get a date**, then add one line: \"Old records are waiting on legal. We need an answer by Thursday, or the last test round moves.\"",
      "The answer",
    ),

    h2("why", "Why the warning disappears"),
    p(
      "A summary has to pick. It tends to keep what comes up often and what sounds sure. A warning is usually said once, politely and slightly off topic, so it's the first thing cut. How often something is said tells you how many people it touches. **It doesn't tell you how much it can hurt.**",
    ),
    warn(
      "Every line you check is true, so you trust the page and skip the notes. But \"Is what's here true?\" is a different question from \"What isn't here?\" A missing line leaves no gap.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Ask a second question.** \"Go back to the raw notes. List anything that's waiting, unclear or repeated from last time. Quote the exact words, and say who wrote them.\"",
      "**Ask what each one holds up.** What can't start until this is sorted out? Work on those first.",
      "**Trade the hope for a date.** Ask \"When did they last answer you, and what did they say?\" instead of \"Is it going to be okay?\"",
    ),
    tip(
      "\"Hopefully\", \"should be\", \"nearly\", \"just waiting on\". People can be vague about the future. They're usually clear about last Tuesday.",
      "Soft words to listen for",
    ),

    h2("silence", "When nobody wrote anything"),
    p(
      "The tool can find a quiet sentence. It can't find a sentence that nobody wrote. Ask everyone for one line a week, even \"nothing's changed\", then give the tool the list of names and ask **who's missing**.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "Some people simply write softly. Don't chase every phrase, and thank people who raise small things, or they'll stop.",
      "With two or three short notes, skip the tool and read them. You'll hear the tone as well.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The museum tickets",
      brief: "AI sums up four updates on a new ticket system for a museum (fictional): “Website ready. Staff trained. Printers delivered. Team confident.” The raw notes also say: “Card machine contract is with finance, probably this week” (the same words as last week), and “Not sure the group-booking page is needed.” The card machines take ten days to arrive after signing. Opening is in fifteen days. The person in charge of door scanners sent nothing.",
      tasks: [
        "Which line do you act on first, and why?",
        "Write the question you ask, and to whom.",
        "Write the line you add to the summary.",
        "What do you do about the door scanners?",
      ],
      model: [
        "**The card machine contract.** It’s repeated from last week, and it holds up the machines. Ten days of delivery in a fifteen-day window leaves five days to sign.",
        "To the person who wrote it: “When did finance last answer you, and what did they say?” Then ask finance for the day they’ll sign.",
        "“Card machine contract is waiting on finance. It has to be signed within five days, or we open without card payment.”",
        "Call that person today. No note isn’t good news. It’s no news. The group-booking page can wait for the normal meeting.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Call today, or let it wait?",
      "Seven lines from raw project notes for a clinic opening in three weeks (fictional). Decide what each one needs.",
      {
        kind: "classify",
        buckets: [
          { id: "today", label: "Act today" },
          { id: "wait", label: "Normal meeting" },
        ],
        items: [
          { text: "“Still hoping to hear from the lab about the test machines.” (third week in a row)", bucket: "today", why: "It’s repeated, it’s a hope, and the clinic can’t open without the machines." },
          { text: "“We talked a lot about the waiting room colors.”", bucket: "wait", why: "Mentioned a lot, but nothing is stuck behind it." },
          { text: "“The nurse schedule is nearly there, just waiting on two people.”", bucket: "today", why: "“Nearly” and “just waiting”: ask who the two people are, and when they last answered. Opening needs the schedule." },
          { text: "“Parking signs might be a bit small.”", bucket: "wait", why: "It’s real, but no other work depends on it." },
          { text: "No note at all from the person who handles the license", bucket: "today", why: "Silence on something the clinic can’t open without. Call." },
          { text: "“The coffee machine is great, everyone loves it!”", bucket: "wait", why: "A cheerful line that holds up nothing." },
          { text: "“I think someone else is booking the fire inspection?”", bucket: "today", why: "It’s unclear who has it, and opening depends on it. An unowned task doesn’t get done." },
        ],
      },
      "Loud or quiet doesn’t matter. What’s standing behind it does.",
    ),

    h2("quiz", "Day 3 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 3; Day 4 then opens the next day."),
    passQuiz(
      4,
      {
        q: "An AI summary of project notes is true in every line. What should you still check?",
        options: [
          "What’s waiting, unclear or repeated in the raw notes",
          "That each line is short enough",
          "That each line is true, a second time",
          "That the summary sounds positive",
        ],
        answer: 0,
        why: "Checking true lines can’t show you a missing one. Go back to the notes with a second question.",
      },
      {
        q: "Why does a warning often disappear from a summary?",
        options: [
          "It’s said once, politely and a little off topic",
          "AI tools are built to hide bad news",
          "Warnings are usually wrong",
          "It’s always too long to include",
        ],
        answer: 0,
        why: "A summary keeps what’s common and confident. A quiet warning is neither.",
      },
      {
        q: "A team lead says, “The permit should be fine.” Which question gets you the most?",
        options: [
          "When did they last answer you, and what did they say?",
          "Are you sure it’ll be fine?",
          "Can you send me a longer update?",
          "On a scale of one to ten, how confident are you?",
        ],
        answer: 0,
        why: "It asks for the last thing that really happened. The other questions invite another hope.",
      },
      {
        q: "The tool gives you seven quotes that sound uncertain. Which do you pick up first?",
        options: [
          "The ones that other work can’t start without",
          "The ones with the most worried tone",
          "The ones from the most senior people",
          "All seven, in the order they arrived",
        ],
        answer: 0,
        why: "Tone varies from person to person. What’s stuck behind a line shows how much it can hurt.",
      },
      {
        q: "You ask, “What’s waiting or unclear?” and the tool answers, “Nothing.” One person sent no notes. What’s true?",
        options: [
          "The tool can’t report on a note that nobody wrote, so you call that person",
          "Nothing is wrong, because the tool checked",
          "The tool made a mistake and should be replaced",
          "That person must be finished with their work",
        ],
        answer: 0,
        why: "Silence can mean “nothing to report” or “something’s wrong.” From the outside they look the same.",
      },
      {
        q: "Your team often writes “should be fine.” What happens if you challenge everyone, every time?",
        options: [
          "People stop writing it, and you lose the signal",
          "The notes get more accurate",
          "The AI learns to ignore the phrase",
          "Nothing changes",
        ],
        answer: 0,
        why: "Thank people for small flags, and only chase the ones that other work depends on.",
      },
    ),

    h2("today", "Use it today"),
    p("Take your last AI status summary and the notes it came from. Ask the second question, and turn one hope into a date."),
    ul(
      "You have the exact words, and who wrote them.",
      "You picked the line that other work is waiting for.",
      "You checked whether anyone’s note is missing.",
    ),
    takeaways(
      "A summary keeps what people repeat. The news that matters most is often said once, quietly.",
      "Always ask a second question: what’s waiting, unclear or repeated from last time?",
      "Work first on whatever other work is standing behind.",
      "No note isn’t good news. Ask who’s missing.",
    ),
  ],
};
