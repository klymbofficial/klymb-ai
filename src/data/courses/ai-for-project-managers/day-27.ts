import type { CourseModule } from "../types";
import { h2, p, ul, ol, note, warn, example, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 27 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day27: CourseModule = {
  slug: "the-best-score-this-year",
  number: 27,
  title: "The best score this year",
  summary: "Notice the person who’s gone quiet behind a good mood score.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 27 video: The best score this year",
      file: "day-27.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-27.vtt",
      poster: "/videos/ai-for-project-managers/day-27-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("score", "8.4, and no concerns"),
    p(
      "An approved tool gives your project channel a mood score of 8.4, the best this year. Four people are cheerful. Ravi used to post about 20 times a week, often about problems. For three weeks he's posted twice a week: \"Thanks\" and \"Done.\" His work is on time, and only he knows how billing is connected.",
    ),
    example(
      "**Talk to Ravi in private.** Say what you miss in the work: \"You used to spot problems early. How are things?\" Don't mention a score or a count, and don't guess the reason. Separately, have someone learn the billing connection with him, whatever he says.",
      "The answer",
    ),

    h2("why", "It only hears people who talk"),
    p(
      "The tool averages the words that were written. When the person who raised problems stops, the average can go **up**. Silence has no words in it.",
    ),
    warn(
      "You care, so you want the good score to be true. A quiet person with finished work is easy to overlook. Someone who argues still thinks it's worth it.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Look for a change,** not for quiet people. Write down what each person usually brings. Whose thing is missing?",
      "**Ask about the work.** Start with something true that you miss. Then be quiet and listen.",
      "**Don't depend on one head.** Find what only one person knows, and let someone learn it while everyone is cheerful.",
    ),

    h2("counting", "Why not let the tool count?"),
    p(
      "Once people know they're counted, they write more and say less. Those who struggle learn to hide it. In many places, watching what single employees write is restricted or not allowed.",
    ),
    note(
      "Rules for tools that analyze staff messages differ by country and company. Ask before anyone switches one on, and tell the team what it does.",
      "Check first",
    ),

    h2("limits", "Where it stops"),
    ul(
      "You aren't a doctor. Listen, and help people find the right support.",
      "If someone says they're fine, believe them. Asking once is kind. Asking every day isn't.",
      "Watch how you react to bad news. People learn from it.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The happy survey",
      brief: "A (fictional) design team fills in a weekly survey: “How was your week?” This month it’s 4.8 out of 5, the best ever. Last month, 12 people answered. This month, 7 did. Helen, who used to write long comments about unrealistic deadlines, hasn’t answered for three weeks. She’s the only one who can run the 3D printer.",
      tasks: [
        "Why might 4.8 be misleading?",
        "Write your first two sentences to Helen.",
        "What do you do about the 3D printer, and when?",
      ],
      model: [
        "Five people have stopped answering, and the critical comments are gone. The score only shows the seven who still answer.",
        "“Your comments about deadlines helped us plan better, and I’ve missed them. How are things going for you?” Don’t say, “I’ve seen that you didn’t fill in the survey.”",
        "Someone learns it with her for an hour a week, starting now, and you say that it’s for the project. One person holding it was a risk even when she was happy.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Kind, or creepy?",
      "You’ve noticed that a colleague has gone quiet. Sort these ways to start.",
      {
        kind: "classify",
        buckets: [
          { id: "good", label: "A good way to start" },
          { id: "bad", label: "Better not" },
        ],
        items: [
          { text: "“You used to catch things early. I’ve missed that. How are you?”", bucket: "good", why: "It’s true, it’s about the work, and it’s open." },
          { text: "“Your messages are down 80% this month.”", bucket: "bad", why: "Now they know that they’re being counted." },
          { text: "“The tool says that the team is happy. Are you?”", bucket: "bad", why: "It puts a score between you and the person." },
          { text: "“Is something wrong at home?”", bucket: "bad", why: "You’re guessing, and it’s private. Let them choose what to say." },
          { text: "“That question of yours about the roof was right. Would you ask it again?”", bucket: "good", why: "You show that speaking up is worth it." },
          { text: "“Do you have ten minutes for a walk? I’d like to hear how it’s going.”", bucket: "good", why: "It’s private, it’s relaxed, and it leaves room." },
        ],
      },
      "Start with something true about the work. Then listen.",
    ),

    h2("quiz", "Day 27 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 27; Day 28 then opens the next day."),
    passQuiz(
      4,
      {
        q: "A team’s mood score reaches a record high after one critical person stops posting. What might explain it?",
        options: [
          "The critical messages are missing from the average",
          "The tool is broken",
          "Everyone is happier",
          "The critical person has changed their mind",
        ],
        answer: 0,
        why: "The score only covers what people still write.",
      },
      {
        q: "What do you look for in your team?",
        options: [
          "Someone who’s different from how they usually are",
          "Whoever talks the least",
          "Whoever complains the most",
          "Whoever has the lowest score",
        ],
        answer: 0,
        why: "Some people are always quiet, and they’re fine. A change is the hint.",
      },
      {
        q: "How do you open the talk?",
        options: [
          "With something true that you miss in the work",
          "With the number of their messages",
          "With the mood score",
          "With your guess about the reason",
        ],
        answer: 0,
        why: "It’s kind, it’s honest, and it leaves room for any answer.",
      },
      {
        q: "Only one person understands the billing system. When do you share that knowledge?",
        options: [
          "Now, while everything is fine",
          "When they hand in their notice",
          "When they go quiet",
          "After the project",
        ],
        answer: 0,
        why: "If you wait for a warning sign, it looks as if you’re preparing for them to leave.",
      },
      {
        q: "Why not let a tool list everyone who writes less?",
        options: [
          "People will write for the counter, and those who struggle will hide it",
          "It’s too slow",
          "It would miss the cheerful people",
          "It costs too much",
        ],
        answer: 0,
        why: "It breaks trust and the signal. It may also be against the rules.",
      },
      {
        q: "He says, “I’m fine, just busy.” What do you do?",
        options: [
          "Believe him, and leave the door open",
          "Ask again tomorrow, and the day after",
          "Show him the numbers",
          "Tell his boss",
        ],
        answer: 0,
        why: "You’ve shown that you notice. That’s often enough.",
      },
    ),

    h2("today", "Use it today"),
    p("Write down your team’s names and what each person usually brings. Then talk to the one whose thing is missing."),
    ul(
      "You looked for a change, not for quiet people.",
      "You started with the work, and mentioned no score or count.",
      "You found one thing that only one person knows, and someone is learning it.",
    ),
    takeaways(
      "A mood score only hears the people who are still talking.",
      "Quiet doesn’t tell you what’s wrong. It tells you to look.",
      "Start with something true that you miss, and then listen.",
      "Share what only one person knows while everybody’s still cheerful.",
    ),
  ],
};
