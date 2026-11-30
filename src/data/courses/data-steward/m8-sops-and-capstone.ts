import type { ClassifyVisual, CourseModule } from "../types";
import { h2, h3, p, ul, note, tip, warn, table, code, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const SOP_OR_NOT: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "sop", label: "Belongs in an SOP" },
    { id: "template", label: "Belongs in a template" },
    { id: "guideline", label: "Belongs in a guideline" },
  ],
  items: [
    { text: "The seven steps from receiving a sharing request to closing it, with who does each", bucket: "sop", why: "A sequence of steps with roles and records is what an SOP is." },
    { text: "A blank catalogue entry with every field named and an example beside each", bucket: "template", why: "A fill-in form is a template. It makes the output consistent." },
    { text: "\"Titles should say what the dataset is, how it is cut and the period.\"", bucket: "guideline", why: "Advice on how to do something well, with no fixed sequence, is a guideline." },
    { text: "The rule for who approves a quality fix to a live record, and how it is logged", bucket: "sop", why: "A repeatable control with roles and records belongs in an SOP." },
    { text: "The issues-log spreadsheet with its drop-down lists", bucket: "template", why: "A ready-to-use form with fixed columns is a template." },
    { text: "\"Prefer aggregated data over individual records where the purpose allows.\"", bucket: "guideline", why: "A principle to apply with judgement. Not a step-by-step procedure." },
  ],
};

