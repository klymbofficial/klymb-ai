import type { ClassifyVisual, CompareVisual, CourseModule, DecisionVisual } from "../types";
import { h2, h3, p, ul, ol, tip, warn, example, table, code, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const OBJECTIONS: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "fear", label: "Fear of blame" },
    { id: "load", label: "Workload" },
    { id: "control", label: "Control of data" },
  ],
  items: [
    { text: "\"If we publish the numbers, someone will use them against us.\"", bucket: "fear", why: "The worry is about consequences. Reassure with the access level: the entry can be restricted, and use conditions are written down." },
    { text: "\"We have no staff to fill all these forms.\"", bucket: "load", why: "A real constraint. Offer to draft it yourself from existing files and ask only for a review." },
    { text: "\"This is our data. Why should another department see it?\"", bucket: "control", why: "Ownership is not being taken. Explain that the owner still decides every request and that you only keep the record." },
    { text: "\"Our figures are not clean yet. We'll send it later.\"", bucket: "fear", why: "Often hidden embarrassment about quality. Show that the first step is to describe the data as it is, with known gaps noted." },
    { text: "\"The clerk who knows this is on leave for two weeks.\"", bucket: "load", why: "Capacity, not refusal. Agree a date and a second person, and write both in the tracker." },
    { text: "\"Nobody told us we have to share anything.\"", bucket: "control", why: "A question about authority. Show the policy and name the Nodal Officer or the CDM lead who can confirm it." },
  ],
};

const ESCALATE: DecisionVisual = {
  kind: "decision",
  start: "asked",
  nodes: {
    asked: {
      question: "Have you asked in writing, with a clear date, at least twice?",
      options: [
        { label: "Yes", next: "reason" },
        { label: "No", next: "again" },
      ],
    },
    again: {
      outcome: "Ask again, in writing",
      text: "Send a short, friendly reminder with the date and the exact thing you need. Phone calls are fine as a courtesy, but follow up by email so there is a record.",
      tone: "primary",
    },
    reason: {
      question: "Do you know why it is stuck?",
      options: [
        { label: "Yes, a clear blocker", next: "blocker" },
        { label: "No, silence", next: "nodal" },
      ],
    },
    blocker: {
      question: "Can you remove the blocker yourself?",
      options: [
        { label: "Yes (a template, a call, a draft)", next: "help" },
        { label: "No (a decision or a resource)", next: "nodal" },
      ],
    },
    help: {
      outcome: "Remove it and keep going",
      text: "Draft the form, offer to sit with them for an hour, simplify the ask. Note what you did in the tracker.",
      tone: "success",
    },
    nodal: {
      outcome: "Raise with the Nodal Officer",
      text: "Tell the Nodal Officer what is needed, since when, and what you have tried. If it is still stuck after an agreed date, tell your CDM lead and let them escalate.",
      tone: "primary",
    },
  },
};

const TONE: CompareVisual = {
  kind: "compare",
  options: [
    { id: "order", label: "Giving orders", summary: "\"You must send it by Friday.\"" },
    { id: "ask", label: "Asking with a reason and a date", summary: "\"To finish the department's entry for the review on the 20th, could you send the list by Friday?\"" },
    { id: "wait", label: "Waiting politely", summary: "\"Whenever you get a moment, it would be nice if...\"" },
  ],
  dimensions: [
    { label: "Effect on the officer", values: { order: "Defensive: you have no authority over them", ask: "Cooperative: they see why and by when", wait: "Relaxed: no reason to prioritise" } },
    { label: "Effect on the deadline", values: { order: "Often met on paper, with low-quality work", ask: "Usually met, with a better result", wait: "Missed, and nobody is surprised" } },
    { label: "Your position", values: { order: "Overstepping your role", ask: "A colleague with a clear need", wait: "Easy to ignore" } },
  ],
  situations: [
    { label: "A Section Officer has not replied for ten days to a request for a dataset list the review depends on", best: "ask", why: "A reason and a date turn a vague request into a task. If it is still ignored, escalate through the Nodal Officer." },
  ],
};

