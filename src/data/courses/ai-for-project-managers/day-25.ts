import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, table, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 25 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day25: CourseModule = {
  slug: "yes-twelve-hundred-times",
  number: 25,
  title: "Yes, one thousand two hundred times",
  summary: "Choose which AI actions need a real decision, and let the rest go.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 25 video: Yes, one thousand two hundred times",
      file: "day-25.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-25.vtt",
      poster: "/videos/ai-for-project-managers/day-25-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("crane", "1,200 out of 1,200"),
    p(
      "An agent suggests about 60 changes a day, and you approve each one. Last month you approved all 1,200, and one of them cancelled a crane you needed. It does four kinds of things: typos, tags, dates inside the team and messages to vendors. Your team suggests a second approver for everything.",
    ),
    example(
      "A second approver would soon click yes too. **Sort by what a mistake costs and whether you can undo it.**",
      "The answer",
    ),
    table(
      ["What it does","Can you undo it?","What you do"],
      [
        ["Typos, tags","In a second","Let them through, look at a few each week"],
        ["Dates in the team","Mostly","One short list a day"],
        ["Messages to vendors","No","A real yes, with the reason"],
      ],
    ),

    h2("why", "Your eyes stop reading"),
    p(
      "After 600 good suggestions, your brain saves its energy. You still look, but you don't read. The rare bad one arrives when you have the least attention left.",
    ),
    warn(
      "More checks feel safer. But with two approvers, each one relies on the other. You get more signatures and less reading.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Sort by the damage.** List everything the agent can do. For each one: who would notice a mistake, and how fast could you fix it?",
      "**Ask who's already seen it.** Inside the house, it can work. If something is seen, sent or paid, there's no undo button.",
      "**Make it a real question.** Show what will happen, why, and what it costs if it's wrong. Slip in a fake one now and then, to see if you're awake.",
    ),

    h2("never", "If you never say no"),
    p(
      "Either you've stopped reading, or the agent has become good. Test it. If you catch the fakes, let some things go. A check that never says no should be woken up or taken away.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "Decisions about someone's job, health or a lot of money need a person, not a click.",
      "Company rules or the law may say who has to sign.",
      "With something new, start strict and loosen one kind at a time.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The hotel’s new helper",
      brief: "A (fictional) hotel renovation uses an agent that does five things: it corrects spelling in tasks, moves workers between rooms on tomorrow’s draft schedule, orders paint, replies to guests who complain about noise, and tags photos. The manager approves all 45 suggestions a day and hasn’t refused one in a month.",
      tasks: [
        "Sort the five things: let it through, one daily list, or a real yes.",
        "Write one approval question that shows what, why and the cost.",
        "How can the manager find out whether they’re still reading?",
      ],
      model: [
        "Let it through: spelling and photo tags. One daily list: the draft schedule. A real yes: paint orders and replies to guests, because they’re paid or sent.",
        "“This orders 80 liters of gray paint for $1,900. Why: rooms 201 to 220 start on Monday. If it’s wrong: we can’t return mixed paint.”",
        "Add a few false suggestions that should be refused, and count how many they catch.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Does it need a real yes?",
      "An agent wants to do these things. Ask what a mistake costs, and whether you can undo it.",
      {
        kind: "classify",
        buckets: [
          { id: "go", label: "Let it through, look at a few" },
          { id: "yes", label: "Ask for a real yes" },
        ],
        items: [
          { text: "Add the tag “kitchen” to 12 tasks", bucket: "go", why: "A wrong tag costs nothing, and it’s gone in a second." },
          { text: "Tell a supplier that we accept their price", bucket: "yes", why: "Once it’s sent, you may have a contract." },
          { text: "Fix spelling in the meeting notes", bucket: "go", why: "Easy to see, easy to undo." },
          { text: "Change the opening time on the public website", bucket: "yes", why: "You can change the number back, but not in people’s heads." },
          { text: "Sort last week’s photos into folders", bucket: "go", why: "You can move them back." },
          { text: "Refund a customer $400", bucket: "yes", why: "Money that’s gone out is hard to get back." },
        ],
      },
      "Seen, sent or paid means that there’s no undo.",
    ),

    h2("quiz", "Day 25 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 25; Day 26 then opens the next day."),
    passQuiz(
      4,
      {
        q: "You approved all of the last 800 suggestions. What does that tell you?",
        options: [
          "You can’t tell yet whether you’re still reading",
          "The agent is perfect",
          "You’re very careful",
          "You need a second approver",
        ],
        answer: 0,
        why: "It could be a good agent or a sleepy approver. You have to test it.",
      },
      {
        q: "Why doesn’t a second approver for everything help?",
        options: [
          "Both start to rely on the other, and both stop reading",
          "It costs more than the agent",
          "Two people never agree",
          "It does help, every time",
        ],
        answer: 0,
        why: "More signatures can mean less reading.",
      },
      {
        q: "Which two questions decide whether something needs approval?",
        options: [
          "What does a mistake cost, and can we undo it?",
          "Who suggested it, and when?",
          "How long is it, and is it clear?",
          "Is it new, and is it expensive?",
        ],
        answer: 0,
        why: "Small and easy to undo can go through. Costly or final needs a person.",
      },
      {
        q: "An agent changes a price on your public website. Why is that not a small change?",
        options: [
          "People have already seen it, and you can’t undo that",
          "Prices are hard to edit",
          "Websites are slow",
          "It is a small change",
        ],
        answer: 0,
        why: "You can fix the page. You can’t fix what people have read.",
      },
      {
        q: "What should a good approval request show?",
        options: [
          "What will happen, why, and what it costs if it’s wrong",
          "Only a yes and a no button",
          "How many you’ve approved today",
          "The agent’s confidence",
        ],
        answer: 0,
        why: "Without those three, you can click, but you can’t decide.",
      },
      {
        q: "You’ve tested yourself with fake requests and caught them all. The agent’s small orders have been right 90 times out of 90. What now?",
        options: [
          "Let small orders through, and look at a few",
          "Keep approving every one, to be safe",
          "Add a second approver",
          "Stop using the agent",
        ],
        answer: 0,
        why: "You’re awake, and it’s good at this. Spend your attention elsewhere.",
      },
    ),

    h2("today", "Use it today"),
    p("Pick something that you approve all the time, and look at your last 20 decisions."),
    ul(
      "You counted how often you said no.",
      "You moved at least one small, easy-to-undo kind out of the approvals.",
      "What’s left shows the reason and the cost of a mistake.",
    ),
    takeaways(
      "An approval that’s always yes isn’t a check anymore.",
      "Sort by what a mistake costs, and whether you can undo it.",
      "Seen, sent or paid means that there’s no undo.",
      "You don’t need more checks. You need fewer, where they still get your attention.",
    ),
  ],
};