export const m8: CourseModule = {
  slug: "sops-and-capstone",
  number: 8,
  title: "SOPs, templates and capstone",
  summary: "How to make your work repeatable with SOPs and templates, how data exchange fits in, and a capstone that puts all seven modules to work, with interview preparation.",
  minutes: 38,
  blocks: [
    h2("why", "Make it work without you"),
    p("Your contract is for a fixed period, and departments will keep working after it ends. The best thing a steward leaves behind is not a clean spreadsheet. It is a way of working that another person can pick up: a short procedure, a good template and a few written rules."),
    p("Your ToR says exactly this: *contribute to the development and implementation of data management processes, standard operating procedures (SOPs), guidelines, templates, and tools.* This module shows how, and then asks you to use everything in the course on one case."),

    h2("sop", "Writing an SOP that people follow"),
    p("A **Standard Operating Procedure** is a short written procedure for something that must be done the same way each time. It answers: *who does what, in which order, using what, and where is it recorded?*"),
    table(
      ["Part", "What goes in it"],
      [
        ["Title and version", "Name, version number, date, who approved it"],
        ["Purpose", "One sentence: why this procedure exists"],
        ["Scope", "Who and what it covers, and what it does not"],
        ["Roles", "Who does each part: steward, owner, DDO, IT"],
        ["Steps", "Numbered, each beginning with a verb, each with the person responsible"],
        ["Inputs and outputs", "What is needed to start and what is produced"],
        ["Time limits", "How long each stage may take"],
        ["Records", "Where it is recorded and who keeps the record"],
        ["Exceptions", "What to do when the normal path does not work, and who decides"],
        ["Review", "When it will be reviewed, and by whom"],
      ],
    ),
    code("text", "A short SOP, as it might be drafted", `SOP-03: Handling a data-sharing request          Version 1.0, 20 Jan 2026
Approved by: [DDO] / [CDM vertical lead]

Purpose: To make sure every request for departmental data is complete, decided
by the right people and recorded.

Scope: Requests for datasets listed in the department's inventory. Does not cover
requests under any law that sets its own process.

Roles: Steward (logs, checks, routes, records); Data Owner (recommends);
DDO (decides); IT (extracts).

Steps
1. Steward: log the request in the register with a number and date, within 1 working day.
2. Steward: check it states requester, dataset, fields, purpose, period and users.
   If incomplete, return it within 2 working days, saying what is missing.
3. Steward: find the dataset and its classification; note any personal data.
4. Steward: send the Data Owner a one-page summary.
5. Data Owner: recommend approve / approve with conditions / reject, within 5 working days.
6. DDO: decide, in writing, with reasons.
7. Steward: arrange the extract with IT; send it by the approved channel with conditions.
8. Steward: record fulfilment date, channel and conditions; diarise any expiry.

Records: Sharing register. Decision notes kept with the request.
Exceptions: Urgent requests are logged the same day and routed by phone and email,
but still decided in writing.
Review: Every six months by the steward and CDM lead.`),
    h3("Writing it so it is used"),
    ul(
      "**Keep it to one or two pages.** A long SOP is not read.",
      "**Write the steps as the work is really done**, then improve them. An SOP nobody can follow is worse than none.",
      "**Test it with someone new.** If they stumble, fix the SOP.",
      "**Get it approved by the person who will answer for it**, the DDO or CDM lead. You draft, they decide.",
      "**Version it.** Note what changed and why.",
    ),
    visual(
      "SOP, template or guideline?",
      "Place each item in the right kind of document.",
      SOP_OR_NOT,
      "SOPs fix the path. Templates fix the shape of the output. Guidelines help with judgement. You will write all three.",
    ),

    h2("templates", "The template set you have already met"),
    p("Across this course you have used a set of templates. Gather them in a single folder and keep it tidy: this is the kit you leave in each department."),
    table(
      ["Template", "From module", "Used for"],
      [
        ["First-meeting questions and email", "1", "Starting with a new department"],
        ["Data asset and system inventory", "2", "Listing datasets and systems"],
        ["Data dictionary", "2", "Explaining fields"],
        ["Business glossary", "2", "Fixing the meaning of terms"],
        ["Catalogue entry", "3", "Onboarding to the catalogue"],
        ["Profiling worksheet", "4", "Measuring quality"],
        ["Data quality issues log", "4", "Tracking problems to closure"],
        ["Classification record", "5", "Recording the level and reason"],
        ["Sharing request form and register", "5", "Handling requests"],
        ["Stakeholder map", "6", "Knowing who matters"],
        ["Meeting note, minutes, action tracker, engagement log", "6", "Running engagement"],
        ["Dashboard and status note", "7", "Reporting"],
      ],
    ),
    tip("Before you create a new template, ask whether the CDM already has one. If it does, use it. If not, build the smallest one that works and offer it to the CDM so other stewards use the same."),

    h2("exchange", "Data exchange and interoperability: what a steward should know"),
    p("Your ToR asks you to coordinate with technical and functional teams on data integration, interoperability, cataloguing and data exchange. You do not need to build these, but you should know enough to ask good questions and spot problems."),
    ul(
      "**Interoperability** means systems can exchange data and mean the same thing by it. That needs common formats, and, as in Module 3, common data standards such as MDDS.",
      "**A file transfer** (email, drive) is the simplest and the hardest to control: copies spread. An **API** lets one system ask another for data under rules, with logs. API Setu is a national platform for API-based exchange and publishes data standards.",
      "**Your questions** to the technical team: *What is exchanged? In what format? Under which standard? Who has access? Is it logged?*",
      "**Your records**: when two systems start exchanging data, record it in the inventory as a data flow, with the owner's approval.",
    ),
    warn("Interoperability does not mean permission. The approval path in Module 5 still applies to every new flow of data, whether it is a file or an API.", "Technical possible is not the same as approved"),

    h2("knowledge", "Research and knowledge management"),
    p("Your ToR also mentions documentation, research and evidence-based reporting. For a steward this is smaller than it sounds:"),
    ul(
      "**Keep a shared folder** with the policy, standards, templates, minutes and decisions, laid out the same way for every department.",
      "**Write down decisions and reasons**, not only what was decided. In a year, the reasons are what people ask for.",
      "**Keep a short lessons log.** *What slowed us down? What worked?* Share it with the CDM.",
      "**When you report a claim, cite where it came from**: a policy, a standard, a dataset and its date.",
    ),

    h2("capstone", "Capstone: onboard a department"),
    p("This case uses a **fictional** department and made-up facts. Work through it in a document or spreadsheet. The model answer follows each task, and one fully worked example is not the only right one."),
    note("**The case.** You join the CDM as Data Steward for the Department of Rural Services (fictional). In your first weeks you learn: (1) it runs three schemes, a Scholarship scheme, a Pension scheme and a Village Water scheme; (2) the Scholarship scheme has a web portal and district Excel files, the Pension scheme uses a section Excel file and a paper register, and the Water scheme keeps paper registers at block offices; (3) the DDO is Mr Bora; the Nodal Officer is Ms Das; the Pension Data Owner is Mrs Hazarika; (4) the Scholarship file has names, addresses and bank numbers; (5) in the Scholarship data, 4,000 of 60,000 rows lack a district, and the same application ID appears twice in 580 rows; (6) the Planning Department has asked for 'all the pension beneficiary data'; (7) the Water scheme owner says nobody has time to fill forms; (8) the CDM review of the department is in four weeks.", "The case file"),
    exercise({
      title: "Capstone, part 1: inventory and catalogue",
      brief: "Using the case file, prepare the first inventory and one catalogue entry.",
      tasks: [
        "List the datasets and systems you can see already, and mark what is missing.",
        "Draft the inventory entry for the Pension payment file.",
        "Draft a catalogue entry for it. Propose an access level and a reason.",
      ],
      model: [
        "Datasets: Scholarship applications (portal, district Excel); Pension beneficiaries and payments (section Excel, paper register); Water scheme registers (paper). Systems: Scholarship portal; Excel files in the section and districts; paper registers. Missing: sanction and payment datasets for the Scholarship scheme; grievance records; the bank payment files; backups; IT contact for the portal.",
        "Inventory entry: Name: Pension beneficiaries, monthly payment list. Owner: Mrs Hazarika. System: section Excel file. Personal data: yes, with bank details. Frequency: monthly. Retention, size, classification: to be confirmed. Shared with: not known.",
        "Catalogue entry: title *Pension beneficiaries, monthly payment list*, description in plain words, coverage and period to be confirmed, quality notes: none yet. Access level: Sensitive/personal, restricted: contains names and bank details. Metadata entry may be listed, with the data released only by approval.",
      ],
    }),
    exercise({
      title: "Capstone, part 2: quality and sharing",
      brief: "Handle the Scholarship quality findings and the Planning Department's request.",
      tasks: [
        "Write two issues-log entries for the Scholarship findings.",
        "Say how you would reply to the Planning Department's request.",
      ],
      model: [
        "DQ-001: completeness, district blank in 4,000 of 60,000 rows, high, fix owner Scholarship portal team, proposal: make the field mandatory and fill existing blanks from address after the owner's approval. DQ-002: uniqueness, the same application ID in 580 rows, high, with the risk that people are paid or refused twice; owner to decide the rule on which record is correct.",
        "Log the request and classify the data as Sensitive/personal. Ask the Planning Department for the purpose, fields and users. Offer counts by district and month first. Route any request for individual records to Mrs Hazarika and Mr Bora with a privacy flag and written conditions. Record everything in the register.",
      ],
    }),
    exercise({
      title: "Capstone, part 3: people, report and SOP",
      brief: "Deal with the Water scheme's reluctance, report on the department, and make one thing repeatable.",
      tasks: [
        "Say what is behind the Water scheme owner's comment, and what you would do.",
        "Write a status note for the CDM vertical lead, including the status colour.",
        "Name the one SOP you would draft first, and why.",
      ],
      model: [
        "The remark is about workload. Offer to sit with the owner for an hour and draft the entry from the paper registers, asking only for a check. Fix a date with a second person named.",
        "Note: *Rural Services: AMBER.* Verdict: on track for the review if the owner for Water confirms by the 15th. Numbers: three schemes listed; datasets listed 6, none confirmed by owners; two high quality issues; one sharing request pending. Blockers: Water scheme time; Scholarship duplicate rule needs the owner's decision. Ask: please raise the duplicate rule at Thursday's review. Next: three catalogue entries live by the review.",
        "The sharing-request SOP, because requests are already arriving, an ad hoc answer has risks, and the process is the same for every department.",
      ],
    }),

    h2("interview", "If you are preparing to apply"),
    p("Candidates for stewardship roles are usually asked how they would work, more than what they know. Here is how this course maps onto the duties in the ToR, followed by questions of the kind you might be asked. They are practice questions, not the CDM's questions."),
    h3("Your ToR, mapped to this course"),
    table(
      ["Duty in the ToR (summary)", "Module"],
      [
        ["Coordination and liaison with departments, DDOs, Data Owners, Nodal Officers", "1, 6"],
        ["Inventories, registers, dictionaries, glossaries", "2"],
        ["Metadata, cataloguing, onboarding to catalogues", "3"],
        ["Profiling, quality, standardisation, MDDS and NMDS", "3, 4"],
        ["Classification, privacy and sharing protocols", "5"],
        ["Sharing requests and records", "5"],
        ["Tracking progress and reporting; dashboards and briefs", "7"],
        ["Meetings, workshops, awareness and handholding", "6"],
        ["Quality issues, gaps and corrective action", "4"],
        ["Records of engagements, decisions and follow-up", "6, 7"],
        ["Integration, interoperability and data exchange", "3, 8"],
        ["SOPs, guidelines, templates and tools; knowledge management", "8"],
        ["Confidentiality and secure handling of data", "1, 5"],
      ],
    ),
    h3("Practice questions, and what a strong answer includes"),
    table(
      ["Question", "A strong answer includes"],
      [
        ["What does a Data Steward do, and what do they not do?", "Coordination, documentation, follow-up, quality tracking. Does not own, approve release or edit live data."],
        ["You arrive at a department with no inventory. What do you do in the first month?", "Meet the Nodal Officer and DDO; start from schemes and forms; first draft inventory with named gaps; confirm with owners; report to CDM."],
        ["How would you measure data quality?", "Dimensions (completeness, validity, uniqueness, consistency, accuracy, timeliness), profiling, a sample reported honestly, an issues log."],
        ["A senior officer asks you to send a dataset today without any approval. What do you do?", "Respect urgency, log, route for written approval quickly, explain the record protects them. Do not send."],
        ["A department keeps missing its deadlines. How do you respond?", "Find the cause, shrink the ask, offer help, record in the tracker, go through the Nodal Officer, tell the CDM lead."],
        ["What is the difference between standardisation and harmonisation?", "One dataset made consistent versus several lined up. Give a district-code example."],
        ["Explain a data catalogue to a non-technical officer.", "A shelf of labels: it says the data exists and who owns it. Describing is not releasing."],
        ["Tell me about a time you got people to give you information.", "A real example with a reason and a date, offering help, a small ask, and the result."],
        ["How would you handle personal data in a sharing request?", "Flag, minimise or aggregate, route to owner and DDO, involve DPDP compliance, written conditions."],
        ["What would you report to the CDM lead each week?", "Verdict, a few measures, done, blockers, asks, next. Honest status."],
      ],
    ),
    tip("Prepare two true stories from your own work: one in which you dealt with a reluctant stakeholder, and one in which you found and fixed a data problem. Tell each as: situation, what you did, the result, and what you would do differently."),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Why should an SOP be approved by the DDO or the CDM lead and not only by you?",
        options: [
          "To slow it down",
          "Because the person who answers for the process must own the rules; the steward drafts, the owner decides",
          "Stewards are not allowed to write",
          "It makes it longer",
        ],
        answer: 1,
        why: "The steward drafts and proposes. The person accountable for the process approves it.",
      },
      {
        q: "A new API connects two departments' systems. What does the steward need?",
        options: [
          "Nothing, the technical team handles it",
          "The flow recorded in the inventory, and the approval path followed, as for any sharing",
          "A new SOP in every case",
          "To block it",
        ],
        answer: 1,
        why: "Being technically able to share data is not approval. Record the flow, and use the usual path.",
      },
      {
        q: "Which belongs in a template rather than an SOP?",
        options: [
          "A numbered sequence with roles and time limits",
          "A blank form with every field named and an example beside it",
          "The rule on who approves quality fixes",
          "The steps for handling a sharing request",
        ],
        answer: 1,
        why: "A fill-in form that fixes the shape of the output is a template. SOPs fix the sequence of steps.",
      },
      {
        q: "In the capstone, what is the first thing to do with the Planning Department's request for 'all the pension beneficiary data'?",
        options: [
          "Send it",
          "Log it, classify the data and ask for purpose, fields and users, offering counts first",
          "Reject it at once",
          "Forward it to the CDM and wait",
        ],
        answer: 1,
        why: "Log it, find the classification, ask what the purpose needs and offer the lower-risk option. Anything individual goes through the owner and DDO.",
      },
      {
        q: "Why keep a lessons log?",
        options: [
          "To record mistakes for disciplinary use",
          "So that what slowed or helped the work is shared and the next steward starts further ahead",
          "To fill time",
          "It is required in every contract",
        ],
        answer: 1,
        why: "A short lessons log turns experience into knowledge the CDM can use.",
      },
    ),

    takeaways(
      "An SOP says who does what, in order, using what, and where it is recorded. Keep it to a page or two and test it on someone new.",
      "Use SOPs for sequences, templates for the shape of outputs and guidelines for judgement.",
      "Technically possible is not the same as approved: every new flow of data goes through the sharing path.",
      "Keep decisions and reasons, a shared folder and a lessons log, and cite where your claims come from.",
      "The capstone brings the whole path together: inventory, catalogue, quality, classification, sharing, people, report and SOP.",
      "For interviews, prepare how you would work, with two true stories, more than what you know.",
    ),

    h2("references", "References and further reading"),
    refs(S.dama, S.apiSetuStandards, S.mddsOverview, S.nmds, S.asdp2026Devdiscourse),
  ],
};