export const m6: CourseModule = {
  slug: "working-with-departments",
  number: 6,
  title: "Working with departments",
  summary: "How to run meetings, workshops and follow-ups so that departments actually send what you need, and how to handle resistance without overstepping.",
  minutes: 28,
  blocks: [
    h2("why", "Most of the job is people"),
    p("A steward can have a perfect template and still get nothing back. Departments have their own pressures: a flood season, an audit, an election duty, a vacant post. You are the person from outside asking for time. How you ask decides how much you get."),
    p("The ToR makes this central: you are to be the *primary coordination and liaison resource* between departments and the CDM, support consultations and workshops, and keep records of engagements and follow-ups. This module is about doing that well."),

    h2("map", "Know who matters"),
    p("In every department a handful of people decide whether your work moves: those who can approve, those who hold the data, and those who can block. A simple **stakeholder map** keeps you from spending all your time with the friendly people and none with the decisive ones."),
    table(
      ["Person", "Role in your work", "What they care about", "How often to meet"],
      [
        ["Nodal Officer", "Your door into the department", "Not being embarrassed; looking effective to seniors", "Weekly"],
        ["DDO", "Signs off", "Accuracy, compliance, no surprises", "Fortnightly, short"],
        ["Data Owner (programme head)", "Knows the data and decides on sharing", "Scheme performance; protecting beneficiaries", "As needed, in their time"],
        ["Section clerk / data entry staff", "Hold the practical detail", "Workload; being blamed for errors", "Often, informally"],
        ["IT contact or vendor", "Provides extracts and fixes", "Clear, specific requests", "As needed"],
      ],
      "A made-up map. Build your own for each assigned department in your first two weeks.",
    ),
    tip("The most useful person is often the clerk who actually opens the files every day. Take their name, thank them by name in your reports, and ask for their corrections first."),

    h2("meetings", "Meetings that produce something"),
    p("A meeting that ends without a named person, a task and a date has not happened. Use the same shape every time."),
    h3("Before: send an agenda"),
    code("text", "Meeting note, sent two days before", `Subject: Data inventory review, Dept of Rural Services, Tuesday 11 am

Dear Ms Das,

Our purpose on Tuesday is to confirm the draft list of your department's datasets
(attached) and agree who will provide what is missing.

We would like to cover:
1. Datasets we have listed (10 minutes)
2. Gaps and questions (15 minutes)
3. Who sends what, and by when (5 minutes)

It would help if the Data Owners for the scholarship and pension schemes could join.

Regards,
[name], Data Steward, Centre for Data Management`),
    h3("During: write as you go"),
    ul(
      "Note **decisions**, **actions** (who, what, by when) and **open questions**.",
      "Say the actions aloud before the meeting ends: *So Mr Bora will send the payment system list by Friday, and I will send the catalogue template tomorrow.*",
    ),
    h3("After: minutes in 24 hours"),
    code("text", "Minutes, sent within a day", `Subject: Minutes: Data inventory review, Tuesday

Decisions
- The pension payment file will be listed as a separate dataset.

Actions
| Action                                  | Who        | By       |
| Send the list of IT systems             | Mr Bora    | Fri 24   |
| Send catalogue template and examples    | Steward    | Wed 22   |

Open questions
- Who owns the grievance register? (Nodal Officer to find out.)

Please reply by Thursday if anything is wrong.`, "If nobody replies, the minutes stand. That is how you protect everyone's memory."),
    h3("The action tracker"),
    p("Every action goes into one tracker per department, which you keep up to date. This is the same tracker you will report from in Module 7."),
    table(
      ["No.", "Action", "Owner", "Due", "Status", "Notes"],
      [
        ["14", "Send list of IT systems", "Mr Bora", "24 Jan", "Overdue 3 days", "Reminded 27 Jan"],
        ["15", "Send catalogue template", "Steward", "22 Jan", "Done", ""],
        ["16", "Confirm owner of grievance register", "Nodal Officer", "26 Jan", "Open", ""],
      ],
    ),

    h2("tone", "How to ask"),
    p("You have no authority to order anyone. What you have is a reason, a date and a good relationship. Compare three ways of making the same request."),
    visual(
      "Order, ask or wait?",
      "Look at what each style does, then pick the situation to check your answer.",
      TONE,
      "Asking with a reason and a date is not soft. It is the most reliable way to get something done by someone who does not report to you.",
    ),
    p("Some habits that help:"),
    ul(
      "**Ask for one thing at a time**, and for something that already exists.",
      "**Give a deadline tied to a reason:** *for the review on the 20th.*",
      "**Offer to do the work:** draft the form and ask them to check it.",
      "**Thank in writing**, and copy their senior when it is deserved.",
      "**Use plain language.** Governance jargon sounds like extra work. *A list of your datasets* beats *a data asset inventory.*",
    ),

    h2("resistance", "When departments push back"),
    p("Resistance rarely says *no*. It says *later*, or *not our data*, or goes silent. Behind it there are usually three reasons: fear of being blamed, too much work, or worry about losing control. Sort these and the right answer is usually clear."),
    visual(
      "What is really behind it?",
      "Place each remark under the worry it really expresses.",
      OBJECTIONS,
      "Treat the worry, not the words. A person worried about blame needs reassurance. A person short of time needs help.",
    ),
    h3("Escalation, without drama"),
    visual(
      "When it is stuck: what next?",
      "Answer each question to see where the path leads.",
      ESCALATE,
      "Escalation is a last step, and it should never be a surprise. The department should always hear it from you first.",
    ),
    warn("Do not send a complaint about a department to its seniors yourself. Go through the Nodal Officer and your CDM lead. The CDM decides how and when to escalate, because it carries the relationship with the whole department.", "Not your call to go over heads"),

    h2("workshops", "Workshops, awareness and handholding"),
    p("The ToR also asks you to support consultations, workshops, awareness campaigns and handholding. These are not performances. They exist so that people can do something afterwards."),
    ol(
      "**Decide the one thing** participants should be able to do: *fill a catalogue entry for their dataset.*",
      "**Keep it hands-on.** Twenty minutes of explanation, forty minutes of practice on their own data.",
      "**Bring examples from this department**, with permission, not from elsewhere.",
      "**Give a one-page guide** they can keep, with the template and a named contact.",
      "**Follow up within a week** with a short message and an offer of help to anyone stuck.",
      "**Record it**: date, who attended, what was covered, what was agreed.",
    ),
    p("Handholding means sitting beside someone for an hour and doing the first one together. It looks slow and works better than any circular."),
    h3("Keeping an engagement log"),
    table(
      ["Date", "Department", "Who", "Type", "What happened", "Next step and date"],
      [
        ["12 Jan", "Rural Services", "Ms Das, Mr Bora", "Meeting", "Agreed to list pension payment file separately", "IT list, 24 Jan"],
        ["19 Jan", "Rural Services", "7 section staff", "Workshop", "Practised catalogue entries on scholarship data", "Entries due, 2 Feb"],
      ],
      "The ToR asks you to maintain accurate records of engagements, decisions and follow-up actions. This log is that record.",
    ),
    example("A Data Owner has ignored three emails. The steward visits, brings a half-completed catalogue entry, and says: *I have filled most of it from your scheme page. Can you check these three lines?* Ten minutes later it is done. The fourth email would not have worked, and the visit did.", "Make it easy to say yes"),

    exercise({
      title: "A stuck request",
      brief: "You asked the Section Officer of a (fictional) Land Records section three times in three weeks for a list of the datasets and registers they maintain. You have had no reply. The CDM review of this department is in nine days. The Nodal Officer is friendly but busy.",
      tasks: [
        "List the possible reasons behind the silence.",
        "Write the short message you would send now.",
        "Say what you would do if there is no reply in three days.",
        "Name who should hear about it, and who should not yet.",
      ],
      hints: [
        "Think about the three worries from this module: blame, workload, control.",
        "Make the next step as small as you can.",
      ],
      model: [
        "Reasons: too busy or short-staffed; worried the list will expose gaps; unsure who should reply; the emails went to a shared inbox; thinks it is not their job.",
        "Message: *Dear Mr Kalita, I am preparing the department's entry for the CDM review on the 24th. I have drafted a list from your scheme page, attached. Could you tell me which items are missing or wrong? A reply by Thursday would let me finish in time. I am happy to call for ten minutes if easier. Regards, [name]*",
        "If silent after three days: phone the section, then raise it with the Nodal Officer in a short note listing what is needed, since when and by what date. Offer to visit.",
        "Tell the Nodal Officer first. Your CDM lead should know it may affect the review date. Do not write to the Section Officer's seniors yourself.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "What makes a meeting effective by the end?",
        options: [
          "Everyone agrees with each other",
          "Decisions, actions with a name and a date, and open questions are said aloud and written down",
          "It runs for the full hour",
          "A long presentation was given",
        ],
        answer: 1,
        why: "A meeting without named actions and dates has not produced anything. Read them out before the end, and send minutes within a day.",
      },
      {
        q: "A Data Owner says: 'This is our data, why should others see it?' What is the underlying worry?",
        options: ["Workload", "Loss of control over their data", "Cost", "Technology"],
        answer: 1,
        why: "It is a worry about control. The answer is that the owner still decides every sharing request, and you keep the record.",
      },
      {
        q: "A section has not replied to three written requests. What is the right order of steps?",
        options: [
          "Write to the department head immediately",
          "Find out the reason, make the ask smaller, offer help, then raise it with the Nodal Officer and tell your CDM lead",
          "Stop asking",
          "Do the work in their name",
        ],
        answer: 1,
        why: "Remove the blocker yourself where you can. If it is still stuck, go through the Nodal Officer. Your CDM lead decides on further escalation.",
      },
      {
        q: "What should a workshop leave participants with?",
        options: [
          "A certificate",
          "The ability to do one specific task, a one-page guide and a named contact",
          "Slides to read later",
          "A promise to cooperate",
        ],
        answer: 1,
        why: "A workshop is for doing, not hearing. Pick one thing participants can do afterwards, practise it on their own data and leave a guide.",
      },
      {
        q: "Why keep an engagement log?",
        options: [
          "To check up on officers",
          "To have an accurate record of meetings, decisions and follow-ups, as the ToR asks, and to report from it",
          "Because every steward does",
          "To replace the action tracker",
        ],
        answer: 1,
        why: "The log is the record of your work with each department and the source for your reports.",
      },
    ),

    takeaways(
      "Map the people who approve, hold the data and can block. Spend time with the decisive ones, and with the clerk who knows the files.",
      "Every meeting has an agenda before, written decisions and actions during, and minutes within a day.",
      "Ask with a reason and a date, and offer to do part of the work. You cannot order and you should not wait.",
      "Resistance usually hides one of three worries: blame, workload or control. Treat the worry.",
      "Escalate last, through the Nodal Officer and your CDM lead, and never let the department be surprised.",
      "Keep an action tracker and an engagement log for every department.",
    ),

    h2("references", "References and further reading"),
    refs(S.dama, S.asdp2026Sentinel),
  ],
};
