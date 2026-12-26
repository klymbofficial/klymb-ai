import type { CourseModule } from "../types";
import { h2, p, ul, ol, warn, example, table, visual, passQuiz, takeaways, exercise, video } from "../blocks";

/** Day 22 of AI for Project Managers. The page and the video's narration come from the same lesson script; every person, company and number is fictional. */
export const day22: CourseModule = {
  slug: "fifteen-percent-cheaper",
  number: 22,
  title: "Fifteen percent cheaper",
  summary: "Compare vendor bids on the same scope before you compare their prices.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 22 video: Fifteen percent cheaper",
      file: "day-22.mp4",
      minutes: 10,
      captions: "/videos/ai-for-project-managers/day-22.vtt",
      poster: "/videos/ai-for-project-managers/day-22-poster.jpg",
      credit: "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("bids", "Same features, 15% cheaper"),
    p(
      "Two vendors bid on a records system. AI's table shows A at $200,000 and B at $235,000, and recommends A.",
    ),
    table(
      ["For the same work","Vendor A","Vendor B"],
      [
        ["Bid","$200,000","$235,000"],
        ["Moving old data","+ $40,000","included"],
        ["Staff training","+ $15,000","included"],
        ["**Total**","**$255,000**","**$235,000**"],
      ],
    ),
    example(
      "You need both extras, so **B is cheaper by $20,000**. The AI compared the totals it found and didn't notice that they covered different work.",
      "The answer",
    ),

    h2("why", "Everybody prices a different thing"),
    p(
      "Your request said \"a records system\". One vendor priced exactly that. The other thought about your old data and priced it too. The better a vendor understands your problem, the higher the number can look.",
    ),
    warn(
      "A neat table makes two bids look comparable. When something is missing, there's often no empty box. There's just no row.",
      "The trap",
    ),

    h2("steps", "Three steps"),
    ol(
      "**Write your own list** before you open the bids: everything you need to switch it on and run it for a year. Show it to someone who'll use it.",
      "**One word for every box.** Ask AI to mark each item \"included\", \"extra\" or \"not mentioned\" for each vendor, with the page. Send the open questions to the vendors.",
      "**Now look at the price,** for the same work. It still isn't the only reason to choose, but it's a fair one.",
    ),

    h2("free", "When someone offers it for free"),
    p(
      "Ask: **who does it, how many days does it take, and can we put it in the contract?** A name and a number make it a real offer. \"Don't worry\" is still \"not mentioned\".",
    ),

    h2("limits", "Where it stops"),
    ul(
      "Don't build a table to buy chairs.",
      "\"Not mentioned\" may mean you don't need it. Ask why.",
      "Give every vendor the same questions and answers, don't share their prices, and follow your company's buying rules.",
    ),

    h2("your-turn", "Your turn"),
    exercise({
      title: "The new coffee machines",
      brief: "An office (fictional) gets two bids for ten coffee machines for a year. AI’s table: Vendor A $18,000, Vendor B $22,000, “same machines, choose A.” In the bids: A charges $250 per machine for installation and doesn’t mention repairs. B includes installation and repairs. A repair contract for ten machines costs about $3,600 a year.",
      tasks: [
        "Compare both for the same work.",
        "Fill in a table with “included”, “extra” and “not mentioned.”",
        "What do you ask Vendor A before you decide?",
      ],
      model: [
        "A: 18,000 + 2,500 + 3,600 is **$24,100**. B: **$22,000**. B is $2,100 cheaper.",
        "Installation: A extra, B included. Repairs: A not mentioned, B included. Machines: both included.",
        "“Your bid doesn’t mention repairs. Who does them, how fast, and what does it cost for a year?” Ask B the same about response time, so it’s fair.",
      ],
    }),

    h2("practice", "Practice"),
    visual(
      "Included, extra or not mentioned?",
      "You need a moving company for an office. Your list: packing, transport, insurance, assembly. Sort these lines from a bid.",
      {
        kind: "classify",
        buckets: [
          { id: "in", label: "Included" },
          { id: "ex", label: "Extra" },
          { id: "nm", label: "Not really answered: ask" },
        ],
        items: [
          { text: "“Our price covers packing and transport.”", bucket: "in", why: "It’s clear, and it’s in the price." },
          { text: "“Insurance is available on request.”", bucket: "ex", why: "“Available” means that you’ll pay for it. Ask how much." },
          { text: "“We’re known for careful work.”", bucket: "nm", why: "It sounds good, and it answers nothing on your list." },
          { text: "“Desks are assembled at $30 each.”", bucket: "ex", why: "There’s a price per piece. Multiply it." },
          { text: "“Assembly can be discussed.”", bucket: "nm", why: "No price, no promise. Send a question." },
          { text: "“All boxes and tape are provided at no charge.”", bucket: "in", why: "It’s part of the offer." },
        ],
      },
      "Friendly sentences aren’t answers. Look for a price or a promise.",
    ),

    h2("quiz", "Day 22 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 22; Day 23 then opens the next day."),
    passQuiz(
      4,
      {
        q: "Bid A is $50,000. Bid B is $58,000. A charges $6,000 for training and $5,000 for setup, and B includes both. You need both. Which is cheaper?",
        options: [
          "B, by $3,000",
          "A, by $8,000",
          "A, by $3,000",
          "They cost the same",
        ],
        answer: 0,
        why: "A really costs $61,000 for the same work.",
      },
      {
        q: "Why is the lowest bid often not the cheapest?",
        options: [
          "It may leave out work that you’ll need",
          "Low bids are always a trick",
          "AI adds up the numbers wrong",
          "Cheap vendors work more slowly",
        ],
        answer: 0,
        why: "Each vendor prices what it chose to include.",
      },
      {
        q: "What do you write before you open any bids?",
        options: [
          "A list of everything you need, for a full year",
          "The price you hope for",
          "A list of the vendors you like",
          "The final decision date",
        ],
        answer: 0,
        why: "After you’ve seen a low price, your list tends to shrink to fit it.",
      },
      {
        q: "AI marks an item “not mentioned” for one vendor. What do you do?",
        options: [
          "Ask the vendor who does it, and what it costs",
          "Assume it’s included",
          "Assume it’s extra",
          "Remove the item from your list",
        ],
        answer: 0,
        why: "A gap can go either way. Don’t guess. Ask all vendors the same question.",
      },
      {
        q: "A vendor offers the missing work for free. What do you ask?",
        options: [
          "Who does it, how many days it takes, and whether it’s in the contract",
          "Whether they can do anything else for free",
          "Why they didn’t say so earlier",
          "Nothing. You sign.",
        ],
        answer: 0,
        why: "A name and a number show that it’s planned. “Don’t worry” shows that it isn’t.",
      },
      {
        q: "Why can an AI comparison table mislead you?",
        options: [
          "It makes different bids look alike, and leaves no gap for what’s missing",
          "It uses too many colors",
          "It’s always out of date",
          "It can’t read prices",
        ],
        answer: 0,
        why: "The same rows and font suggest the same work.",
      },
    ),

    h2("today", "Use it today"),
    p("Take two offers, and compare what’s missing before you compare the price."),
    ul(
      "You wrote your own list first.",
      "Every box says “included”, “extra” or “not mentioned”, with a page.",
      "You asked about every gap before you looked at the totals.",
    ),
    takeaways(
      "The cheapest bid is often the one that left the most out.",
      "Start with your own list, not with the prices.",
      "Watch the column that says “not mentioned.”",
      "“Free” is only an offer when there’s a name, a number and a contract.",
    ),
  ],
};
