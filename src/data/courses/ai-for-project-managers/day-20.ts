import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 20 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day20: CourseModule = {
  slug: "no-errors-found",
  number: 20,
  title: "No errors found",
  summary: "Design a check that goes back to the source, not to the summary.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 20 video: No errors found",
      file: "day-20.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-20.vtt",
      poster: "/videos/ai-for-project-managers/day-20-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("permit", "No errors found"),
    p(
      "AI turns a 60-page building permit into one page. A second AI tool reviews that page: \"Clear, consistent, no errors found.\" The page says work may start on March 3. Page 41 of the permit says no loud work before June 1, because of nesting birds. Your crew is booked to break concrete on March 3.",
    ),
    example(
      "**The second tool never saw the permit.** It checked one page against itself. A missing line can't look wrong. Move the loud work first. Next time, give the checker the permit and a narrow job.",
      "The answer",
    ),

    h2("why", "Two checks, one page"),
    p(
      "A second doctor examines you. She doesn't review the first doctor's letter. Your second tool reviewed the letter. Two checks are only worth more than one if they look at **different things**.",
    ),
    warn(
      "It catches careful people. \"No errors found\" sounds like an engineer said it, but the checker would have said the same with any line cut out.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Send it to the source.** In a new chat, give it the document, not the summary: \"List everything we have to do, everything we're not allowed to do, and every date. Give me the page and the exact words.\"",
      "**Look at the difference.** Compare the list with your summary, and open only the pages that are missing.",
      "**Use your own eyes** for the few lines that could stop the project. Read the whole paragraph, and look for \"except when\".",
    ),

    h2("talks", "When there are no rules to list"),
    p(
      "For interviews or feedback, check **one piece all the way down**. Listen to one whole conversation, and ask if that person is in the summary. It shows you what kind of thing gets lost.",
    ),

    h2("limits", "Where it stops"),
    ul(
      "If a mistake costs nothing, move on.",
      "The checker can miss things, too. Finding nothing is a good sign, not a guarantee.",
      "If someone could get hurt, or you sign it, read the real document.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The hall rental",
      brief: "AI sums up a 30-page rental contract for a (fictional) dance festival: “Hall available June 10 to 12. Up to 500 guests. Bar allowed.” You ask a second tool, given only the summary, “Any mistakes?” It says no. Your festival has a band until midnight, and you’re bringing your own caterer.",
      tasks: [
        "What did the second tool check, and what didn’t it check?",
        "Write the instruction for a better check.",
        "Which two lines will you read yourself, and why?",
      ],
      model: [
        "It checked whether the summary was clear and consistent. It didn’t check whether anything from the contract was missing.",
        "“Here’s the full contract. List everything we have to do, everything we’re not allowed to do, and every date and time. Give me the page and the exact words.”",
        "Anything about noise or closing times, because of the band. Anything about outside caterers. Either could stop the festival, and the summary mentions neither.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "A real second look?",
      "AI has summed up a 50-page safety manual. Decide which checks go back to the source.",
      {
        kind: "classify",
        buckets: [
          { id: "real", label: "Goes back to the source" },
          { id: "same", label: "Checks the page against itself" },
        ],
        items: [
          { text: "Ask another tool, “Is this summary clear and complete?”", bucket: "same", why: "Without the manual, it can’t know what “complete” means." },
          { text: "Give another tool the manual, and ask for every rule with its page", bucket: "real", why: "It reads the source, and you can compare." },
          { text: "Ask the first tool to double-check its own summary", bucket: "same", why: "If it only looks at its summary, the missing line stays missing." },
          { text: "Pick five pages at random, and see if their rules are in the summary", bucket: "real", why: "A small piece, checked all the way down." },
          { text: "Have three colleagues read the summary", bucket: "same", why: "Three people, one page. Nobody opened the manual." },
          { text: "Open the page of each rule that could stop the work", bucket: "real", why: "Your own eyes on the lines that matter most." },
        ],
      },
      "Ask one thing: did the checker see the original?",
    ),

    h2("quiz", "Day 20 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 20; Day 21 then opens the next day."),
    passQuiz(
      4,
      {
        q: "A second AI tool reviews your summary and finds no errors. It never saw the original. What does that tell you?",
        options: [
          "The page is consistent with itself",
          "Nothing is missing",
          "The summary is accurate",
          "Both tools read the document",
        ],
        answer: 0,
        why: "It can judge the writing. It can’t see what was left out.",
      },
      {
        q: "Why can’t a missing line look wrong?",
        options: [
          "Nothing on the page points to it",
          "AI tools hide it",
          "It’s always on the last page",
          "Missing lines are never important",
        ],
        answer: 0,
        why: "The page reads smoothly without it. Only the source shows the gap.",
      },
      {
        q: "What’s the best job for a checking tool?",
        options: [
          "“From the full document, list every date, limit and condition with its page.”",
          "“Is this summary good?”",
          "“Rate this summary from 1 to 10.”",
          "“Make this summary clearer.”",
        ],
        answer: 0,
        why: "It’s narrow, it uses the source, and you can compare the result.",
      },
      {
        q: "The list from the source has 23 items, and your summary has 19. What do you do?",
        options: [
          "Open the 4 pages that are missing",
          "Read all 23 again",
          "Accept it, because 19 of 23 is good",
          "Ask for a shorter list",
        ],
        answer: 0,
        why: "The difference is where the risk is, and four pages take minutes.",
      },
      {
        q: "You have a one-page summary of 12 long interviews. How do you check it?",
        options: [
          "Listen to one whole interview, and see if it’s reflected",
          "Ask another tool to review the page",
          "Listen to all 12 again",
          "Trust it, because there are no dates in it",
        ],
        answer: 0,
        why: "One piece, checked down to the source, shows you what kind of thing gets lost.",
      },
      {
        q: "When should you skip the summary and read the original?",
        options: [
          "When someone could get hurt, or you’re the one signing",
          "When it’s longer than ten pages",
          "When you have two AI tools",
          "Never, because summaries save time",
        ],
        answer: 0,
        why: "Some documents deserve your own slow reading.",
      },
    ),

    h2("today", "Use it today"),
    p("Take one AI summary that you rely on, and check it against the source, not against itself."),
    ul(
      "The checking tool got the full document.",
      "You looked at every item that was missing from the summary.",
      "You read the pages that could stop your project.",
    ),
    takeaways(
      "A second check only helps if it looks at something the first one didn’t.",
      "A missing line leaves no trace on the page.",
      "Give the checker the source and a narrow job, with page numbers.",
      "For anything that could stop your project, open the page yourself.",
    ),
  ],
};
