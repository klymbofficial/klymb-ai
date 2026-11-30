import type { ClassifyVisual, CourseModule } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, table, code, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const WHO_NEEDS_WHAT: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "leaders", label: "Secretary, DDOs, Data Owners" },
    { id: "front", label: "Front-desk and section staff" },
    { id: "tech", label: "IT, security and vendors" },
  ],
  items: [
    { text: "What the dates and penalties mean for the department, and what you must decide", bucket: "leaders", why: "Decision-makers need the stakes, the timeline and the choices that are theirs." },
    { text: "What to say at the counter when someone asks 'what do you do with my information?'", bucket: "front", why: "The people who meet citizens need simple words and a clear person to hand the request to." },
    { text: "How to spot and report a breach within the first hour", bucket: "front", why: "Most breaches are noticed first by ordinary staff. They must know whom to call." },
    { text: "How the department's DPDP register, basis and notices fit together", bucket: "leaders", why: "Owners must be able to sign off the register and the notices for their datasets." },
    { text: "Contract terms for security, logs, data location and deletion", bucket: "tech", why: "Vendors and technical teams need the exact terms they must meet." },
    { text: "How logs are retained and used to investigate an incident", bucket: "tech", why: "Technical staff must keep and read the logs the investigation depends on." },
  ],
};

