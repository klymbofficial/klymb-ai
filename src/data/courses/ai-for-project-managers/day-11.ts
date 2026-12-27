import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 11 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day11: CourseModule = {
  slug: "why-we-said-no",
  number: 11,
  title: "Why we said no",
  summary: "Record a decision so that a newcomer can tell whether it still holds.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 11 video: Why we said no",
      file: "day-11.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-11.vtt",
      poster: "/videos/ai-for-project-managers/day-11-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("log", "\"Agreed: two-stage launch\""),
    p(
      "In March, a team chose to launch a stock system in two stages. In June, a new director asks why you don't launch everywhere at once and save six weeks. The old transcript says the only scanner supplier could deliver just half the scanners before August. You call, and that's still true.",
    ),
    example(
      "**No meeting needed.** The reason still holds, so the decision does too. The record should have said: \"Two stages. We rejected a single launch, because only half the scanners arrive before August. Look again if the supplier's date moves.\"",
      "The answer",
    ),

    h2("why", "Why the choice is the least useful part"),
    p(
      "Everyone can see what you chose, because it's in the plan. Nobody can see the option you turned down, or why. To a newcomer it looks like a fresh idea.",
    ),
    warn(
      "AI's line is short and correct, so you file it. Months later it can't answer a single \"why\", and you hold the same meeting again.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Ask for four lines:** what we chose, what we turned down, why, and what would change our mind.",
      "**Ask the last one in the room.** \"What would make us change this?\" Get a number if you can. If nobody said it, the tool shouldn't invent it.",
      "**Later, check the reason, not the choice.** Read out the reason and ask, \"Is that still true?\"",
    ),

    h2("embarrassing", "When you don't want to write the reason"),
    p(
      "If the real reason is unfair or thin, don't tidy it up. \"Quality concerns\" is a lie the first question will expose. Go back and find a reason you could read out loud, or change the decision.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "Use four lines only where a real option was turned down and changing course would be costly.",
      "Keep it short, or nobody will find the reason.",
      "A good record doesn't make you right. It lets people check.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The online training",
      brief: "In January, a team chose online training over classroom training for 300 nurses. AI logged: “Agreed: online training.” In the transcript, someone says, “We can’t get 300 nurses into a room. The big hall is closed for repairs until May.” It’s now June. A new head nurse asks for classroom training.",
      tasks: [
        "Write the record that January should have had.",
        "Does the decision still hold in June?",
        "What do you do next?",
      ],
      model: [
        "“Online training. We rejected classroom training, because the big hall is closed until May and nothing else fits 300 people. Look again when the hall opens.”",
        "**Not by itself.** The reason was the hall, and the repairs were due to end in May. Check whether it has opened.",
        "If the hall is open, look at it again, including what’s changed since: how many nurses have already finished online, and what a switch would cost. The new head nurse asked the right question.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Does the decision still hold?",
      "Each record has a reason. Read today’s news, and decide.",
      {
        kind: "classify",
        buckets: [
          { id: "holds", label: "It holds" },
          { id: "again", label: "Look again" },
        ],
        items: [
          { text: "“No night work, because the hotel next door has guests.” Today: the hotel is still open.", bucket: "holds", why: "The reason is still there." },
          { text: "“We chose the smaller truck, because the bridge couldn’t carry the big one.” Today: the new bridge has opened.", bucket: "again", why: "The reason is gone. The choice may still be right, but it needs a new look." },
          { text: "“English only, because all the users are in London.” Today: a team in Madrid is joining.", bucket: "again", why: "The fact behind it has changed." },
          { text: "“We rejected supplier B, because they can’t deliver on Sundays.” Today: a new manager likes supplier B’s logo.", bucket: "holds", why: "Nothing about Sundays has changed." },
          { text: "“Paper forms, because there’s no signal in the basement. Look again if that’s fixed.” Today: it was fixed last week.", bucket: "again", why: "The record itself told you when to reopen it." },
          { text: "“Two stages, because only half the scanners arrive before August.” Today: someone new asks why, and the supplier’s date is the same.", bucket: "holds", why: "A new question isn’t a new fact." },
        ],
      },
      "A decision holds as long as its reason does.",
    ),

    h2("quiz", "Day 11 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 11; Day 12 then opens the next day."),
    passQuiz(
      4,
      {
        q: "Which part of a decision record helps a newcomer the most?",
        options: [
          "The reason, and the option you turned down",
          "The choice",
          "The date of the meeting",
          "The names of the people who voted",
        ],
        answer: 0,
        why: "The choice is already visible in the plan. The rejected option and the reason aren’t.",
      },
      {
        q: "A new manager asks why you don’t use a cheaper supplier. What do you do first?",
        options: [
          "Read out the recorded reason, and check if it’s still true",
          "Call a meeting to compare suppliers again",
          "Explain that it’s already decided",
          "Switch, because it’s cheaper",
        ],
        answer: 0,
        why: "If the reason still holds, so does the decision. If it doesn’t, look again.",
      },
      {
        q: "Your note-taker fills in “what would change our mind,” but nobody discussed it. What do you do?",
        options: [
          "Remove it, and ask the team",
          "Keep it, because it sounds right",
          "Ask a second AI to confirm it",
          "Leave the line out from now on",
        ],
        answer: 0,
        why: "That line only works if the team really agreed on it.",
      },
      {
        q: "Which is the best last line for a record?",
        options: [
          "“Look again if the price rises more than 20%.”",
          "“This decision is final.”",
          "“We may review this in the future.”",
          "“Ask Ravi for details.”",
        ],
        answer: 0,
        why: "It names a clear event. People know when to reopen the decision, and when to leave it.",
      },
      {
        q: "The real reason for a choice is embarrassing. What does that tell you?",
        options: [
          "You may not have a good reason yet, so look at the decision again",
          "You should use softer words",
          "You should leave the reason out",
          "Only the choice should be shared",
        ],
        answer: 0,
        why: "Softening it makes the record untrue. Find a reason you could read out loud.",
      },
      {
        q: "Which decision deserves the full four lines?",
        options: [
          "Choosing a main supplier for two years",
          "The color of the folders",
          "Where to have lunch",
          "The time of tomorrow’s call",
        ],
        answer: 0,
        why: "Use it where a real option was turned down and changing your mind would cost a lot.",
      },
    ),

    h2("today", "Use it today"),
    p("Pick one decision that somebody could question in three months, and write its four lines."),
    ul(
      "It names the option you turned down.",
      "The reason is a fact that someone could check.",
      "The last line names what would change your mind.",
    ),
    takeaways(
      "The choice is the least useful part of a decision record.",
      "Write four lines: what we chose, what we turned down, why, and what would change our mind.",
      "When someone questions it, check the reason, not the choice.",
      "If you’d be embarrassed to write the reason, look at the decision again.",
    ),
  ],
};
