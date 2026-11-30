import type { ClassifyVisual, CourseModule, DecisionVisual, FlowVisual } from "../types";
import { h2, h3, p, ul, ol, note, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const TIMELINE: FlowVisual = {
  kind: "flow",
  stateTitle: "What applies from this date",
  steps: [
    { label: "13 Nov 2025: Rules published", detail: "The DPDP Rules, 2025 were published in the Gazette (G.S.R. 846(E)). Rules 1, 2 and 17 to 21, which cover the short title, definitions and the Data Protection Board, came into force at once.", state: { "In force": "Board and definitions", "Not yet": "Duties of departments" }, tone: "primary" },
    { label: "Nov 2026: consent managers", detail: "Rule 4, on registration of Consent Managers, comes into force one year after publication. It matters little to a department today, but it shows the phasing.", state: { "In force": "Board, definitions, Rule 4", "Not yet": "Duties of departments" }, tone: "primary" },
    { label: "About 13 May 2027: the main duties", detail: "Rules 3 and 5 to 16, and 22 and 23, come into force eighteen months after publication. These are notices, State processing standards, security safeguards, breach intimation, retention, children's data and the rights of Data Principals.", state: { "In force": "Everything", "Not yet": "Nothing" }, tone: "danger" },
    { label: "Your job now", detail: "Departments that begin mapping, noticing and training only in May 2027 will be late. The months in between are for building the registers, notices, procedures and drills that these rules assume are already there.", state: { "In force": "Everything", "Not yet": "Nothing" }, tone: "success" },
  ],
};

const WHO_IS_WHO: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "principal", label: "Data Principal" },
    { id: "fiduciary", label: "Data Fiduciary" },
    { id: "processor", label: "Data Processor" },
  ],
  items: [
    { text: "A student who applies for the Rural Scholarship", bucket: "principal", why: "The individual the personal data is about." },
    { text: "The department that decides what scholarship data to collect and why", bucket: "fiduciary", why: "It determines the purpose and means of processing, so it is the Data Fiduciary." },
    { text: "A private company hosting the scholarship portal under a contract with the department", bucket: "processor", why: "It processes personal data on behalf of the department. The department stays responsible for it." },
    { text: "The parent of a child who applies for a nutrition scheme", bucket: "principal", why: "For a child, the Act treats the parent or lawful guardian as included in the Data Principal." },
    { text: "The bank that the department sends payment files to, so it can pay the student", bucket: "processor", why: "If it acts only on the department's instructions to carry out the payment, it processes on the department's behalf. If it decides its own uses of the data, it may be a fiduciary in its own right. Check the arrangement." },
    { text: "The District Programme Officer who decides which fields the pension register will hold", bucket: "fiduciary", why: "The decision about purpose and means is the department's. The officer acts for the department, which is the fiduciary." },
  ],
};

const IS_STATE_COVERED: DecisionVisual = {
  kind: "decision",
  start: "notified",
  nodes: {
    notified: {
      question: "Has the Central Government notified this department or body under section 17(2)(a) (security, public order and similar grounds)?",
      options: [
        { label: "Yes", next: "exempt" },
        { label: "No, or we are not sure", next: "default" },
      ],
    },
    exempt: {
      outcome: "The Act does not apply to that processing",
      text: "Only a written notification does this. Keep a copy, note exactly what it covers and apply the DPDP rules to everything it does not cover.",
      tone: "primary",
    },
    default: {
      question: "Is the processing only for research, archiving or statistics, with no decision about any individual?",
      options: [
        { label: "Yes", next: "research" },
        { label: "No", next: "covered" },
      ],
    },
    research: {
      outcome: "Exempt if it follows the Second Schedule standards",
      text: "Section 17(2)(b) and Rule 16 allow this, but only where the data is not used for a decision specific to a person and the standards are met. Record how you checked.",
      tone: "success",
    },
    covered: {
      outcome: "Assume the Act applies in full",
      text: "Treat the department as a Data Fiduciary. For State benefits, services, certificates and licences the usual basis is section 7(b), which has its own standards in Rule 5 and the Second Schedule. Section 17(4) relaxes only some erasure and correction duties for State processing.",
      tone: "danger",
    },
  },
};

