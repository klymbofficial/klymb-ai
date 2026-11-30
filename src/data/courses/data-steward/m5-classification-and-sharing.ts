import type { ClassifyVisual, CourseModule, DecisionVisual, SequenceVisual } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const SHARING_FLOW: SequenceVisual = {
  kind: "sequence",
  actors: [
    { id: "req", label: "Requester" },
    { id: "stew", label: "Steward" },
    { id: "own", label: "Data Owner" },
    { id: "ddo", label: "DDO" },
    { id: "it", label: "IT" },
  ],
  scenarios: [
    {
      name: "Approved with conditions",
      messages: [
        { from: "req", to: "stew", label: "Sends request", note: "Which data, for what purpose, for how long, who will use it." },
        { from: "stew", to: "stew", label: "Checks it is complete", style: "self", note: "Logs it in the register with a number and date. Looks up the dataset and its classification." },
        { from: "stew", to: "own", label: "Routes it with a summary", note: "One page: what is asked, why, the classification, any personal data, what the steward found missing." },
        { from: "own", to: "ddo", label: "Recommends approval with conditions", note: "For example: aggregated to district level, no names, use only for the stated purpose." },
        { from: "ddo", to: "stew", label: "Approves", style: "return", note: "The decision and its conditions are written down and signed." },
        { from: "stew", to: "it", label: "Asks for the extract", note: "Exactly what was approved, nothing more." },
        { from: "it", to: "stew", label: "Delivers the extract", style: "return" },
        { from: "stew", to: "req", label: "Sends it by the approved channel, with conditions", style: "return", note: "The steward records the date, the channel and the conditions in the register." },
      ],
    },
    {
      name: "Rejected",
      messages: [
        { from: "req", to: "stew", label: "Sends request", note: "Asks for the full beneficiary list with names and bank details, for 'analysis'." },
        { from: "stew", to: "stew", label: "Checks it, finds it vague", style: "self", note: "No stated purpose and no limit on use." },
        { from: "stew", to: "req", label: "Asks for purpose and fields needed", style: "error", note: "Return an incomplete request promptly, say exactly what is missing." },
        { from: "req", to: "stew", label: "Replies: wants it all", style: "return" },
        { from: "stew", to: "own", label: "Routes it with the gap noted" },
        { from: "own", to: "ddo", label: "Recommends rejection", note: "More data than the purpose needs." },
        { from: "ddo", to: "stew", label: "Rejects with reasons", style: "return" },
        { from: "stew", to: "req", label: "Communicates the decision and the reasons", style: "return", note: "Records the rejection and reasons. Tells the requester they can send a narrower request." },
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
        { label: "Open (no restriction)", next: "open" },
        { label: "Restricted / internal", next: "restricted" },
        { label: "Confidential or contains personal data", next: "personal" },
      ],
    },
    open: {
      outcome: "Share through the open route",
      text: "Point the requester to the published copy, or the catalogue entry. Still log it if a request was made, so you can see what people ask for.",
      tone: "success",
    },
    restricted: {
      question: "Is the requester inside government with a clear purpose?",
      options: [
        { label: "Yes", next: "owner" },
        { label: "No or unclear", next: "ask" },
      ],
    },
    owner: {
      outcome: "Route to the Data Owner",
      text: "Owner decides, with the DDO as the department's approver. Conditions of use are written down.",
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
      text: "Suggest aggregation, or removing direct identifiers, and route that version to the owner and DDO. Less risk, and usually enough.",
      tone: "success",
    },
    strict: {
      outcome: "Owner and DDO decide, with a privacy check",
      text: "Route to the owner and DDO and flag it to the DPDP compliance contact at the CDM or in the department. Written conditions are essential: purpose, period, security, no onward sharing.",
      tone: "danger",
    },
  },
};

