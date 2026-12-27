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
 * Day 1 of AI for HR Practitioners, written from the approved lesson script
 * (the video's narration), so the page and the video say the same thing.
 * Mina and Leo are fictional; no company policy, source or figure here is real.
 */
export const day01: CourseModule = {
  slug: "what-ai-can-and-cannot-do",
  number: 1,
  title: "AI in HR: what it can and cannot do",
  summary:
    "Identify one suitable HR task for AI, and explain why it fits, with a simple four-step check.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 1 video: AI in HR, what it can and cannot do",
      file: "day-01.mp4",
      minutes: 16,
      captions: "/videos/ai-for-hr/day-01.vtt",
      poster: "/videos/ai-for-hr/day-01-poster.jpg",
      credit:
        "Narrated by an AI voice. Each quick check pauses for six seconds so you can decide before the answer.",
    }),

    h2("mondays", "Mina's Monday"),
    p(
      "Mina is an HR coordinator (a fictional example). Her screen is full of interview requests: candidate availability notes, three hiring managers' calendars and two meeting rooms to fit together. Sorting these interview slots takes her about two hours. Meanwhile, policy questions wait in her inbox, and those still need a human review.",
    ),
    p(
      "Her team has an AI tool. Which of the two tasks should she hand over to it? By the end of today you will be able to answer that, and explain why.",
    ),

    h2("the-rule", "What AI can and cannot do"),
    tip(
      "**AI can draft, sort, or summarize. Humans approve policy.** Everything today comes back to this one sentence.",
      "The rule",
    ),
    table(
      ["Action", "What the AI tool does", "An HR example"],
      [
        [
          "**Draft**",
          "Writes a first version; a person edits it and decides whether it goes out",
          "A first draft of an interview invitation email",
        ],
        [
          "**Sort**",
          "Puts items in order, or into groups, using rules you give it",
          "New job applications in order by the date they arrived",
        ],
        [
          "**Summarize**",
          "Shortens a lot of text into the main points",
          "Forty written comments from a new hire survey, as five themes",
        ],
      ],
    ),
    p(
      "AI should not make the final call on policy. Approving a policy, or deciding how it applies to a person, needs **human judgment**: it depends on context, on fairness and on the rules where you work. It also needs **accountability**: when a decision is questioned, a named person has to explain it and stand behind it. An AI tool can't be accountable in that way.",
    ),
    warn(
      "AI tools can be **confidently wrong**: their output can sound sure and still contain mistakes, so a person always checks it. They can also **repeat unfair patterns** from the data they learned from. That is why, later in this course, a person reviews every shortlist when AI helps screen résumés.",
      "Two limits",
    ),
    note(
      "HR work is full of personal information about real people. Before any task goes to AI: use only the tools your organization allows, share only what the task needs, and if you're not sure, ask first.",
      "One habit: think about the data",
    ),

    h2("four-steps", "The four-step check"),
    ol(
      "**Describe the task** in plain words, as if to a colleague.",
      "**Name the action:** draft, sort, summarize, or approve?",
      "**Check the stakes:** judgment, accountability and the data involved.",
      "**Decide who does what**, and how a person checks the result.",
    ),
    example(
      'Leo, an HR generalist (fictional), has two tasks: summarize forty written comments from a new hire survey for his manager, and decide whether a team\'s request for a different remote-work schedule fits the company\'s policy. Describing them plainly: "I pull the main themes out of forty comments" and "I compare a request to our written policy and say yes or no." The first is **summarize**; the second is **approve**. The summary needs little judgment and a weak one is easy to fix; the schedule decision affects real people and someone must explain it. Survey comments can hold personal details, so names come out first and only an allowed tool is used. So AI drafts the survey summary, Leo checks it against a sample of the original comments, and the schedule decision stays with Leo and his manager.',
      "Worked example: Leo's two tasks",
    ),
    ul(
      "**Mistake 1:** picking a task only because it feels boring, without checking the stakes. A boring task can hide a sensitive decision.",
      "**Mistake 2:** handing the whole job to AI with no check. Even a good fit needs a person to look at the output before it counts.",
    ),

    h2("your-turn", "Your turn: Mina's tasks"),
    p(
      "Scheduling means matching candidate availability, manager calendars and meeting rooms into interview slots; it takes Mina about two hours. Policy approval means approving answers to policy questions, which still need human review. Run the four steps, decide, then open the answer.",
    ),
    exercise({
      title: "Which task should AI handle?",
      brief:
        "Use the rule and the four steps on Mina's two tasks: scheduling interview slots, or approving answers to policy questions.",
      tasks: [
        "Describe each task in one plain sentence.",
        "Name the action for each: draft, sort, summarize or approve.",
        "Check the stakes: judgment, accountability, data.",
        "Decide who does what, and how a person checks the result.",
      ],
      model: [
        "**Scheduling.** AI can automate the repetitive, rules-based task.",
        "Matching times, calendars and rooms is sorting by clear rules, and it repeats with every new candidate.",
        "Judgment is low and a wrong slot is easy to spot; Mina stays accountable by confirming the final schedule; she shares only names and times, in a tool her organization allows.",
        "Policy approval needs human judgment and accountability, so it should stay with people.",
      ],
    }),

    h2("practice", "Practice: sort the HR tasks"),
    visual(
      "Who leads each task?",
      "Put each task in the bucket you think fits, then check your sorting.",
      {
        kind: "classify",
        buckets: [
          { id: "draft", label: "AI drafts" },
          { id: "sort", label: "AI sorts" },
          { id: "summarize", label: "AI summarizes" },
          { id: "people", label: "Stays with people" },
        ],
        items: [
          {
            text: "Write a first version of an interview invitation email to a shortlisted candidate",
            bucket: "draft",
            why: "AI writes a first version; a person edits it and decides whether it goes out.",
          },
          {
            text: "Decide whether an employee's request for an exception to the travel policy is approved",
            bucket: "people",
            why: "A policy approval about a person needs judgment and someone accountable. AI could summarize the request.",
          },
          {
            text: "Match candidate availability, managers' calendars and meeting rooms into proposed interview slots",
            bucket: "sort",
            why: "Sorting by clear rules that repeats with every new candidate; the coordinator confirms the final schedule.",
          },
          {
            text: "Turn a long meeting transcript into a short list of action items",
            bucket: "summarize",
            why: "AI shortens the text into the main points; a person checks the original when something matters.",
          },
          {
            text: "Approve the final answer to a manager's question about how a policy applies to their team",
            bucket: "people",
            why: "Humans approve policy. A person must be able to explain the answer and stand behind it.",
          },
          {
            text: "Put this week's new job applications in order by the date they arrived",
            bucket: "sort",
            why: "A clear, repeatable rule that a person can check quickly.",
          },
        ],
      },
      "Draft, sort and summarize go to AI with a person checking; approving policy stays with people.",
    ),

    h2("quiz", "Day 1 quiz"),
    p(
      "Six questions. Answer at least **four** correctly to complete Day 1; Day 2 then opens tomorrow.",
    ),
    passQuiz(
      4,
      {
        q: "Which sentence is the rule this lesson asks you to hold on to?",
        options: [
          "AI can draft, sort, or summarize. Humans approve policy.",
          "AI can approve policy if a person reads it first.",
          "AI can handle any task that feels boring or repetitive.",
          "Humans draft and sort; AI approves routine policy questions.",
        ],
        answer: 0,
        why: "AI helps with drafting, sorting and summarizing. Approving policy needs human judgment and accountability, so it stays with people.",
      },
      {
        q: "An AI tool turns 25 written exit-interview comments into four main themes for an HR manager. Which action is that?",
        options: ["Summarize", "Draft", "Sort", "Approve"],
        answer: 0,
        why: "It shortens a lot of text into the main points. The manager still reads the themes and goes back to the comments when something matters.",
      },
      {
        q: "Which of these is the most suitable first task to give an AI tool?",
        options: [
          "Tagging incoming employee questions by topic so the right person sees them",
          "Deciding whether an employee's request for a travel-policy exception is approved",
          "Approving the final answer to a manager's policy question",
          "Deciding whether a team's new remote-work schedule fits company policy",
        ],
        answer: 0,
        why: "Tagging is sorting: it repeats, follows clear rules and is easy for a person to check. The other three are policy approvals about people.",
      },
      {
        q: "Leo used AI to summarize 40 survey comments for his manager. What should happen before the summary is sent?",
        options: [
          "Leo checks the summary against a sample of the original comments.",
          "Nothing: summarizing is on the AI side of the rule, so it can go straight out.",
          "Leo asks the AI tool to confirm its own summary is accurate.",
          "Leo sends it and fixes any mistakes if his manager complains.",
        ],
        answer: 0,
        why: "AI tools can be confidently wrong, so even a good fit needs a person to check the output. Asking the tool to check itself is not a human check.",
      },
      {
        q: "Why should approving answers to policy questions stay with people?",
        options: [
          "It needs human judgment and a person who is accountable for the decision.",
          "AI tools are too slow to read long policy documents.",
          "Policy questions are too rare to be worth automating.",
          "AI tools cannot write clear answers to questions.",
        ],
        answer: 0,
        why: "Each answer can depend on the situation and on fairness, and if it is challenged a named person must explain it and stand behind it.",
      },
      {
        q: "You want AI to summarize survey comments, and some comments include people's names. What do you do first?",
        options: [
          "Remove the names and use only a tool your organization allows.",
          "Paste everything in, so the tool has the full context.",
          "Use any free tool, as long as you delete the output afterwards.",
          "Ask the AI tool whether it is safe to share the comments.",
        ],
        answer: 0,
        why: "Share only what the task needs, use only tools your organization allows, and ask first if you're not sure.",
      },
    ),

    h2("this-week", "Your action this week"),
    p(
      "Pick one task from your own work that takes time and repeats. Write it down in one sentence, then run the four steps. If the action is draft, sort or summarize, and a person can check the result, you have found a good first task for AI.",
    ),
    takeaways(
      "AI can draft, sort, or summarize. Humans approve policy.",
      "A good first AI task repeats, follows clear rules, and is easy for a person to check.",
      "Run the four steps: describe, name the action, check the stakes, decide who does what.",
      "Before any task goes to AI: allowed tools only, share only what the task needs, ask when unsure.",
    ),
  ],
};
