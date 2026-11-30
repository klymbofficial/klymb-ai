import type { ClassifyVisual, CourseModule, DecisionVisual, SequenceVisual } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const CLASSIFY_THESE: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "open", label: "Could be open" },
    { id: "internal", label: "Internal" },
    { id: "confidential", label: "Confidential / personal" },
  ],
  items: [
    { text: "Number of stores in each city, from the annual report", bucket: "open", why: "Already public and about the organisation, not individuals. The owner still confirms." },
    { text: "Internal list of open support tickets with the agent handling each", bucket: "internal", why: "Not personal data about customers, but not for the public. Internal use only." },
    { text: "Customer list with names, addresses and phone numbers", bucket: "confidential", why: "Identifies individuals and could be misused. Confidential and personal data." },
    { text: "District-wise count of members, with no member details", bucket: "open", why: "Aggregated and not identifying, as long as counts are not tiny. A candidate for broader use." },
    { text: "Salary records of staff", bucket: "confidential", why: "Personal and financial data about identifiable employees." },
    { text: "Draft budget before the board approves it", bucket: "internal", why: "Not personal, but premature release could harm the business. Restricted until approved." },
  ],
};

const SHARE_FLOW: SequenceVisual = {
  kind: "sequence",
  actors: [
    { id: "req", label: "Requester" },
    { id: "an", label: "Analyst" },
    { id: "own", label: "Data owner" },
    { id: "it", label: "IT" },
  ],
  scenarios: [
    {
      name: "Approved with conditions",
      messages: [
        { from: "req", to: "an", label: "Asks for data", note: "Which data, for what purpose, for how long, who will use it." },
        { from: "an", to: "an", label: "Checks it is complete and logs it", style: "self", note: "Number and date in the register. Finds the dataset and its classification." },
        { from: "an", to: "own", label: "Routes a one-page summary", note: "What is asked, why, the classification, any personal data, what is missing." },
        { from: "own", to: "an", label: "Approves with conditions", style: "return", note: "For example: aggregated to city level, no names, only for the stated purpose." },
        { from: "an", to: "it", label: "Asks for exactly what was approved" },
        { from: "it", to: "an", label: "Delivers the extract", style: "return" },
        { from: "an", to: "req", label: "Sends it by the approved channel, with the conditions", style: "return", note: "Records the date, channel and conditions." },
      ],
    },
    {
      name: "Narrowed",
      messages: [
        { from: "req", to: "an", label: "Asks for 'all customer data' for analysis" },
        { from: "an", to: "an", label: "Finds it vague", style: "self", note: "No purpose and no limit on use." },
        { from: "an", to: "req", label: "Asks for purpose and the fields needed", style: "error" },
        { from: "req", to: "an", label: "Replies: counts by city and month would do", style: "return" },
        { from: "an", to: "own", label: "Routes the narrower request" },
        { from: "own", to: "an", label: "Approves", style: "return" },
        { from: "an", to: "req", label: "Sends the counts", style: "return", note: "Less data, less risk, and it met the real need." },
      ],
    },
  ],
};

const ROUTING: DecisionVisual = {
  kind: "decision",
  start: "class",
  nodes: {
    class: {
      question: "What is the dataset's classification?",
      options: [
        { label: "Open", next: "open" },
        { label: "Internal", next: "internal" },
        { label: "Confidential or personal data", next: "personal" },
      ],
    },
    open: {
      outcome: "Share through the open route",
      text: "Point the requester to the published copy or catalogue entry. Log the request so you can see what people ask for.",
      tone: "success",
    },
    internal: {
      question: "Is the requester inside the organisation with a clear purpose?",
      options: [
        { label: "Yes", next: "owner" },
        { label: "No or unclear", next: "ask" },
      ],
    },
    owner: {
      outcome: "Route to the owner",
      text: "The owner decides. Conditions of use are written down.",
      tone: "primary",
    },
    ask: {
      outcome: "Return for more information",
      text: "Ask for the purpose, the fields needed and who will use the data, then route it.",
      tone: "primary",
    },
    personal: {
      question: "Can the purpose be met with aggregated or de-identified data?",
      options: [
        { label: "Yes", next: "minimise" },
        { label: "No, individual records are essential", next: "strict" },
      ],
    },
    minimise: {
      outcome: "Offer the reduced version",
      text: "Suggest aggregation or removing direct identifiers, and route that version to the owner. Less risk, and usually enough.",
      tone: "success",
    },
    strict: {
      outcome: "Owner decides, with a privacy check",
      text: "Route to the owner and flag it to the privacy lead. Written conditions are essential: purpose, period, security, no onward sharing.",
      tone: "danger",
    },
  },
};

