/**
 * "AI Engineering for Beginners", a B2B course for company employees who are
 * new to AI (user, 12 Dec). Each day is checked from GitHub: the learner
 * pushes files to a repository of their own and the checker in
 * src/lib/github/ runs the day's rules against them.
 *
 * Days 1 and 2 are written. AI_ENG_UPCOMING names later days so the course page
 * can show what comes next. Body text is plain: no HTML, no markdown.
 */
import type { DayRules } from "@/lib/github/day-rules";
import { DAY_2 } from "@/data/ai-engineering/day-2";

export const AI_ENG_COURSE = "ai-engineering-beginners";
export const AI_ENG_TITLE = "AI Engineering for Beginners";
export const AI_ENG_SUMMARY = "Learn to work with AI models step by step, from your first prompt to small tools you build yourself.";

export interface AiEngDay {
  day: number;
  title: string;
  /** Rough reading and task time. */
  minutes: number;
  intro: string;
  /**
   * The day's video, played in the workspace (user, 12 Dec: watch, then
   * push). `standIn` marks a placeholder until the day's own video is made.
   * `lang` names the language of `src`; `other` holds the same lesson in other
   * languages, and a switch above the video picks one (user, 14 Dec).
   */
  video: { src: string; captions?: string; standIn?: boolean; lang?: string; other?: { lang: string; src: string }[] };
  /** The few lines to remember, shown under the video. Short: one line each. */
  keyIdeas: string[];
  /** Step 2 of the day's flow: its heading, then what to try, one card each, with an example to open. */
  tryTitle: string;
  trySub: string;
  tryIt: { name: string; hint: string; example: string }[];
  /** Step 3 in three short lines; task.steps stays as the full help. */
  quickSteps: string[];
  sections: {
    heading: string;
    /** Short plain-text paragraphs. */
    body: string[];
    example?: { label: string; prompt: string; answer?: string };
  }[];
  task: {
    summary: string;
    steps: string[];
    /** The starter files the learner copies into their repository, in order. */
    templates: { path: string; text: string }[];
  };
  rules: DayRules;
}

const DAY_1_TEMPLATE = `# Day 1: Prompt engineering

Chat app I used: (ChatGPT, Claude or Gemini)

## 1. Zero-shot prompt

### Prompt

(Write a prompt that asks for a task with no examples. For example: summarise a meeting note.)

### Answer

(Paste the answer you got here.)

## 2. Few-shot prompt

### Prompt

(Write a prompt that shows at least two examples before the real task. Label them like this.)

Example 1:
(input and the output you want)

Example 2:
(input and the output you want)

Now do this one:
(the real input)

### Answer

(Paste the answer you got here.)

## 3. Role prompt

### Prompt

(Give the AI a role, an audience, a format and a length. For example: a support lead writing to an upset customer.)

### Answer

(Paste the answer you got here.)

## What I learned

(Write two or three sentences. What changed when you added examples, a role or more detail?)
`;

/** The rules a pushed day-01/prompts.md must meet. */
const DAY_1_RULES: DayRules = {
  course: AI_ENG_COURSE,
  day: 1,
  files: [
    {
      path: "day-01/prompts.md",
      description: "Your prompts file",
      minChars: 400,
      contains: [
        {
          label: "Zero-shot prompt section",
          pattern: "^#{2,4}[^\\n]*\\bzero[ \\t_-]?shot\\b",
        },
        {
          label: "Few-shot prompt section",
          pattern: "^#{2,4}[^\\n]*\\bfew[ \\t_-]?shot\\b",
        },
        {
          label: "Two labelled examples (Example 1, Example 2)",
          pattern: "\\bexample[ \\t]*#?[ \\t]*\\d",
          minCount: 2,
        },
        {
          label: "Role prompt section",
          pattern: "^#{2,4}[^\\n]*\\b(?:role|system|persona)\\b",
        },
        /*
         * How the bare template fails: its answer and reflection spots hold
         * placeholder lines that start with "(". The two rules below need
         * real text after the heading, so the first non-blank line under it
         * must not start with "(", "#", "<" or "[". A copied but unfilled
         * template therefore fails on these rules, whatever its length, and
         * we do not have to guess a character count the template stays under.
         *
         * An answer counts in either shape:
         *   "### Answer" (or Output, ## to ####, bold allowed) with text on a
         *   later line, or
         *   "**Answer:** text" with the text on the same line.
         */
        {
          label: "Three answers, pasted in",
          pattern:
            "^[ \\t]*(?:(?:#{2,4}[ \\t]*)?(?:\\*\\*|__)?(?:answer|output)\\b[^\\n]*\\n(?:[ \\t]*\\n)*[ \\t]*[^\\s(#<\\[]" +
            "|(?:\\*\\*|__)(?:answer|output)[ \\t]*:?[ \\t]*(?:\\*\\*|__)[ \\t]*:?[ \\t]*[^\\s(#<\\[])",
          minCount: 3,
        },
        {
          label: "What I learned, in your own words",
          pattern:
            "^#{2,4}[^\\n]*(?:what[ \\t]+i[ \\t]+learn|learnings|reflection|takeaways?)[^\\n]*\\n(?:[ \\t]*\\n)*[ \\t]*[^\\s(#<\\[]",
        },
      ],
    },
  ],
};

