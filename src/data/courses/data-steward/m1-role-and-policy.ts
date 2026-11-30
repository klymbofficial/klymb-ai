import type { ArchitectureVisual, ClassifyVisual, CourseModule } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

/** Who works with the steward, and who decides what. */
const WHO_TALKS_TO_WHOM: ArchitectureVisual = {
  kind: "architecture",
  width: 760,
  height: 360,
  nodes: [
    { id: "cdm", label: "CDM", sub: "Centre for Data Management", x: 10, y: 20, w: 190, h: 56, tone: "primary", detail: "The nodal institution for state-wide data governance. Sets the standards, runs the State Data Catalogue and supports departments. Your reporting line runs here: to the Deputy Chief Data Officer or the CDM vertical lead." },
    { id: "nodal", label: "Nodal Officer", sub: "department contact", x: 10, y: 150, w: 190, h: 56, tone: "neutral", detail: "The department's named contact for the CDM. Opens doors, schedules meetings and escalates when a department is slow." },
    { id: "steward", label: "Data Steward", sub: "you", x: 285, y: 150, w: 190, h: 56, tone: "accent", detail: "The coordination and liaison role. You collect, organise, check and document. You do not own the data and you do not approve its release." },
    { id: "ddo", label: "Departmental Data Officer", sub: "DDO", x: 560, y: 20, w: 190, h: 56, tone: "neutral", detail: "The officer inside the department accountable for its data practices. The person who signs off on what you prepare." },
    { id: "owner", label: "Data Owners", sub: "heads of the programmes", x: 560, y: 150, w: 190, h: 56, tone: "neutral", detail: "The people who are answerable for a dataset: why it is collected, who may use it, how long it is kept. Often a programme head or section officer." },
    { id: "it", label: "IT and technical teams", sub: "systems, databases", x: 560, y: 280, w: 190, h: 56, tone: "muted", detail: "Know where the data physically sits and how to extract it. You ask them for exports, schemas and access." },
    { id: "ext", label: "Other departments", sub: "data requesters", x: 285, y: 280, w: 190, h: 56, tone: "muted", detail: "Ask for data held by your assigned departments. Their requests pass through the steward's tracker before anyone decides." },
  ],
  edges: [
    { from: "steward", to: "cdm", label: "reports, escalates" },
    { from: "cdm", to: "steward", label: "standards, tools", dashed: true },
    { from: "steward", to: "nodal", label: "contact" },
    { from: "steward", to: "ddo", label: "prepares for sign-off" },
    { from: "steward", to: "owner", label: "asks" },
    { from: "steward", to: "it", label: "extracts, schemas" },
    { from: "ext", to: "steward", label: "sharing requests" },
  ],
  scenarios: [
    {
      name: "A new dataset arrives",
      steps: [
        { nodes: ["steward", "nodal"], edges: [["steward", "nodal"]], text: "You learn from the Nodal Officer that the department keeps a scholarship beneficiary list." },
        { nodes: ["steward", "owner"], edges: [["steward", "owner"]], text: "You ask the Data Owner who it belongs to, why it is collected and how often it changes." },
        { nodes: ["steward", "it"], edges: [["steward", "it"]], text: "IT shares the field names and a sample extract with names removed." },
        { nodes: ["steward", "ddo"], edges: [["steward", "ddo"]], text: "You send the draft catalogue entry to the DDO to confirm.", tone: "success" },
        { nodes: ["steward", "cdm"], edges: [["steward", "cdm"]], text: "Once confirmed, you report it to CDM as onboarded.", tone: "success" },
      ],
    },
    {
      name: "A sharing request arrives",
      steps: [
        { nodes: ["ext", "steward"], edges: [["ext", "steward"]], text: "Another department asks for district-wise school enrolment data." },
        { nodes: ["steward", "owner"], edges: [["steward", "owner"]], text: "You check the request is complete and send it to the Data Owner. You do not decide it." },
        { nodes: ["owner", "ddo"], text: "The owner and DDO approve, reject or ask for changes under the department's rules." },
        { nodes: ["steward", "ext"], edges: [["steward", "ext"]], text: "You record the decision and the date, and tell the requester.", tone: "success" },
      ],
    },
  ],
};