export const m8: CourseModule = {
  slug: "training-reporting-capstone",
  number: 8,
  title: "Training, audits, reporting and capstone",
  summary: "How to teach departments what they need, prepare for audits, report progress honestly, and put the whole course to work on one case, with interview preparation.",
  minutes: 38,
  blocks: [
    h2("why", "Compliance lives in people's habits"),
    p("A perfect register in a drawer protects nobody. What protects people's data is thousands of small decisions by ordinary staff: to ask before sharing, to report a mistake the same hour, to answer a citizen politely. Those habits come from training, repetition and clear reporting."),
    p("Your ToR gives you **awareness sessions, workshops and training programmes** on DPDP compliance, **periodic compliance reports, dashboards and management updates**, and support for **audits, reviews and assessments**. This module covers all three, then asks you to use everything in the course on one case."),

    h2("training", "Teaching what each person needs"),
    p("Do not give everyone the same talk. Each group needs different things, in different amounts."),
    visual(
      "Who needs what?",
      "Place each topic with the group that most needs it.",
      WHO_NEEDS_WHAT,
      "Short, specific sessions beat a long general one. Ask what each group has to do differently on Monday.",
    ),
    table(
      ["Group", "Session", "Length", "What they leave with"],
      [
        ["Secretary and DDOs", "Briefing on dates, duties, penalties, decisions", "45 minutes", "A list of decisions and a date for the gap assessment"],
        ["Data Owners", "Workshop on purpose, basis, notices and the register for their datasets", "90 minutes", "A completed register entry for one dataset"],
        ["Front-desk and section staff", "Practical session: counter script, rights requests, 'report it at once'", "60 minutes", "A one-page card and the incident contact"],
        ["IT, security and vendors", "Session on safeguards, logs, vendor terms and breach response", "90 minutes", "A checklist for their own systems"],
      ],
    ),
    h3("Five rules for every employee"),
    p("Put these on a card or poster, in English and Assamese."),
    ol(
      "**Collect only what you need,** and say why.",
      "**Use official channels** for personal data. Not personal email, messaging apps or pen drives.",
      "**Do not share personal data without approval.** Ask first.",
      "**Report a mistake or loss at once,** to the incident contact. Reporting early is never the wrong thing.",
      "**Help people use their rights.** If someone asks about their data, take their details and pass them on the same day.",
    ),
    h3("Making training stick"),
    ul(
      "**Use the department's own forms and cases.** A real pension form beats a textbook example.",
      "**Practise.** Role-play a counter conversation and a first-hour breach call.",
      "**Follow up** within a month with a short quiz or a drill.",
      "**Record who attended** and what was covered. This is evidence for audits.",
      "**Measure behaviour, not only attendance.** Look for fewer misdirected emails, faster incident reports and faster replies to requests.",
    ),
    warn("Do not train people to be afraid of data. If staff fear punishment, they hide mistakes, and hidden mistakes become big breaches. Say clearly that early reporting is what the department wants.", "Reporting must feel safe"),

    h2("audit", "Supporting audits and reviews"),
    p("Auditors and reviewers look for **evidence**. A department that has done the work but cannot show it will do badly. Build an **evidence folder** as you go."),
    table(
      ["What an auditor may ask", "Evidence to show"],
      [
        ["Do you know what personal data you hold?", "Processing register, with review dates"],
        ["On what basis do you use it?", "Basis register; the notification or consent record behind each 7(b) entry"],
        ["What do people see?", "Notices in both languages, with versions and approvals"],
        ["Can people use their rights?", "Published route, requests register, response times"],
        ["How do you protect it?", "Policies; assessments; vendor contracts; links to the Security Officer's evidence"],
        ["What if something goes wrong?", "Breach procedure, register, contact card, drill reports"],
        ["Do staff know?", "Training plan, attendance records, quiz results"],
      ],
    ),
    ul(
      "**Answer what was asked.** Be accurate, and say 'I will find out' rather than guess.",
      "**Show the gaps yourself,** with a plan. Auditors respect a department that knows its weaknesses.",
      "**Turn every finding into an action** with an owner and a date, in the same tracker as the gap assessment.",
      "**Do not alter documents** before an audit. If a document is out of date, show the update.",
    ),
    note("The Central Government may, under Rule 23 and the Seventh Schedule, require a Data Fiduciary to furnish information for specified purposes. Keep your registers current and easy to produce, so that a request does not become a scramble."),

    h2("report", "Reporting progress honestly"),
    p("As with the Data Steward, you report to the CDM vertical lead on how each department is moving. Use a handful of measures that follow the path of this course."),
    table(
      ["Question", "Measure"],
      [
        ["Do we know what exists?", "Schemes with a processing register entry; basis recorded for each purpose"],
        ["Are people told?", "Forms and portals with a notice in English and Assamese; contact published"],
        ["Can people use their rights?", "Requests received; average days to reply; refusals with reasons"],
        ["Are we ready for a breach?", "Procedure in place; contact card issued; drills held; breaches and near misses logged with time to notify"],
        ["Are vendors covered?", "Processors with a contract containing security, breach and deletion terms"],
        ["Are staff trained?", "Share of staff trained in each group"],
        ["What is still open?", "Gaps by age and owner; overdue actions"],
      ],
    ),
    code("text", "A monthly compliance note, as it could be written", `DPDP readiness, Rural Services, May 2027: AMBER

Verdict: On track for the main duties if the vendor contract is amended by 30 June.

Measures (last month in brackets):
- Schemes with register entry: 3 of 10 (2)
- Basis recorded: 3 of 10 (2)
- Notice in English and Assamese: 1 of 4 forms (0)
- Rights requests received: 4 (1); average reply 9 days (12)
- Breach procedure issued: yes (no); drill held: 1 (0); breaches logged: 1
- Staff trained: 42 of 120 (15)
- Open gaps: 14 (19), of which 3 overdue

Done: contact person published; breach procedure approved; first drill held.
Blocker: vendor contract still says only 'maintain confidentiality'. Procurement owes a reply since 12 May.
Ask: please raise the contract amendment at Thursday's review.
Next: extend the register to Pension and Water; first Assamese notices on paper forms.`, "Same shape as the Data Steward's status note: verdict first, a few numbers, what is done, the blocker, the ask, what is next."),
    ul(
      "**Show the trend.** *Up from 15 to 42 staff trained.*",
      "**Report bad news early and plainly.** A breach, a missed deadline or a refusal belongs in the report.",
      "**Do not report what you have not checked.** If a number is an estimate, say so.",
      "**Use the same status rules** for every department.",
    ),
    tip("Meet the Data Steward and the Security Officer each fortnight. Share one calendar and, where you can, one tracker. Departments should not have to answer the same question three times."),

    h2("capstone", "Capstone: ready the Department of Rural Services"),
    p("This case uses a **fictional** department and invented facts. Work through the three parts in a document. A model answer follows each part, and other good answers exist."),
    note("**The case file.** The Department of Rural Services (fictional) runs three schemes: Scholarship, Pension and Village Water. (1) Scholarship has a portal run by a vendor, district Excel exports and paper forms; about 60,000 applicants a year, including students aged 15 to 17. (2) Pension uses a section Excel file emailed monthly to the Treasury, and a paper register; it holds names, ages and bank accounts of about 40,000 widows. (3) Water keeps paper registers at block offices: names, villages and complaints. (4) No processing register, no notice in Assamese, no published contact, no breach procedure, no vendor security terms. (5) The portal vendor's support staff are abroad and can log in. (6) The Planning Department has asked for 'all pension beneficiary data'. (7) Last week a clerk emailed the Pension file to a wrong address. (8) The main DPDP duties begin in about six months. The DDO is Mr Bora and the Nodal Officer is Ms Das.", "The case file"),
    exercise({
      title: "Capstone, part 1: gap assessment and basis",
      brief: "Using the case file, set the department's starting position.",
      tasks: [
        "Give a status to six requirements of your choice and name an owner for each.",
        "Propose the basis for the Scholarship, Pension and Water activities, with one thing to confirm for each.",
        "Say whether children's data is involved and what you would check.",
      ],
      model: [
        "Register: Not met (Data Owners). Notice in Assamese: Not met (sections). Contact published: Not met (DDO). Breach procedure: Not met (Compliance and Security). Vendor terms: Partial or not met (Procurement and legal). Training: Not met (Compliance). All owners with dates before the main duties begin.",
        "Scholarship: 7(b), confirm earlier consent or a notified register. Pension: 7(b), same check. Water: likely 7(b) for a service the State provides, and 7(a) for complaint details given voluntarily; confirm for each.",
        "Yes: Scholarship includes students aged 15 to 17. Check whether a State-benefit exemption from parental consent applies under the Fourth Schedule, keep section 9(2) in mind and flag children in the register.",
      ],
    }),
    exercise({
      title: "Capstone, part 2: notice, request and breach",
      brief: "Handle the notice, the Planning request and the misdirected email.",
      tasks: [
        "List the key points a Scholarship notice must contain and how you would produce the Assamese version.",
        "Say how you would reply to the Planning Department's request.",
        "Say what you would do about the misdirected email, given the main duties are not yet in force.",
      ],
      model: [
        "Notice: what is collected (itemised), why, who sees it including the vendor, retention, how to use rights and complain, the contact and a link. Draft in plain English, have a qualified translator produce Assamese, back-translate, test with five students or parents and publish both together, versioned.",
        "Log it. Classify the data as personal. Ask for purpose, fields and users. Offer counts by district first. If individual records are needed, route to the Data Owner and DDO with written conditions, and check the basis for sharing before anything leaves.",
        "Treat it as a live breach even before the Rules apply: contain it, ask the recipient to delete, check the file, tell the DDO, the CISO and the CDM leads, record it in a breach register and tell the widows in plain language. It is also practice for the real thing, and the first entry in the register.",
      ],
    }),
    exercise({
      title: "Capstone, part 3: training and the report",
      brief: "Plan the training and report to the CDM lead.",
      tasks: [
        "Say who you would train first and why, in two lines each for three groups.",
        "Write a six-line status note, with a colour and the reason.",
      ],
      model: [
        "Front-desk staff first: they meet citizens and notice incidents first; give a counter script and the breach contact. Data Owners second: they must sign off the register and notices; workshop on one dataset each. DDOs and the Secretary: a short briefing on dates, penalties and the decisions only they can take.",
        "Status: *Rural Services: RED.* Verdict: not ready on the current path. Numbers: register 0 of 3 schemes; notice 0 of 3 in Assamese; contact not published; breach procedure none; one unreported misdirected email. Blocker: no owner has time for the register; vendor terms are thin. Ask: please ask the Secretary to name an owner for each scheme this week. Next: breach procedure and contact published in two weeks.",
      ],
    }),

    h2("interview", "If you are preparing to apply"),
    p("Candidates are usually asked how they would work as much as what they know. Here is how this course maps onto the areas in your ToR, then some practice questions. They are examples, not the CDM's actual questions."),
    h3("Your ToR, mapped to this course"),
    table(
      ["Area in the ToR (summary)", "Module"],
      [
        ["DPDP compliance implementation, advising departments as fiduciaries", "1, 2"],
        ["Data discovery, mapping, and documenting purposes and lawful bases", "2, 3"],
        ["Privacy notices, consent forms and data collection statements in English and Assamese", "4"],
        ["Data Principal requests: access, correction, erasure, grievance, withdrawal; records", "5"],
        ["Privacy policies, risk assessments, compliance reviews, tracking remediation", "6"],
        ["Privacy incident and breach readiness; breach registers; response processes", "7"],
        ["Awareness sessions, workshops, training; liaison with IT, Security, Legal, HR, Procurement", "6, 8"],
        ["Compliance reports, dashboards, documentation; supporting audits", "8"],
      ],
    ),
    p("The ToR names certifications such as CIPM, CIPP and DPO certification as an added advantage. They are not required. What shows in an interview is whether you can explain a duty simply and say what you would do on Monday."),
    h3("Practice questions, and what a strong answer includes"),
    table(
      ["Question", "A strong answer includes"],
      [
        ["Does DPDP apply to a government department?", "Yes as a Data Fiduciary unless a section 17 notification applies; usual basis for benefits is 7(b) with Rule 5 standards; give dates"],
        ["How do you decide the lawful basis for a scheme?", "Purpose first; consent or a section 7 use; check the 7(b) limbs; record it with evidence"],
        ["What makes consent valid?", "Free, specific, informed, unconditional, unambiguous, clear affirmative action; easy withdrawal; proof kept"],
        ["How would you build a bilingual notice?", "Plain English, qualified translator, back-translation, test with readers, publish both together, version control"],
        ["A citizen asks a department to delete her pension data. What do you do?", "Log, check identity, check retention and section 17(4), explain in writing, offer correction and grievance"],
        ["What does a breach procedure need?", "Definition, incident contact, first-hour steps, Rule 7 timings, templates, register, drill"],
        ["How do you assess a new system's privacy risk?", "PIA: describe, check necessity, list risks to people, controls, residual risk and sign-off"],
        ["How would you handle a vendor holding personal data?", "Contract checklist: instructions only, security, breach notice, location, logs, deletion, audit"],
        ["A department says it is too busy for any of this. What do you do?", "Find the worry, shrink the first ask, start with the contact and breach procedure, offer to draft"],
        ["What would you report each month?", "Verdict, a few measures, done, blockers, asks, next; honest status"],
      ],
    ),
    tip("Prepare two true stories: one in which you explained a rule to someone who did not want to hear it, and one in which a process you built caught a problem. Tell each as situation, action, result and what you would change."),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "A department asks for one training session for all staff. What is the best response?",
        options: [
          "Agree: one session is enough",
          "Offer shorter sessions for each group, because leaders, front-desk staff and technical teams need different things",
          "Refuse to train",
          "Send a PDF",
        ],
        answer: 1,
        why: "Each group has different decisions and tasks. Specific sessions work better than one general talk.",
      },
      {
        q: "Why should staff be told that reporting a mistake early is welcome?",
        options: [
          "To collect more reports for statistics",
          "Because fear makes people hide mistakes, and hidden mistakes become larger breaches",
          "Because the law requires praise",
          "It makes no difference",
        ],
        answer: 1,
        why: "The 72-hour clock and the harm to people both depend on early reporting. Safe reporting is a control.",
      },
      {
        q: "An auditor asks to see evidence of training. What should you have?",
        options: [
          "A verbal assurance",
          "A training plan, attendance records, materials and results",
          "A photograph of the building",
          "Nothing, training is not audited",
        ],
        answer: 1,
        why: "Auditors look for evidence. Keep records as you go.",
      },
      {
        q: "A department scores a status colour that the Secretary dislikes. What should the compliance officer do?",
        options: [
          "Change the colour to please the Secretary",
          "Apply the agreed status rule, report the colour it gives and explain it calmly",
          "Leave the department out of the report",
          "Delete the report",
        ],
        answer: 1,
        why: "Credibility depends on applying the same rules to every department. Report what is true.",
      },
      {
        q: "In the capstone, a clerk has emailed the Pension file to a wrong address while the main duties are not yet in force. What should you do?",
        options: [
          "Nothing, because the Rules do not apply yet",
          "Treat it as a live breach: contain it, tell the DDO and the CISO, log it, tell the widows plainly and use it to test the procedure",
          "Blame the clerk in writing",
          "Wait for the Board to ask",
        ],
        answer: 1,
        why: "The harm to people is real now, and practising the response before the duties apply is valuable.",
      },
    ),

    takeaways(
      "Train each group for what it must do differently: leaders decide, front-desk staff report and answer, technical teams build and keep logs.",
      "Teach five simple rules, practise them, and make early reporting safe.",
      "Keep an evidence folder: registers, notices, requests, breaches, vendor contracts, assessments, training records.",
      "Report a handful of honest measures with the trend, the blocker and the ask. Apply the same status rules to every department.",
      "Work with the Data Steward and the Security Officer on one calendar so departments are not asked three times.",
      "For interviews, explain each duty simply, say what you would do on Monday, and prepare two true stories.",
    ),

    h2("references", "References and further reading"),
    refs(S.rules, S.actSection8, S.actSection7, S.actSection17, S.asdp2026Sentinel),
  ],
};
