import type { CourseModule } from "../types";
import { h2, p, ul, ol, tip, warn, example, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 28 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day28: CourseModule = {
  slug: "the-lesson-that-changes-nothing",
  number: 28,
  title: "The lesson that changes nothing",
  summary: "Turn a project review into one change that the next team can’t miss.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 28 video: The lesson that changes nothing",
      file: "day-28.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-28.vtt",
      poster: "/videos/ai-for-project-managers/day-28-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("booth", "A booth without cables"),
    p(
      "Your trade show booth arrived without power cables. AI turned 30 comments into five lessons, starting with \"Improve teamwork\". The comments show the real story: the packing list was copied from last year, when the hall supplied cables. Nobody asked this year's hall. The next show is in two months, with a new team.",
    ),
    example(
      "Put **one line in the packing list**: \"Ask the hall what it supplies. Write the answer here before you pack.\" The new team will use the list. They won't open a lessons file.",
      "The answer",
    ),

    h2("why", "Written down isn't learned"),
    p(
      "The next manager won't open the folder. She'll fill in the form and follow the checklist. A lesson is learned when a **step, a form or a date** in her way has changed.",
    ),
    warn(
      "AI lessons sound wise, and they're true of every project. The tool looks for what 30 comments have in common, so the detail in only three of them gets smoothed away.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Follow it backward.** Take one problem and ask \"Why?\" until you reach the first thing that could have been different.",
      "**Find one step to change.** It has a verb and a moment: \"Print the map only after the police confirm the route.\"",
      "**Put it in the way.** Change the template or plan the next team will copy, and tell them the story behind it.",
    ),
    tip(
      "\"Which one step, if we'd done it differently, would have stopped this? Show me the comments that prove it.\"",
      "A better question for AI",
    ),

    h2("long", "When the list gets too long"),
    p(
      "A checklist with 140 lines gets ticked, not read. For each line, ask what happens if you forget it. Keep what would stop the project. One in, one out.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "Bad luck doesn't need a rule.",
      "Trouble between people needs a conversation, not a checklist.",
      "Protect honest comments: remove names, and use an approved tool.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The cold lunch",
      brief: "A (fictional) conference served 300 cold lunches. The review comments say: “The kitchen was ready at 12:00.” “The morning talks ran 40 minutes over.” “Nobody told the kitchen.” “The speaker had no clock.” “The food was tasty but cold.” AI’s lesson: “Improve communication between teams.” Next year’s conference will be run by someone else, using a copy of this year’s plan.",
      tasks: [
        "Go backward from the cold lunch in three steps.",
        "Write one change with a verb and a moment.",
        "Where do you put it?",
      ],
      model: [
        "The lunch was cold because it waited 40 minutes. It waited because the talks ran over and the kitchen didn’t know. The talks ran over because the speaker couldn’t see the time.",
        "“At 11:30, the host calls the kitchen with the real lunch time.” Or: “Before the first talk, put a clock where the speaker can see it.”",
        "In the host’s schedule for the day, at 11:30, or in the room setup list. Both are copied for next year. Tell the new manager the story, too.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "A wish, or a hook?",
      "These lessons come from project reviews. Decide which ones will change what the next team does.",
      {
        kind: "classify",
        buckets: [
          { id: "hook", label: "A hook: it’ll change something" },
          { id: "wish", label: "A wish: it won’t" },
        ],
        items: [
          { text: "“Communicate earlier with suppliers.”", bucket: "wish", why: "True for every project. Nobody can tick it off." },
          { text: "“The order form now has a field: supplier’s holidays.”", bucket: "hook", why: "You can’t fill in the form without thinking about it." },
          { text: "“Pay more attention to quality.”", bucket: "wish", why: "How would you know on Tuesday that you’ve done it?" },
          { text: "“The kickoff agenda has a new item: who can stop this project?”", bucket: "hook", why: "It’s in the meeting that they’ll hold anyway." },
          { text: "“Learn from our mistakes.”", bucket: "wish", why: "Lovely, and empty." },
          { text: "“Two weeks before opening, a reminder appears: book the inspector.”", bucket: "hook", why: "It has a verb and a day." },
        ],
      },
      "A hook has a verb and a moment, and it sits in something they’ll use anyway.",
    ),

    h2("quiz", "Day 28 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 28; Day 29 then opens the next day."),
    passQuiz(
      4,
      {
        q: "When has a lesson really been learned?",
        options: [
          "When a step, a form or a date has changed",
          "When it’s in the report",
          "When everybody has read it",
          "When AI has summed it up",
        ],
        answer: 0,
        why: "The next team follows what’s in front of them.",
      },
      {
        q: "How can you tell that a lesson isn’t really about your project?",
        options: [
          "It would fit any other project, too",
          "It’s short",
          "It came from AI",
          "It mentions a mistake",
        ],
        answer: 0,
        why: "Take the name off. If it still fits, it’s too general.",
      },
      {
        q: "Which one is a real change?",
        options: [
          "“Print the tickets only after the date is confirmed.”",
          "“Be more careful with tickets.”",
          "“Improve ticket quality.”",
          "“Tickets are important.”",
        ],
        answer: 0,
        why: "It has a verb and a moment. You can tick it off.",
      },
      {
        q: "Only 3 of 30 comments mention the real cause. What happens in an AI summary of all 30?",
        options: [
          "The cause may be smoothed away",
          "The cause will come first",
          "It will list all 30",
          "It will ask you about it",
        ],
        answer: 0,
        why: "It looks for what the comments share. Ask a narrower question.",
      },
      {
        q: "Your checklist has grown to 140 lines, and people tick it in five minutes. What do you do?",
        options: [
          "Keep the lines that would stop the project, and remove the rest",
          "Add a second signature",
          "Tell people to read carefully",
          "Add a line: “Read this list”",
        ],
        answer: 0,
        why: "A list that nobody reads protects nothing.",
      },
      {
        q: "Where do you put a lesson about packing?",
        options: [
          "In the packing list",
          "In the final report",
          "In an email to everyone",
          "On the office wall",
        ],
        answer: 0,
        why: "They have to open that list to pack. That’s why it works.",
      },
    ),

    h2("today", "Use it today"),
    p("Take one thing that went wrong on your last project, and put up one hook for the next team."),
    ul(
      "You asked “Why?” until you reached a step that could change.",
      "Your change has a verb and a moment.",
      "It’s now in a form, checklist, plan or calendar that they’ll use anyway.",
    ),
    takeaways(
      "A lesson is learned when a step changes, not when it’s written down.",
      "If it fits every project, it isn’t about yours.",
      "Ask AI for the one step that would have stopped it, with proof.",
      "Put it where the next team can’t walk past it.",
    ),
  ],
};