export const m1: CourseModule = {
  slug: "dpdp-essentials",
  number: 1,
  title: "The DPDP Act and Rules, for a State department",
  summary: "What the Act and Rules require, what changes when the Data Fiduciary is a government department, which dates matter, and where your role fits.",
  minutes: 30,
  blocks: [
    h2("why", "Why this role exists"),
    p("Every scheme a department runs collects personal data: names, addresses, bank accounts, health details, photographs. For years the rules on handling it were scattered and mostly informal. The **Digital Personal Data Protection (DPDP) Act, 2023** put them in one law, and the **DPDP Rules, 2025** said how to apply it."),
    p("Your Terms of Reference describe this role as the *central coordination point between CDM and Government Departments* for privacy compliance: mapping personal data, drafting notices and consent forms, handling Data Principal rights, assessing privacy risk and getting departments ready for a breach. This course teaches each of those jobs."),
    warn("This is training material, not legal advice. Statutory wording in this course was read from the Gazette text of the Rules and the verbatim text of the Act, but dates, notifications and exemptions change. Before you advise a department on a point of law, check the current text and ask the CDM's legal adviser.", "A note on sources"),

    h2("timeline", "The dates that matter"),
    p("The Rules came into force in stages. That is the most useful thing to know on day one, because it tells you how much time departments have."),
    visual(
      "From publication to full force",
      "Press Start, or click a step. The panel shows what applies at that stage.",
      TIMELINE,
      "Most of the duties that touch a department apply from about 13 May 2027, eighteen months after publication. Some summaries give 14 May, so confirm the exact date in the Gazette.",
    ),
    note("The Rules say **eighteen months after the date of publication** for rules 3 and 5 to 16, and **one year** for rule 4. They were published on 13 November 2025. The Act's own sections were also brought into force in stages, so check the commencement notification for the section you are relying on."),

    h2("terms", "The words the law uses"),
    p("Seven words carry most of the Act. Learn them in the department's own terms."),
    table(
      ["Term", "Meaning, in short", "Example in a scholarship scheme"],
      [
        ["Personal data", "Any data about an individual who is identifiable by or in relation to it", "Name, Aadhaar-linked details, address, bank account, marks"],
        ["Digital personal data", "The Act covers personal data in digital form, or digitised later", "The portal record; a scanned register"],
        ["Processing", "Any operation on it: collecting, storing, using, sharing, erasing and more", "Entering, approving, paying, exporting"],
        ["Data Principal", "The person the data is about. For a child, this includes the parent or lawful guardian", "The student, or her parent"],
        ["Data Fiduciary", "Whoever decides why and how the data is processed", "The department"],
        ["Data Processor", "Whoever processes on behalf of a Data Fiduciary", "The portal vendor"],
        ["Personal data breach", "Unauthorised processing, or accidental disclosure, loss or alteration that compromises confidentiality, integrity or availability", "A spreadsheet of beneficiaries emailed to the wrong list"],
      ],
    ),
    visual(
      "Who is who?",
      "Place each party where it belongs.",
      WHO_IS_WHO,
      "The same data can pass through several parties. The department, as the Data Fiduciary, stays answerable for all of them.",
    ),

    h2("map", "What a Data Fiduciary must do: the Act on one page"),
    p("You will meet these duties one by one in later modules. This is the map."),
    table(
      ["Duty", "In plain words", "Module"],
      [
        ["Lawful basis (sections 6 and 7)", "Have consent, or one of the Act's listed legitimate uses", "2"],
        ["Notice (section 5, Rule 3)", "Tell people what is collected and why, in plain language, in English or an Eighth Schedule language", "4"],
        ["Purpose and accuracy (section 8)", "Use data for the stated purpose; keep it complete, accurate and consistent when used for decisions", "2, 3"],
        ["Security (section 8(5), Rule 6)", "Take reasonable safeguards, including encryption, access control, logs and backups", "7 (and the Security course)"],
        ["Breach intimation (section 8(6), Rule 7)", "Tell the Board and affected people; detailed report to the Board within 72 hours", "7"],
        ["Erasure (section 8(7), Rule 8)", "Erase when consent is withdrawn or the purpose is served, unless the law needs it kept", "3, 5"],
        ["Contact point (section 8(9), Rule 9)", "Publish the contact details of a person who can answer questions", "4"],
        ["Grievance redress (section 8(10), Rule 14)", "A working complaints mechanism, with a published response time of no more than 90 days", "5"],
        ["Children and persons with a guardian (section 9, Rules 10 to 12)", "Verifiable consent of the parent or guardian; no harm to a child's well-being", "6"],
        ["Responsibility for processors (section 8(1), (2))", "A valid contract; the fiduciary remains responsible", "6"],
      ],
      "Section and rule numbers are from the Act and the Rules as read for this course. Confirm them in the official text before quoting.",
    ),
    h3("Rights of Data Principals"),
    ul(
      "**Access** to a summary of their data and the processing done on it (section 11).",
      "**Correction, completion, updating and erasure** (section 12).",
      "**Grievance redress**, which must be used before going to the Board (section 13).",
      "**Nomination** of another person to exercise their rights on their death or incapacity (section 14).",
    ),
    p("And Data Principals have **duties** too (section 15): not to impersonate others, not to hide material facts when giving data for State documents, and not to file false or frivolous complaints."),

    h2("state", "What changes for a government department"),
    p("A department is a Data Fiduciary like any other. The Act then makes room for what the State must do, in four ways. Learn them exactly, because they are easy to over-read."),
    ol(
      "**A legitimate use that needs no consent.** Section 7(b) lets the State and its instrumentalities process personal data to give a subsidy, benefit, service, certificate, licence or permit, in the ways the Act and Rules set out. Rule 5 and the Second Schedule say how.",
      "**Other State legitimate uses.** Section 7 also covers State functions under law and some legal duties to disclose. These are listed uses, not a general licence.",
      "**Some erasure and correction duties are relaxed.** Section 17(4) says that for State processing, section 8(7) (erasure) and section 12(3) (erasure on request) do not apply. Section 12(2) does not apply where the processing does not involve a decision that affects the person.",
      "**A full exemption exists only if notified.** Under section 17(2)(a), the Central Government may notify a State instrumentality in the interests of security, public order and similar grounds. Without such a notification, there is no blanket exemption for government.",
    ),
    visual(
      "Is the department covered?",
      "Answer each question to see how the Act would treat the processing.",
      IS_STATE_COVERED,
      "For almost all welfare and service-delivery data, the answer is the last box: the Act applies, with section 7(b) as the usual basis.",
    ),
    warn("Do not tell a department it is exempt because it is government. Exemptions are narrow, written down and notified. If a department believes it holds a notification, ask for the copy and file it.", "Exemption is the exception"),
    h3("What the State standards ask for"),
    p("Rule 5 points to the **Second Schedule**, which lists the standards for State processing under section 7(b). In short, processing must be:"),
    ul(
      "lawful, and for the uses that section 7(b) allows;",
      "limited to the personal data necessary;",
      "done with reasonable efforts to keep it complete, accurate and consistent;",
      "kept only as long as required for the use or by law;",
      "protected by reasonable security safeguards, including against failures by processors;",
      "accompanied by an intimation to the Data Principal giving a contact person and how to exercise rights; and",
      "backed by accountability of the person who decides the purpose and means.",
    ),
    p("Notice that these are the same ideas as in the Steward course: know what you hold, keep it accurate, label it, share it properly. DPDP adds a legal duty to each."),

    h2("penalties", "What is at stake"),
    p("The Act's Schedule sets maximum penalties the Data Protection Board may impose. They are ceilings, not fixed amounts, and the Board looks at the facts. Even so, they show what the law treats as most serious."),
    table(
      ["Failure", "Maximum penalty (Schedule)"],
      [
        ["Failing to take reasonable security safeguards (section 8(5))", "Up to ₹250 crore"],
        ["Failing to notify the Board or affected people of a breach (section 8(6))", "Up to ₹200 crore"],
        ["Breaching the duties on children's data (section 9)", "Up to ₹200 crore"],
        ["Breaching Significant Data Fiduciary duties (section 10)", "Up to ₹150 crore"],
        ["Other breaches of the Act or Rules", "Up to ₹50 crore"],
        ["A Data Principal breaching her duties (section 15)", "Up to ₹10,000"],
      ],
      "From the Schedule to the Act, read from the verbatim text.",
    ),
    p("Two lessons. Security and breach handling carry the largest penalties, so Module 7 and the Security course matter. And failures of ordinary duties, such as notices, consent and rights, fall under the general ceiling, which is lower but still large."),

    h2("role", "Where you fit"),
    p("Your ToR gives you seven areas of work. In this course they become modules."),
    table(
      ["Your ToR area", "Module"],
      [
        ["DPDP compliance implementation: advise departments, monitor compliance", "1, 2, 8"],
        ["Data discovery, mapping and documentation", "3"],
        ["Consent and Data Principal rights: notices in English and Assamese; request handling", "4, 5"],
        ["Privacy governance and risk management: policies, risk assessments", "6"],
        ["Privacy incident and breach readiness", "7"],
        ["Stakeholder coordination and capacity building", "8"],
        ["Monitoring, reporting and documentation", "8"],
      ],
    ),
    h3("You are not the Data Protection Officer"),
    p("The Act requires a **Data Protection Officer** only for Significant Data Fiduciaries, a class the Central Government notifies. Other fiduciaries must publish the contact details of a person who can answer questions. Your role supports departments in doing that. Whether a department's named contact is you, a departmental officer or a post in the CDM is a decision for the CDM and the department."),
    example("A department asks: *Are we exempt because we are a government office?* A good answer: *Not automatically. The Act applies unless a notification says otherwise. For our schemes the main basis is likely section 7(b), with the standards in the Second Schedule. Let me check whether the department holds any notification and note the basis for each scheme in the register.* The officer neither gives a quick yes nor a flat no. They state the rule and offer the next step.", "How to answer an exemption question"),

    exercise({
      title: "Explain it to a Secretary",
      brief: "The Secretary of a (fictional) Department of Social Welfare asks you, in a corridor: \"What is this DPDP thing and does it apply to us? We only give pensions.\"",
      tasks: [
        "Write five plain sentences you could say in two minutes.",
        "Say what you would ask for next.",
      ],
      hints: [
        "Pensions mean names, ages, bank accounts and sometimes health details: personal data.",
        "Keep the dates and the main duties in view, and do not claim an exemption.",
      ],
      model: [
        "*DPDP is the national law on personal data. Your pension scheme collects names, ages and bank details, so the department is a Data Fiduciary. The law applies to us unless a specific notification exempts us, and I am not aware of one. For pensions the usual basis is that the State is giving a benefit, with standards set in the Rules. The main duties, including notices, security and breach reporting, come into force around May 2027, so the next six months are for getting ready: knowing what data we hold, writing the notice, setting up rights requests and a breach plan.*",
        "Next: ask for a one-hour meeting with the pension section to start mapping its data, and ask whether the department holds any notification under section 17.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "A department's portal is run by a private vendor under a contract. Who is the Data Fiduciary for the beneficiaries' data?",
        options: [
          "The vendor, because it holds the data",
          "The department, which decides the purpose and means; the vendor is a Data Processor",
          "Nobody, because the data is on a vendor's servers",
          "The Data Principal",
        ],
        answer: 1,
        why: "The one who decides why and how the data is processed is the fiduciary. A processor acts on its behalf, and the fiduciary stays responsible.",
      },
      {
        q: "A colleague says: 'We're a government department, so DPDP does not apply to us.' What is the right response?",
        options: [
          "Agree, since the State is exempt",
          "Say it applies unless a specific notification under section 17 covers the processing, and ask whether the department holds one",
          "Say it only applies to private companies",
          "Say the Rules have not been published",
        ],
        answer: 1,
        why: "Exemptions are narrow and notified. There is no general exemption for government departments.",
      },
      {
        q: "Which part of the Rules matters most to a department giving pensions and scholarships?",
        options: [
          "Rule 4 on Consent Managers only",
          "Rule 5 and the Second Schedule on State processing, with the notice, security, breach and rights rules",
          "Rule 13 on Significant Data Fiduciaries only",
          "The rules on the Board's salaries",
        ],
        answer: 1,
        why: "Rule 5 and the Second Schedule set the standards for State benefits and services. The notice, security, breach and rights rules sit alongside it.",
      },
      {
        q: "When do most of the Rules' duties on departments come into force?",
        options: [
          "Immediately, on 13 November 2025",
          "About eighteen months after publication, around mid-May 2027, with the Board and definitions in force earlier",
          "They never do",
          "In 2030",
        ],
        answer: 1,
        why: "Rules 3 and 5 to 16 come into force eighteen months after publication. The Board and definitions came earlier, and Rule 4 one year after.",
      },
      {
        q: "Which of these carries the highest penalty ceiling in the Act's Schedule?",
        options: [
          "A Data Principal filing a frivolous grievance",
          "Failing to take reasonable security safeguards to prevent a personal data breach",
          "Failing to publish a contact person",
          "A late reply to an email",
        ],
        answer: 1,
        why: "Security safeguards carry the top ceiling, up to ₹250 crore. Breach notification failures follow at up to ₹200 crore.",
      },
    ),

    takeaways(
      "The Act applies to a department as a Data Fiduciary that decides why and how personal data is processed. A vendor that processes for it is a Data Processor.",
      "Most department duties begin about 13 May 2027. The months before are for mapping, notices, request handling and breach drills.",
      "State processing for benefits and services usually rests on section 7(b), with standards in Rule 5 and the Second Schedule.",
      "Do not assume an exemption. Section 17(2)(a) needs a notification; section 17(4) relaxes only some erasure and correction duties.",
      "Security and breach handling carry the largest penalty ceilings.",
      "You support and advise. The department and CDM decide who the published contact person is.",
    ),

    h2("references", "References and further reading"),
    refs(S.rules, S.actSection7, S.actSection8, S.actSection17, S.actSchedule, S.rulesSummary),
  ],
};