const CLASSIFY_THESE: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "open", label: "Could be open" },
    { id: "restricted", label: "Restricted" },
    { id: "sensitive", label: "Sensitive / personal" },
  ],
  items: [
    { text: "Number of schools in each district, from the annual census", bucket: "open", why: "Aggregate, public-interest counts with no individual in them are the usual candidates for openness. The owner still confirms." },
    { text: "Internal list of pending files in a section, with the officers dealing with them", bucket: "restricted", why: "Not personal data about citizens, but not for the public either. Restricted to the department." },
    { text: "Beneficiary list: name, address, bank account and amount", bucket: "sensitive", why: "Identifies individuals and includes financial details. Sensitive and personal data." },
    { text: "District-wise count of scholarships sanctioned, with no student details", bucket: "open", why: "Aggregated and not identifying. Check small counts, but a district total is usually safe." },
    { text: "Medical certificate scans attached to disability pension applications", bucket: "sensitive", why: "Health information about identifiable people. Among the most sensitive data a department holds." },
    { text: "Draft budget estimates before Cabinet approval", bucket: "restricted", why: "Not personal, but premature release could cause harm. Restricted until approved." },
  ],
};

export const m5: CourseModule = {
  slug: "classification-and-sharing",
  number: 5,
  title: "Classification, privacy and authorised data sharing",
  summary: "How to label data by sensitivity, spot personal data, and run a sharing request from first email to a recorded decision.",
  minutes: 32,
  blocks: [
    h2("why", "Two ways to get it wrong"),
    p("Data in government fails in two opposite ways. In the first, it is locked away: another department that could use it to reach more families cannot get it, because nobody knows who can say yes. In the second, it leaks: a spreadsheet of beneficiaries is forwarded on WhatsApp and ends up where it should not."),
    p("The steward's job is to make both less likely, with one set of habits: **label the data by how sensitive it is, and move it only through a recorded path.** This module covers both."),
    warn("This module is practical guidance on process. The levels, thresholds and approval rules that apply to you come from the State Data Policy, the Data Governance Framework and the data-sharing protocols the CDM issues. Where they differ from the examples here, follow them, and where they are silent, ask your CDM lead before you decide.", "Use your department's actual rules"),

    h2("classification", "Classification: a label that tells people how to treat the data"),
    p("**Data classification** puts each dataset into a level based on how much harm its release could cause. The level then decides who may see it, how it travels and how long it is kept. Without it, every request is a fresh argument."),
    p("Policies usually define a small number of levels, commonly three to five. The example below shows the idea. Your policy will use its own names and definitions."),
    table(
      ["Level (example)", "Meaning", "Typical examples"],
      [
        ["Open", "Safe to publish. No harm, no individual identified", "District-wise school counts; published budget"],
        ["Restricted / internal", "For use inside government for its work", "Internal work trackers, draft figures"],
        ["Confidential / sensitive", "Release could harm people or the state", "Beneficiary records, health or financial details, security data"],
      ],
      "An illustration only. The classification scheme in force is the one set by your policy.",
    ),
    h3("Four questions that find the level"),
    ol(
      "**Does it identify a person?** Name, address, phone, bank account, ID number, photograph, health information, or a combination that points to one person.",
      "**Would release cause harm?** To a person, to the department's work, or to the state.",
      "**Is a law or rule already covering it?** Some data is protected by statute.",
      "**Is it already public?** A published figure is open, but the file it came from may not be.",
    ),
    p("The steward proposes a level. The **Data Owner and DDO** confirm it. Record it in the inventory and the catalogue entry, so the level follows the dataset wherever it goes."),
    visual(
      "Which level would you propose?",
      "Place each dataset at the level you would propose to the owner.",
      CLASSIFY_THESE,
      "You will often be unsure. That is fine. Propose, give your reason, and let the owner decide. The reason matters more than the label.",
    ),

    h2("personal", "Personal data: the part that carries the most risk"),
    p("The **Digital Personal Data Protection (DPDP) Act, 2023** governs digital personal data in India. The DPDP Rules, 2025 were notified in November 2025, and their obligations come into force in phases, so confirm the dates with the CDM's DPDP compliance team. The Act's basic terms are useful to every steward:"),
    ul(
      "**Personal data** is any data about an individual who is identifiable by or in relation to that data.",
      "A **Data Principal** is the person the data is about, for example a beneficiary.",
      "A **Data Fiduciary** is the body that decides why and how the data is processed. For a scheme, that is usually the department.",
    ),
    p("The ToR creates separate DPDP roles in the CDM for compliance and for security. You are not the department's privacy lawyer. Your part is to **notice, flag and route**."),
    ul(
      "**Notice** when a dataset holds personal data and say so in the inventory and catalogue.",
      "**Flag** it when a sharing request involves it, so the right people look at the request.",
      "**Route** questions about lawful use, consent, notices or rights to the DPDP compliance contact in the CDM or the department. Do not answer them from memory.",
    ),
    note("Data that has had the name removed can still identify a person. A list with district, age, caste category and disability status may point to exactly one person in a small block. Treat 'we removed the names' as a start, not a finish."),
    h3("Ways to reduce the risk without refusing"),
    table(
      ["Technique", "What it does", "Watch out for"],
      [
        ["Minimise", "Share only the fields needed for the stated purpose", "Requesters often ask for everything 'just in case'"],
        ["Aggregate", "Share counts and totals instead of individual rows", "Very small counts can identify a person: check small cells with the owner"],
        ["Remove direct identifiers", "Take out names, phone, bank, ID numbers", "Other fields together can still identify someone"],
        ["Pseudonymise", "Replace identifiers with a code, keep the key separately", "The key must be held securely, and the data is still personal data"],
        ["Share a view, not a copy", "Give controlled access to the system instead of sending a file", "Needs IT and agreed rules; uncontrolled copies are the usual leak"],
      ],
    ),

    h2("sharing", "Running a data-sharing request"),
    p("Your ToR asks you to coordinate departmental and inter-departmental data-sharing requests, and to keep proper records of approvals, rejections and fulfilment. A repeatable path makes this easy. Press through the two cases below."),
    visual(
      "Two requests, two outcomes",
      "Choose a scenario, then step through who sends what to whom.",
      SHARING_FLOW,
      "In both cases the steward never decides. The steward makes sure the request is complete, gets it to the right people, records what they decide and delivers exactly what was approved.",
    ),
    h3("The seven steps"),
    ol(
      "**Receive and log.** Give every request a number and a date. Use email or the form the CDM prescribes, not a phone call.",
      "**Check it is complete.** Who is asking, which dataset and fields, for what purpose, for how long, who will use it, how it will be kept safe.",
      "**Identify the data.** Find it in the inventory and note its classification and whether it holds personal data.",
      "**Route it.** Send the owner a one-page summary, not a pile of emails.",
      "**Record the decision.** Approved, approved with conditions, rejected or more information needed, with the reason and the approver's name and date.",
      "**Fulfil exactly what was approved.** Through an approved channel, with the conditions attached. Nothing extra.",
      "**Close and review.** Record the date delivered. Where an approval ran for a period, diarise its end.",
    ),
    visual(
      "How should this request be routed?",
      "Answer each question for the dataset in your request to see the route.",
      ROUTING,
      "Classification decides the route. That is why Module 5 starts with labelling: without the label, every request is a debate.",
    ),
    h3("The sharing register"),
    table(
      ["Field", "Example"],
      [
        ["Request number and date", "SR-2026-031, 14 Jan"],
        ["Requester and department", "Planning Department"],
        ["Dataset and fields requested", "Scholarship sanctions by district and month"],
        ["Purpose and period", "Plan outreach in low-uptake districts; six months"],
        ["Classification, personal data?", "Restricted; no personal data once aggregated"],
        ["Routed to and date", "Data Owner, 15 Jan"],
        ["Decision, by whom, when, conditions", "Approved, DDO, 20 Jan; aggregated only; no onward sharing"],
        ["Fulfilled: date, channel, by whom", "22 Jan; official email; IT team"],
        ["Review or expiry", "20 July: check data deleted"],
      ],
    ),
    tip("Every rejection needs a short written reason. A rejection with no reason produces a second, angrier request. A rejection that offers a narrower option often ends the matter."),

    h2("manual", "Manual transfers and shortcuts"),
    p("The biggest sharing risk in most departments is not a clever attack. It is a well-meaning officer who emails a spreadsheet to a colleague, who forwards it, who saves it on a personal laptop. Stewards should recognise three habits that cause trouble:"),
    ul(
      "**Files on messaging apps and personal email.** Fast, untraceable and hard to withdraw.",
      "**Copies with no owner.** Once a file is in someone's folder, nobody knows it exists, so it is never deleted.",
      "**Phone approvals.** *The Director said yes on the phone* is not a record.",
    ),
    p("You will not fix these alone. You can make the right path easier than the wrong one: a short request form, a named person who answers in two days, and a standard approval line a DDO can sign."),
    example("A District Commissioner's office asks for a block-wise list of widow pension beneficiaries. The steward logs it, sees personal data, and offers two choices: counts by block today, or the named list after the DDO's written approval and a conditions sheet. The office takes the counts and later asks for the list for two blocks. Both are recorded.", "Offer a path, not a refusal"),

    exercise({
      title: "Handle a request",
      brief: "On Monday an email arrives from the (fictional) Department of Health: \"Please send us the complete list of children enrolled in the Anganwadi programme in the state, with names, dates of birth and addresses, as soon as possible, for vaccination planning.\" The dataset is in your inventory. Its owner is the District Programme Officer. It has not been classified.",
      tasks: [
        "Say what you would check before routing the request.",
        "Propose a classification and say why.",
        "Suggest a lower-risk option you could offer, and write the line you would use with the requester.",
        "List the fields of the register entry you would create.",
      ],
      hints: [
        "Ask what the purpose really needs. Does vaccination planning need names, or numbers by area?",
        "Children's data is personal data. Think about who must be told.",
      ],
      model: [
        "Check: is the purpose and who will use it clear; is the period stated; which fields are really needed; is this the right dataset; and is there a named requester at the Department of Health with authority.",
        "Propose Sensitive/personal: it identifies children by name, date of birth and address. Say so to the owner and DDO, and flag it to the DPDP compliance contact at the CDM.",
        "Offer counts of children by age band and village or block, which may meet the planning need with no names. Line: *Thank you. To plan vaccination, could we begin with counts of children by age group and block? If you need named records for particular blocks, please tell us which and we will send it for approval with the conditions of use.*",
        "Register: request number and date; requester and department; dataset and fields asked; purpose and period; classification and personal-data flag; routed to and date; decision, approver and date; conditions; fulfilment date and channel; expiry or review date.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Who decides the classification of a dataset?",
        options: [
          "The steward alone",
          "The steward proposes and the Data Owner and DDO confirm",
          "IT, since they store the data",
          "The requester",
        ],
        answer: 1,
        why: "The steward proposes with a reason. The department, through the owner and DDO, decides. Then the steward records it.",
      },
      {
        q: "A requester wants a list of beneficiaries 'with the names removed'. What is the main risk to remember?",
        options: [
          "None, because names are the only identifier",
          "Other fields together, such as district, age and category, can still identify a person, particularly in small groups",
          "The file will be too small",
          "Removing names breaks the data dictionary",
        ],
        answer: 1,
        why: "Combinations of ordinary fields can point to one person. Small counts need special care.",
      },
      {
        q: "A senior officer phones and says to send a dataset to another department right away. What do you do?",
        options: [
          "Send it, since the order comes from above",
          "Politely ask for the request to be logged, and route it for the written approval the process needs",
          "Ignore the call",
          "Send half the data",
        ],
        answer: 1,
        why: "Speed is fine, but approvals must be recorded. The steward's job is to make the proper path quick, not to skip it.",
      },
      {
        q: "A request is rejected. What should the steward do?",
        options: [
          "Delete the request from the register",
          "Record the decision and reasons, tell the requester and, where possible, offer a narrower option",
          "Say nothing and wait for a reminder",
          "Send part of the data anyway",
        ],
        answer: 1,
        why: "Rejections belong in the register with their reasons. A narrower option often resolves the underlying need.",
      },
      {
        q: "Which is a Data Fiduciary under the DPDP Act, 2023, in a scholarship scheme?",
        options: [
          "The student",
          "The department that decides why and how the students' data is processed",
          "The IT vendor that hosts the portal",
          "The data steward personally",
        ],
        answer: 1,
        why: "The Data Fiduciary decides the purpose and means of processing: here, the department. The student is the Data Principal.",
      },
    ),

    takeaways(
      "Classification gives every dataset a level that decides who may see it and how it travels. You propose, the owner and DDO decide.",
      "Personal data carries the highest risk. Notice it, flag it and route the legal questions. Do not answer them from memory.",
      "Reduce risk without refusing: minimise, aggregate, remove identifiers, or share a view rather than a copy. Check small numbers.",
      "Run every request through the seven steps: receive, check, identify, route, record, fulfil exactly, close.",
      "Keep a sharing register with approvals, rejections, conditions and fulfilment, and give a reason for every rejection.",
      "Make the right path quicker than the shortcut. A phone approval is not a record.",
    ),

    h2("references", "References and further reading"),
    refs(S.dama, S.asdp2026Devdiscourse),
  ],
};