export const AI_ENG_DAYS: AiEngDay[] = [
  {
    day: 1,
    title: "Prompt engineering",
    minutes: 25,
    video: { src: "/api/video/ai-eng-day-1.mp4", lang: "Hinglish", other: [{ lang: "English", src: "/api/video/ai-eng-day-1-en.mp4" }] },
    keyIdeas: [
      "Say who it's for, the format and the length.",
      "Show two or three examples, and it copies the pattern.",
      "Give it a role to set the tone.",
      "Treat the first answer as a draft.",
    ],
    tryTitle: "Try three prompts",
    trySub: "In ChatGPT, Claude or Gemini. Keep each answer.",
    tryIt: [
      { name: "Zero-shot", hint: "Ask plainly. Say who it's for, the format and the length.", example: "Summarise this meeting note in three bullet points for someone who missed it. Keep each under 20 words.\n\n(paste a meeting note)" },
      { name: "Few-shot", hint: "Show two examples first. Then the real one.", example: "Sort each ticket into Billing, Login or Bug. Reply with the category only.\n\nExample 1:\nTicket: I was charged twice.\nCategory: Billing\n\nExample 2:\nTicket: The reset link doesn't work.\nCategory: Login\n\nNow this one:\nTicket: The page goes blank when I click Save." },
      { name: "Role", hint: "Tell it who to be and who it's writing to.", example: "You are a calm support lead. Write to a customer whose order is five days late. Apologise once, give the new date, keep it under 120 words." },
    ],
    quickSteps: [
      "Create a repository on GitHub.",
      "Add the file day-01/prompts.md and paste your work.",
      "Commit. We check it in seconds.",
    ],
    intro:
      "A prompt is the text you give an AI model. Today you learn how to write prompts that get useful answers the first time. You need a free account on any chat app, such as ChatGPT, Claude or Gemini, and a free GitHub account. No code today.",
    sections: [
      {
        heading: "What a prompt is",
        body: [
          "An AI chat app runs a large language model. You type text. The model writes text back. The text you type is the prompt.",
          "The model has read a huge amount of writing. It predicts a likely reply to what you wrote. It does not know your company, your customer or your goal unless you tell it.",
          "So the prompt is your only lever. A better prompt gives a better answer. Prompt engineering just means writing prompts on purpose, and checking what comes back.",
        ],
      },
      {
        heading: "Why wording matters",
        body: [
          "Two prompts that look alike can get very different answers. A vague prompt makes the model guess. It fills the gaps with the most common, most generic reply.",
          "Compare \"Summarise this\" with \"Summarise this meeting note in three bullet points for my manager, and list any decisions and owners.\" The second one says what to produce, for whom, and how long. The model no longer has to guess.",
          "A good habit: before you press Enter, ask yourself what a new colleague would need to know to do this task well. Put that in the prompt.",
        ],
        example: {
          label: "Vague versus specific",
          prompt:
            "Summarise this meeting note in three bullet points for my manager. Then list each decision with its owner.\n\nNote: Team agreed to move the launch from 4 March to 11 March. The account manager will update the client. QA needs two more days for payments testing. Budget for ads stays the same.",
          answer:
            "- The launch moves from 4 March to 11 March.\n- QA needs two more days to test payments.\n- The ad budget does not change.\n\nDecisions:\n- New launch date 11 March. Owner: team.\n- Tell the client. Owner: account manager.",
        },
      },
      {
        heading: "Zero-shot prompts",
        body: [
          "A zero-shot prompt asks for a task with no examples. You describe the task and the model does it.",
          "Zero-shot works well for common tasks the model has seen many times: summarising, rewriting, translating, drafting a short email.",
          "It works less well when you want a very particular style or a fixed set of labels. Then the model may answer in its own way, not yours.",
        ],
        example: {
          label: "Zero-shot",
          prompt:
            "Write a short, polite email to a customer telling them their order will arrive two days late because of a supplier delay. Offer free delivery on their next order.",
        },
      },
      {
        heading: "Few-shot prompts",
        body: [
          "A few-shot prompt shows the model a few worked examples first, then gives it the real task. The examples teach the pattern you want.",
          "This is the easiest way to get a consistent format or consistent labels. Two to five examples are usually enough.",
          "Keep the examples in the same shape as the real task. If your examples are one line each, the answer will be one line too.",
        ],
        example: {
          label: "Few-shot: classifying support tickets",
          prompt:
            "Sort each support ticket into one category: Billing, Login, Bug or Other. Reply with the category only.\n\nExample 1:\nTicket: I was charged twice this month.\nCategory: Billing\n\nExample 2:\nTicket: The reset password link does not work.\nCategory: Login\n\nExample 3:\nTicket: The export button does nothing when I click it.\nCategory: Bug\n\nNow do this one:\nTicket: Can I change the email on my invoice?",
          answer: "Billing",
        },
      },
      {
        heading: "Giving the model a role",
        body: [
          "You can tell the model who to be. For example: \"You are a support lead at a software company.\" This sets the tone, the vocabulary and what the model pays attention to.",
          "Many tools also have a system prompt. It is a set of standing instructions that sits above the whole conversation. In a chat app you can get the same effect by putting the role and rules at the top of your first message.",
          "A role helps most when you add who the audience is and what a good answer looks like. \"You are an expert\" on its own adds little.",
        ],
        example: {
          label: "Role, audience and rules",
          prompt:
            "You are a support lead at a software company. You write to customers who are upset. Be calm and short. Do not blame the customer. Do not promise dates you cannot keep.\n\nWrite a reply to this customer: \"Your app logged me out three times today and I lost my work. This is the third week in a row.\"",
        },
      },
      {
        heading: "Be specific: format, length, audience",
        body: [
          "Most weak answers come from missing details. Three details fix most of them.",
          "Format: say what shape you want. A table, bullet points, a numbered list, an email with a subject line, or plain text with no headings.",
          "Length: give a number. \"Under 100 words\", \"three bullet points\" or \"one sentence\" work much better than \"short\".",
          "Audience: say who will read it. An answer for a new joiner looks different from an answer for a finance director.",
          "It also helps to give the model your material, not just the task. Paste the meeting note, the customer message or the policy text into the prompt.",
        ],
      },
      {
        heading: "Iterate: the first answer is a draft",
        body: [
          "Treat the first answer as a draft. Read it, decide what is wrong, and say so in your next message.",
          "Be precise about the fix. \"Make it better\" gives a random change. \"Cut it to 80 words and remove the apology in the first line\" gives the change you want.",
          "If you keep correcting the same thing, move that instruction into the first prompt next time. Over a week you build prompts you can reuse.",
          "Always check facts, numbers and names. The model can state wrong things in a confident voice.",
        ],
      },
      {
        heading: "Common mistakes",
        body: [
          "Asking for too much at once. Split a big job into steps and run them one by one.",
          "Leaving out the material. The model cannot summarise a document it has not seen.",
          "No length or format. You get a long, generic answer.",
          "Trusting the answer without reading it. Check anything you will send to a customer or a manager.",
          "Pasting private data. Follow your company's rules on what you may put into an AI tool. When in doubt, remove names, numbers and customer details first.",
        ],
      },
    ],
    task: {
      summary:
        "Write three prompts in any chat app: a zero-shot prompt, a few-shot prompt with at least two examples, and a role prompt. Copy each prompt and the answer you got into day-01/prompts.md in a GitHub repository of your own, add what you learned, and push it.",
      steps: [
        "Sign in to github.com. If you have no account, create a free one.",
        "Create a repository: click the + at the top right, then New repository. Give it any name, for example ai-engineering. Public or Private both work. Tick Add a README file, and click Create repository.",
        "Easy path, on the website: in your new repository click Add file, then Create new file. In the name box type day-01/prompts.md. Typing the slash makes the day-01 folder for you.",
        "Copy the starter file below and paste it into the big text box.",
        "Open ChatGPT, Claude or Gemini in another tab. Write each of the three prompts there, using your own work tasks if you can. Replace every line in brackets in the file with your real prompt and the real answer you got. Do not leave any bracketed placeholder lines.",
        "Under \"What I learned\", write two or three sentences in your own words.",
        "Click Commit changes, keep the message or type \"Day 1 prompts\", and click Commit changes again. Your file is now pushed.",
        "Command-line option, if you already use git: run git clone with your repository's URL, then cd into the folder, mkdir day-01, save the filled-in file as day-01/prompts.md, then run: git add day-01/prompts.md, git commit -m \"Day 1 prompts\", git push.",
        "Come back here and run the check. If something is missing, the check tells you what. Edit the file on GitHub (the pencil icon), commit again, and re-run the check.",
      ],
      templates: [{ path: "day-01/prompts.md", text: DAY_1_TEMPLATE }],
    },
    rules: DAY_1_RULES,
  },
  DAY_2,
];

/** The /api/video files the days play, in every language, e.g. "ai-eng-day-1-en.mp4": the video route lets the course's learners play these. */
export const aiEngVideoFiles: ReadonlySet<string> = new Set(
  AI_ENG_DAYS.flatMap((d) => [d.video.src, ...(d.video.other ?? []).map((o) => o.src)])
    .map((src) => /^\/api\/video\/([a-z0-9-]+\.mp4)$/.exec(src)?.[1]).filter((f): f is string => !!f),
);

/** Later days, named only, so the course page can show what is coming. */
export const AI_ENG_UPCOMING: string[] = [
  "Getting structured output (JSON)",
  "Giving the model your documents (RAG basics)",
  "Tools and function calling",
  "Testing and evaluating AI answers",
  "Building a small AI assistant for your team",
];

export function aiEngDay(n: number): AiEngDay | null {
  return AI_ENG_DAYS.find((d) => d.day === n) ?? null;
}