export const m9: CourseModule = {
  slug: "classification-and-sharing",
  number: 9,
  title: "Classification, access and sharing",
  summary: "How to label data by sensitivity, give people only the access they need, and run a sharing request from first message to recorded decision.",
  minutes: 28,
  blocks: [
    h2("why", "Two ways to get it wrong"),
    p("Data fails in two opposite ways. In the first it is locked away, so a team that could use it to serve customers better cannot get it, because nobody knows who can say yes. In the second it leaks: a customer file is forwarded on a chat app and ends up where it should not."),
    p("One set of habits makes both less likely: **label data by how sensitive it is, give people the access they need and no more, and move data only through a recorded path.**"),
    warn("This module gives general practice. The levels, thresholds and approval rules that apply to you come from your organisation's policies. Where they differ, follow them, and where they are silent, ask the data owner or the privacy lead.", "Use your organisation's actual rules"),

    h2("classification", "Classification: a label that tells people how to treat the data"),
    p("**Data classification** puts each dataset into a level based on the harm its release could cause. The level then decides who may see it, how it travels and how long it is kept. Policies usually define three to five levels. This is the idea, with example names:"),
    table(
      ["Level (example)", "Meaning", "Typical examples"],
      [
        ["Open", "Safe to publish; no individual identified", "Published reports; store counts"],
        ["Internal", "For use inside the organisation for its work", "Work trackers, draft figures"],
        ["Confidential / personal", "Release could harm people or the business", "Customer records, staff pay, health or financial details"],
      ],
      "An illustration only. Use your organisation's scheme.",
    ),
    h3("Four questions that find the level"),
    ol(
      "**Does it identify a person?** Name, phone, address, ID number, account number, photograph, health data, or a combination that points to one person.",
      "**Would release cause harm** to a person, the business or the public?",
      "**Does a law or contract already cover it?**",
      "**Is it already public?** A published figure is open, but the file it came from may not be.",
    ),
    p("You propose a level with a reason. The **owner confirms it**. Record it in the inventory and catalogue entry so the level follows the data."),
    visual(
      "Which level would you propose?",
      "Place each dataset at the level you would propose to the owner.",
      CLASSIFY_THESE,
      "You will often be unsure. Propose, give your reason and let the owner decide. The reason matters more than the label.",
    ),

    h2("access", "Access: least privilege"),
    p("Classification says how sensitive the data is. **Access control** decides who can reach it. The guiding idea is **least privilege**: each person gets the access they need for their job and no more, for as long as they need it."),
    ul(
      "**Ask through the owner**, and say what you need and for how long. Prefer access to an approved analytics environment over a copy.",
      "**Use your own account.** Never share a login or borrow someone's.",
      "**Prefer time-limited access** for a project, with an end date.",
      "**Tell people when you change role or leave** so access is removed. Old access that nobody reviews is a common source of incidents.",
      "**Treat 'view' and 'download' as different rights.** If you only need to look, do not ask to export.",
    ),
    p("Module 13 covers how organisations manage identity and access. Your part is to ask for the minimum and use it properly."),

    h2("reduce", "Reducing risk without refusing"),
    table(
      ["Technique", "What it does", "Watch out for"],
      [
        ["Minimise", "Share only the fields needed for the stated purpose", "Requesters often ask for everything 'just in case'"],
        ["Aggregate", "Share counts and totals instead of individual rows", "Very small counts can identify a person"],
        ["Remove direct identifiers", "Take out names, phone and ID numbers", "Other fields together can still identify someone"],
        ["Pseudonymise", "Replace identifiers with a code and keep the key separately", "The data is still personal data, and the key must be protected"],
        ["Share a view, not a copy", "Give controlled access instead of sending a file", "Needs IT and agreed rules; uncontrolled copies are the usual leak"],
      ],
    ),
    note("Data with the names taken out can still identify a person. A list with city, age band and a rare condition may point to exactly one person in a small group. Treat 'we removed the names' as a start, not a finish."),

    h2("request", "Running a sharing request"),
    p("A repeatable path makes sharing both safer and faster. Press through the two cases."),
    visual(
      "Two requests, two outcomes",
      "Choose a scenario, then step through who sends what to whom.",
      SHARE_FLOW,
      "In both cases the analyst does not decide. The analyst makes sure the request is complete, gets it to the owner, records the decision and delivers exactly what was approved.",
    ),
    ol(
      "**Receive and log** with a number and date. Use email or a form, not a phone call.",
      "**Check it is complete**: who, which data, which fields, what purpose, how long, who will use it.",
      "**Identify the data** in the inventory and note its classification and any personal data.",
      "**Route it** to the owner with a one-page summary.",
      "**Record the decision**: approved, approved with conditions, rejected or more information needed, with reason, approver and date.",
      "**Fulfil exactly what was approved**, through an approved channel, with the conditions attached.",
      "**Close and review.** Record the date delivered. Diarise the end of any time-limited approval.",
    ),
    visual(
      "How should this request be routed?",
      "Answer each question to see the route.",
      ROUTING,
      "Classification decides the route. Without the label, every request becomes a debate.",
    ),
    table(
      ["Register field", "Example"],
      [
        ["Request number, date", "SR-2026-031, 14 Jan"],
        ["Requester, team", "Regional marketing"],
        ["Dataset and fields", "Orders by city and month"],
        ["Purpose, period", "Plan regional offers; six months"],
        ["Classification, personal data?", "Internal; none once aggregated"],
        ["Decision, by whom, when, conditions", "Approved, Head of Customer Marketing, 20 Jan; aggregated only; no onward sharing"],
        ["Fulfilled: date, channel", "22 Jan; shared analytics workspace"],
        ["Review or expiry", "20 July: check data deleted"],
      ],
    ),
    tip("Every rejection needs a short written reason. A rejection with no reason produces a second, angrier request. A rejection that offers a narrower option often ends the matter."),

    h2("shortcuts", "Shortcuts that cause leaks"),
    ul(
      "**Files on chat apps and personal email.** Fast, untraceable and impossible to withdraw.",
      "**Copies with no owner.** Once a file is in someone's folder, nobody knows it exists, so it is never deleted.",
      "**Approvals by phone.** *The director said yes on the phone* is not a record.",
    ),
    example("A regional manager asks for a list of loyalty members with phone numbers, to call before the festival. The analyst logs the request, sees personal data and offers two routes: counts by store today, or the named list after the owner's written approval and a conditions note. The manager takes the counts and later asks for named lists for two stores. Both are recorded.", "Offer a path, not a refusal"),

    exercise({
      title: "Handle a request",
      brief: "On Monday an email arrives from a partner company: \"Please send us the complete list of customers who bought gift cards last year, with names, emails and amounts, as soon as possible, for a joint promotion.\" The dataset is in your inventory. Its owner is the Head of Customer Marketing. It has not been classified.",
      tasks: [
        "Say what you would check before routing it.",
        "Propose a classification and say why.",
        "Suggest a lower-risk option and write the line you would use.",
        "List the fields of the register entry.",
      ],
      hints: [
        "Ask what the promotion really needs. Does it need names, or reach?",
        "The partner is outside the organisation. Is there a contract?",
      ],
      model: [
        "Check: who is asking and with what authority; the purpose and period; which fields are really needed; whether a contract exists with the partner; whether the notice customers saw covers sharing with partners.",
        "Confidential / personal: it identifies customers by name and email and includes purchases. Flag it to the owner and the privacy lead.",
        "Offer an aggregated version, such as counts by city and amount band, or have the organisation send the promotion itself to customers who agreed, so the partner never receives the list. Line: *Thanks. To plan the promotion, could we start with counts by city and amount band? If you need named records, please tell us why and we will send it for approval with the conditions of use.*",
        "Register: number and date; requester and organisation; dataset and fields; purpose and period; classification and personal data; routed to and date; decision, approver and date; conditions; fulfilment date and channel; review or expiry.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Who decides the classification of a dataset?",
        options: [
          "The analyst alone",
          "The analyst proposes with a reason, and the data owner confirms",
          "IT, because it stores the data",
          "The requester",
        ],
        answer: 1,
        why: "You propose, the owner decides, and then it is recorded.",
      },
      {
        q: "What does least privilege mean?",
        options: [
          "Everyone gets full access for speed",
          "People get the access they need for their job, for as long as they need it, and no more",
          "Only managers get access",
          "No one gets access",
        ],
        answer: 1,
        why: "Limiting access limits the damage from mistakes and misuse.",
      },
      {
        q: "A senior manager phones and says to send a customer file to a partner today. What do you do?",
        options: [
          "Send it, since the instruction came from above",
          "Politely log it and route it for written approval, explaining that the record protects them too",
          "Ignore the call",
          "Send half the data",
        ],
        answer: 1,
        why: "Speed is fine, but approvals must be recorded. Make the proper path quick.",
      },
      {
        q: "A requester wants a list 'with the names removed'. What is the main risk to remember?",
        options: [
          "None",
          "Other fields together, such as city, age band and a rare condition, can still identify a person",
          "The file will be too small",
          "Removing names breaks the data dictionary",
        ],
        answer: 1,
        why: "Combinations of ordinary fields can point to one person, particularly in small groups.",
      },
      {
        q: "A request is rejected. What should the analyst do?",
        options: [
          "Delete it from the register",
          "Record the decision and reasons, tell the requester and, where possible, offer a narrower option",
          "Say nothing",
          "Send part of the data anyway",
        ],
        answer: 1,
        why: "A rejection with a reason and a narrower option often settles the real need.",
      },
    ),

    takeaways(
      "Classification gives each dataset a level that decides who may see it and how it travels. You propose; the owner decides.",
      "Least privilege: ask the owner for the access you need, for as long as you need it, and use your own account.",
      "Reduce risk without refusing: minimise, aggregate, remove identifiers, or share a view rather than a copy. Check small counts.",
      "Run every request through the same steps: receive, check, identify, route, record, fulfil exactly, close.",
      "Keep a sharing register, and give a reason for every rejection.",
      "Make the right path quicker than the shortcut. A phone approval is not a record.",
    ),

    h2("references", "References and further reading"),
    refs(S.dama, S.rules),
  ],
};