const WHOSE_JOB: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "steward", label: "Steward" },
    { id: "owner", label: "Data Owner / DDO" },
    { id: "it", label: "IT team" },
  ],
  items: [
    { text: "Chase the five departments that haven't returned their dataset list", bucket: "steward", why: "Follow-up and tracking is coordination, the core of the steward role." },
    { text: "Approve release of beneficiary data to another department", bucket: "owner", why: "Release is a decision about who may use the data. It belongs to the owner and DDO, not to the person who logs the request." },
    { text: "Export the table schema from the production database", bucket: "it", why: "IT holds the access and knows the system. The steward asks, documents what comes back and does not log in to production." },
    { text: "Write the plain-language description of each field in the data dictionary", bucket: "steward", why: "Documentation is steward work, checked by the owner who knows what the fields mean." },
    { text: "Decide that records older than seven years should be archived", bucket: "owner", why: "Retention is a policy decision about the data's purpose and the law. The steward can raise it, not settle it." },
    { text: "Fix a wrong district code in the live database", bucket: "it", why: "Changing a live record needs system access and the owner's approval. The steward reports the error and tracks the fix." },
    { text: "Prepare the fortnightly status report for the CDM vertical lead", bucket: "steward", why: "Reporting progress upward is part of the role." },
  ],
};

export const m1: CourseModule = {
  slug: "role-and-policy",
  number: 1,
  title: "Your role in the State Data Policy",
  summary: "What a Data Steward does, who you work with, and where your job stops and the data owner's begins.",
  minutes: 25,
  blocks: [
    h2("why", "Start with the job, not the jargon"),
    p("Most data problems in a government department are not technical. A list is kept in three places and the three do not match. Nobody can say which office holds the latest version. A request for data waits for a month because no one knows who should approve it. Someone has to keep track of all this, ask the right person, write the answer down and follow up until it is done. **That someone is the Data Steward.**"),
    p("This course teaches that job in eight modules: the practice, the paperwork and the conversations. Each module starts with a real situation and ends with something you can use on your first day: a template, a checklist or a way to word an email."),
    note("This is a practice course. It explains how stewardship usually works in Indian government data programmes, and it uses made-up departments for every example. The authority for any rule is the policy and guidelines issued for your department. When this course and your department's guidelines differ, follow the guidelines and tell your CDM lead.", "How to use this course"),

    h2("context", "Why the state has a data policy"),
    p("A state government runs hundreds of schemes. Each one collects data: who applied, who was paid, which school, which village. Without common rules, every department keeps its own version, in its own format, and nobody else can use it. The same citizen may appear under four spellings in four systems, and a question as simple as \"how many families in this district get at least one scheme?\" takes weeks to answer."),
    p("A state data policy exists to fix this: common rules for how data is described, protected, shared and used. News reports in May 2026 say the Assam Cabinet approved the **Assam State Data Policy (ASDP) 2026**, which is reported to replace the 2022 policy and to set up the **Centre for Data Management (CDM)** as the nodal agency for state-wide data governance. That is the setting for the Data Steward role."),
    warn("We have not seen the full text of the Assam State Data Policy 2026, so this course never quotes a clause of it. Read your copy of the policy during your first week. Wherever this course says \"the policy\", it means the rules you find there.", "A note on sources"),
    h3("What the policy asks for, in everyday terms"),
    p("State data policies in India, including earlier national ones, tend to ask for the same few things. Think of them as five promises a department makes:"),
    ul(
      "**We know what data we hold.** There is a list of datasets and systems (the inventory).",
      "**We describe it so others can understand it.** Each dataset has a catalogue entry with standard metadata.",
      "**We keep it accurate and consistent.** Quality is checked and problems are fixed.",
      "**We protect what is sensitive.** Personal and confidential data is identified and handled under stricter rules.",
      "**We share it properly.** Requests go through a clear, recorded process, not through a phone call between two officers.",
    ),
    p("Each of the next modules takes one promise and shows how a steward helps a department keep it."),

    h2("roles", "Who is who"),
    p("Data governance works by giving each kind of decision to a named person. The titles below follow your Terms of Reference. Where a title is a general governance term rather than one from the ToR, it is marked."),
    table(
      ["Role", "What they do", "Relationship to you"],
      [
        ["Deputy Chief Data Officer (DCDO) / CDM vertical lead", "Leads a vertical of the Centre for Data Management", "You report here"],
        ["Departmental Nodal Officer", "The department's named contact for the CDM", "Your first call in any department"],
        ["Departmental Data Officer (DDO)", "The officer in the department accountable for its data practices", "Signs off on what you prepare"],
        ["Data Owner", "Answerable for a dataset: why it is collected, who may use it, how long it is kept", "The person you ask about meaning, purpose and access"],
        ["Data Steward (you)", "Coordinates the inventory, metadata, quality, classification and sharing records", "Between the CDM and the department"],
        ["Data custodian (general term)", "The technical team that stores and runs the data, usually IT", "You ask them for extracts and schemas"],
        ["Data user (general term)", "Anyone who uses the data for work", "They raise the quality issues you track"],
      ],
      "The two general terms come from common data-governance practice, such as the DAMA framework. A department may call them something else.",
    ),
    visual(
      "Who works with the steward",
      "Click any box to read what that role does. Then press a scenario to watch how a new dataset, or a sharing request, moves between them.",
      WHO_TALKS_TO_WHOM,
      "The steward sits in the middle of every flow and decides none of them. That is not a weakness: it is why departments trust you with their records.",
    ),

    h2("scope", "What you do, and what you do not"),
    p("The ToR lists many duties. They fall into six streams of work. Learn the streams, because the rest of the course follows them."),
    table(
      ["Stream", "Typical output", "Module"],
      [
        ["Inventory", "Data asset and system inventory, data registers", "2"],
        ["Metadata and cataloguing", "Data dictionary, glossary, catalogue entries", "3"],
        ["Data quality and standards", "Profiling report, issues log, standards mapping", "4"],
        ["Classification and sharing", "Classification record, sharing-request register", "5"],
        ["Engagement and coordination", "Meeting notes, action trackers, workshops", "6"],
        ["Reporting and SOPs", "Status reports, dashboards, SOPs, templates", "7 and 8"],
      ],
    ),
    h3("The line you must not cross"),
    p("In every stream the steward **prepares, documents, coordinates and escalates**. The department **decides**. This matters most for two things:"),
    ul(
      "**Releasing data.** You can check a request is complete and send it to the right approver. You never approve it, even if you are sure the answer is yes.",
      "**Changing records.** You can find an error and report it. The owner approves the fix and the IT team makes it. You do not edit live data.",
    ),
    example("A scholarship section officer says: *Just send the beneficiary list to the Finance team, they asked me on the phone.* The steward replies: *Happy to help. I'll log the request now and send it to the Data Owner for approval, so you are covered and Finance has a record.* The steward neither refuses nor sends the file. The request enters the process.", "A sentence worth practising"),
    visual(
      "Whose job is it?",
      "Drag each task, or tap it, into the column of the person who should do it. You get the reason after each answer.",
      WHOSE_JOB,
      "A steward who does the owner's job creates a legal and trust problem. A steward who skips their own job leaves a gap nobody fills.",
    ),

    h2("conduct", "Handling government data"),
    p("The ToR asks you to keep government and departmental data confidential, secure and handled properly. In practice, on day one, that means a few habits:"),
    ul(
      "**Ask for the least.** Request field names and a few sample rows with identifying details removed, not full beneficiary lists, unless you truly need them.",
      "**Use approved channels.** Official email and the shared drive your CDM lead names. Not personal WhatsApp, personal email or a pen drive.",
      "**Label what you hold.** If a file has personal data, say so in its name or folder, and keep it out of reports.",
      "**Say what you saw.** If you notice data that looks exposed, such as a spreadsheet of names shared without a password, tell the DDO and your CDM lead the same day.",
    ),
    tip("When in doubt, ask this one question before you copy, send or screenshot anything: *Would the data owner be comfortable seeing where this is going?*"),

    h2("thirty-days", "Your first thirty days"),
    p("A steward starting in a new department can lose weeks asking vague questions. A plan helps. Here is a simple one you can adapt."),
    ol(
      "**Days 1–3: Meet.** Meet the Nodal Officer and DDO. Ask for the department's structure, its main schemes and its IT contacts.",
      "**Days 4–7: Read.** Read the State Data Policy and any guidelines the CDM has issued. Collect the department's existing lists of systems, schemes and datasets, however rough.",
      "**Week 2: Map.** Make a first, incomplete inventory of datasets and systems. Mark every gap with a question for a named person.",
      "**Week 3: Fill.** Meet Data Owners for the three or four most important datasets and complete their catalogue entries together.",
      "**Week 4: Report.** Send your CDM lead a one-page status: what exists, what is missing, what is blocked and what you need.",
    ),
    exercise({
      title: "Plan your first meeting",
      brief: "You have been assigned to the (fictional) Department of Rural Services. You know only its name and that its Nodal Officer is Ms Das. You have a 30-minute meeting with her on Monday.",
      tasks: [
        "List the six questions you most need her to answer, in priority order.",
        "Name the three documents you will ask her to send before you meet.",
        "Write the two-line email you will send to confirm the meeting.",
      ],
      hints: [
        "Think in the six streams: what data, where it lives, who owns it, what is sensitive, what is shared, who to contact.",
        "Ask for things that already exist, such as lists of schemes, a system list or a past audit. Do not ask her to create new documents before you have met.",
      ],
      model: [
        "Questions: (1) Which schemes or programmes does the department run? (2) Which IT systems or registers hold their data? (3) Who looks after each system, in the department and in IT? (4) Which datasets include personal details of citizens? (5) Does the department already share data with anyone, and how? (6) Who else should I meet in the first two weeks?",
        "Documents: a list of schemes or programmes, any list of IT systems or applications, and any earlier data or IT audit reports.",
        "Email: *Dear Ms Das, thank you for making time on Monday at 11 am. I am the Data Steward assigned from the Centre for Data Management to support your department. It would help me prepare if you could send any list of your schemes and IT systems beforehand. Regards, [name]*",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "A Data Owner phones to say Finance needs a beneficiary list today and asks you to just email it. What should you do?",
        options: [
          "Email it, since the owner has asked and is accountable for the data",
          "Refuse, because stewards never share data",
          "Log the request and route it for the approval the process requires, explaining that this protects the owner too",
          "Send it, but remove the names first",
        ],
        answer: 2,
        why: "The request should enter the recorded process even when the owner is willing. That keeps a record of who approved what, and protects everyone if questions come later. Removing names is a good habit, but it does not replace an approval.",
      },
      {
        q: "Which of these best describes a Data Steward's authority over a department's data?",
        options: [
          "Owner of the data, with power to approve its release",
          "Coordinator who prepares, documents and escalates, while the department decides",
          "Technical administrator who corrects errors in live databases",
          "Auditor who reports departments for non-compliance",
        ],
        answer: 1,
        why: "The steward is a coordinator. Ownership and approval stay with the department, and system changes stay with IT.",
      },
      {
        q: "You find a wrong district code in a dataset. What is the right move?",
        options: [
          "Correct it in the live database yourself to save time",
          "Ignore it, since it is only one record",
          "Record it in the issues log and tell the Data Owner so the fix is approved and made by IT",
          "Delete the record",
        ],
        answer: 2,
        why: "You log it, report it and track it. Changing a live record needs the owner's approval and system access you do not have.",
      },
      {
        q: "Who is your first call when you need to meet people in a new department?",
        options: ["The Chief Minister's office", "The department's Nodal Officer", "The IT vendor", "Any Data User"],
        answer: 1,
        why: "The Nodal Officer is the department's named contact for the CDM. They open doors and help escalate.",
      },
      {
        q: "Why does this course tell you to read your own copy of the State Data Policy even though it explains the basics?",
        options: [
          "Because the course content is usually wrong",
          "Because the policy and guidelines issued for your department are the authority, and practice here is general",
          "Because the policy has no relevance to stewards",
          "Because you will be tested on it in module 8",
        ],
        answer: 1,
        why: "Practice is general, but rules are specific. The policy and department guidelines decide, so read them early.",
      },
    ),

    takeaways(
      "A Data Steward coordinates: you collect, document, check and chase, and the department decides.",
      "Your work falls into six streams: inventory, metadata, quality, classification and sharing, engagement, and reporting.",
      "Never approve a release of data and never edit a live record. Log it, route it and track it.",
      "Know your people: the Nodal Officer, the DDO, the Data Owners and the IT team each hold a different piece.",
      "Keep data confidential: ask for the least, use approved channels, label sensitive files and report exposure at once.",
      "Read the actual State Data Policy in your first week. This course is practice, not the text of the policy.",
    ),

    h2("references", "References and further reading"),
    refs(S.asdp2026Devdiscourse, S.asdp2026Sentinel, S.asdp2022, S.dama),
  ],
};
