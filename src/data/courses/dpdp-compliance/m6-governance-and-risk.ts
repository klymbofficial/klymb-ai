import type { ClassifyVisual, CompareVisual, CourseModule, DecisionVisual } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const WHICH_TOOL: CompareVisual = {
  kind: "compare",
  options: [
    { id: "pia", label: "Privacy impact assessment", summary: "Looks ahead at one activity or system" },
    { id: "gap", label: "Gap assessment", summary: "Compares the department against the law's requirements" },
    { id: "audit", label: "Audit or review", summary: "Checks whether what was agreed is actually happening" },
  ],
  dimensions: [
    { label: "The question it answers", values: { pia: "What could go wrong for people if we do this, and how do we reduce it?", gap: "Which duties do we meet, partly meet or miss?", audit: "Are we following our own procedures, and is there evidence?" } },
    { label: "When to use it", values: { pia: "Before a new scheme, system, data-sharing arrangement or technology", gap: "At the start, and after law or structure changes", audit: "Periodically, once procedures are in place" } },
    { label: "What it produces", values: { pia: "Risks, controls and a sign-off before launch", gap: "A list of gaps with owners and dates", audit: "Findings with evidence and corrective actions" } },
  ],
  situations: [
    { label: "A department plans to start face-recognition attendance for its staff and wants to know the privacy risks first", best: "pia", why: "A new technology that processes biometric data. Assess before launch." },
    { label: "The CDM wants to know how ready each department is before May 2027", best: "gap", why: "A comparison against requirements, across departments." },
  ],
};

const RISK_LEVEL: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "high", label: "High risk" },
    { id: "medium", label: "Medium risk" },
    { id: "low", label: "Lower risk" },
  ],
  items: [
    { text: "Beneficiary lists with bank accounts kept in Excel on desktops and shared by email", bucket: "high", why: "Sensitive data, many copies, weak controls and a large number of people. A breach would cause direct financial harm." },
    { text: "A portal that holds scholarship applications, with role-based access and logs", bucket: "medium", why: "The data is significant, but controls exist. Residual risk depends on how well they work." },
    { text: "A public dashboard showing district-wise totals of scholarships", bucket: "low", why: "Aggregated, no individuals identified. Check for tiny counts." },
    { text: "A vendor outside India with access to the full portal database for support", bucket: "high", why: "Wide access to full records by a processor whose location and controls are unclear. Rule 15 on cross-border transfer needs checking." },
    { text: "A paper register of complaints kept in a locked cabinet at the district office", bucket: "medium", why: "Limited exposure, but no logs and no copy. Loss or misuse would be hard to detect." },
    { text: "Child nutrition records, held in an app that tracks a child's location daily", bucket: "high", why: "Children's data with location tracking. Section 9(3) bars tracking and behavioural monitoring of children unless an exemption applies." },
  ],
};

const CHILD_CONSENT: DecisionVisual = {
  kind: "decision",
  start: "child",
  nodes: {
    child: {
      question: "Is the person a child (under 18), or a person with a disability who has a lawful guardian?",
      options: [
        { label: "Yes", next: "benefit" },
        { label: "No", next: "adult" },
      ],
    },
    adult: {
      outcome: "The usual rules apply",
      text: "Use the basis from Module 2. Section 9 is not engaged.",
      tone: "success",
    },
    benefit: {
      question: "Is the processing to provide a State benefit, service, certificate or licence in the interests of the child, under section 7(b)?",
      options: [
        { label: "Yes", next: "exempt" },
        { label: "No", next: "school" },
      ],
    },
    exempt: {
      outcome: "Parental consent and the tracking ban do not apply, but keep to what is necessary",
      text: "The Fourth Schedule exempts this from section 9(1) and 9(3), limited to what is necessary for the benefit. Section 9(2) still applies: do not process in a way likely to harm the child's well-being.",
      tone: "primary",
    },
    school: {
      question: "Is it an educational institution tracking or monitoring for its educational activities or the safety of enrolled children, or a health provider limited to the child's care?",
      options: [
        { label: "Yes", next: "listed" },
        { label: "No", next: "vc" },
      ],
    },
    listed: {
      outcome: "A listed exemption may apply, within its conditions",
      text: "Part A of the Fourth Schedule lists classes such as educational institutions and clinical establishments, each with limits on what they may do. Check the exact conditions and record how you meet them.",
      tone: "primary",
    },
    vc: {
      outcome: "Verifiable consent of the parent or guardian is needed",
      text: "Use Rule 10 (parent is an identifiable adult, checked against reliable details or a verified token) or Rule 11 (a guardian appointed by a court, a designated authority or a local level committee). Do not track or monitor the child or show targeted advertising.",
      tone: "danger",
    },
  },
};

export const m6: CourseModule = {
  slug: "governance-and-risk",
  number: 6,
  title: "Privacy governance, children's data and risk",
  summary: "How to set up the policies, roles and assessments that make compliance repeatable, handle children's data and vendors, and run a gap assessment that ends in a tracked action list.",
  minutes: 32,
  blocks: [
    h2("why", "Compliance that lasts"),
    p("A notice written once and a register filled once are a start. Compliance that lasts needs **people with clear roles, written procedures, a way to judge risk and a list of things still to fix.** That is privacy governance. Your ToR asks you to *develop and update privacy-related policies, procedures, guidelines and governance frameworks*, to conduct privacy risk assessments and compliance reviews, and to track remediation."),

    h2("kit", "The documents a department needs"),
    p("Do not write a thick manual. Write a small set of short documents that people can follow, and link them together."),
    table(
      ["Document", "Purpose", "Module"],
      [
        ["Privacy policy (department)", "Short statement of what the department commits to and who is responsible", "6"],
        ["Processing register and basis register", "What data, why, on what basis", "2, 3"],
        ["Notice and consent templates", "What people are told and asked", "4"],
        ["Rights request SOP and register", "How requests are handled and recorded", "5"],
        ["Breach response SOP and register", "How a breach is detected, escalated and reported", "7"],
        ["Retention schedule", "How long each kind of record is kept and the rule behind it", "3, 6"],
        ["Vendor clauses and checklist", "What processors must do", "6"],
        ["Training plan and attendance record", "Who has been taught what", "8"],
      ],
    ),
    tip("Write each SOP on one or two pages, in the form shown in the Data Steward course: purpose, scope, roles, numbered steps, records, exceptions, review date. Short SOPs get used."),

    h2("roles", "Who does what"),
    p("Privacy fails when everyone assumes someone else owns it. Write down who is responsible for what. A simple table is enough, using the roles in your ToR."),
    table(
      ["Task", "Data Owner", "DDO", "Compliance contact (you)", "Security / CISO", "IT"],
      [
        ["Decide the purpose and basis for a dataset", "Decides", "Approves", "Advises, records", "", ""],
        ["Approve a notice", "Reviews", "Approves", "Drafts", "", ""],
        ["Handle a rights request", "Decides", "Escalation", "Coordinates, records", "", "Acts on records"],
        ["Run a privacy assessment", "Provides facts", "Signs off", "Leads", "Advises on security", "Provides details"],
        ["Handle a breach", "Informs", "Decides on reporting", "Coordinates, records", "Leads technical response", "Acts"],
        ["Approve a vendor", "Requests", "Approves", "Reviews privacy terms", "Reviews security", "Advises"],
      ],
      "An example allocation. Adapt it with the CDM and each department, and write down who the departmental CISO is.",
    ),
    p("Notice two things. The **department decides**, and the compliance contact **coordinates and advises**, as the steward does for data. And the **security** role leads technical response, so your work and the Security Officer's must join up from the start."),

    h2("risk", "Assessing privacy risk"),
    p("**Privacy risk** here means the risk to **people**: the harm that could come to the person whose data it is, such as fraud, discrimination, embarrassment or loss of benefits. It is not only the department's risk of embarrassment."),
    visual(
      "How risky is it?",
      "Place each situation by the level of privacy risk it carries. After each answer you see why.",
      RISK_LEVEL,
      "Risk rises with sensitivity of data, number of people, weakness of controls and difficulty of reversing harm. Check each of these four, not just the technology.",
    ),
    h3("A risk scoring grid"),
    table(
      ["", "Impact: low", "Impact: medium", "Impact: high"],
      [
        ["Likelihood: high", "Medium", "High", "High"],
        ["Likelihood: medium", "Low", "Medium", "High"],
        ["Likelihood: low", "Low", "Low", "Medium"],
      ],
      "A simple three-by-three grid. Use the same grid every time, so scores can be compared.",
    ),
    h3("Which tool for which question?"),
    visual(
      "PIA, gap assessment or audit?",
      "Compare the three, then pick a situation to check your answer.",
      WHICH_TOOL,
      "They work together: a gap assessment finds where to begin, a PIA looks ahead at one plan, and an audit checks that agreed controls are working.",
    ),
    note("The Rules require a **Data Protection Impact Assessment and audit** every twelve months from a **Significant Data Fiduciary** (Rule 13). Most departments will not be one. A privacy impact assessment is still good practice for a new scheme, system, data-sharing arrangement or technology, and your ToR names it. Do it, and do not describe it as a legal requirement for a department unless the CDM confirms that it is."),
    h3("Running a privacy impact assessment"),
    ol(
      "**Describe the plan.** What data, from whom, for what purpose, using which systems and vendors?",
      "**Check necessity and proportion.** Is each data item needed? Is there a less intrusive way to reach the purpose?",
      "**Check the basis and the notice** (Modules 2 and 4).",
      "**List risks to people.** For each, give likelihood and impact on the grid.",
      "**List controls** that would reduce them: less data, shorter retention, better access control, clear notice.",
      "**Score the risks left over.** If a high risk remains, the DDO decides whether to go ahead, change the plan or stop.",
      "**Record and review.** Keep the assessment with the project file and set a review date.",
    ),
    example("A department plans face-recognition attendance for its staff. The PIA notes: biometric data is hard to change if leaked; staff cannot easily refuse; the vendor stores templates abroad. Controls: store templates on department servers in India, give a non-biometric alternative, limit retention, and tell staff in writing. A high risk becomes medium. The DDO approves with those conditions.", "A PIA that changed the plan"),

    h2("gap", "A gap assessment, step by step"),
    p("A **gap assessment** compares a department with what the law and the CDM expect. It is the best way to see how far each department has to go and where to begin."),
    table(
      ["Requirement", "Status", "Evidence", "Owner", "Due"],
      [
        ["Personal data mapped; processing register kept", "Partial", "Register covers 3 of 10 schemes", "Data Owners", "31 Mar"],
        ["Lawful basis recorded for each purpose", "Not met", "No basis register", "Compliance contact", "28 Feb"],
        ["Notice available in English and Assamese", "Partial", "English on portal; none on paper forms", "Scholarship section", "30 Apr"],
        ["Contact person published", "Not met", "None on website or forms", "DDO", "15 Feb"],
        ["Rights request route and register", "Not met", "No route", "Compliance contact", "31 Mar"],
        ["Grievance mechanism with published time", "Partial", "Helpline exists; no stated time", "Nodal Officer", "31 Mar"],
        ["Security safeguards (see Security course)", "To confirm", "Assessment pending", "CISO", "30 Apr"],
        ["Breach procedure and register", "Not met", "None", "Compliance and Security", "30 Apr"],
        ["Vendor contracts with security terms", "To confirm", "Contract not seen", "Procurement", "31 Mar"],
        ["Staff training", "Not met", "None held", "Compliance contact", "15 May"],
      ],
      "A made-up result for one department. Every row has a status, a piece of evidence, a named owner and a date.",
    ),
    ul(
      "**Use the same checklist for every department.** That lets the CDM compare and report.",
      "**Base the status on evidence**, not on what someone says. *We have a policy* needs a document to point to.",
      "**Give every gap an owner and a date**, then track it in the same action tracker the steward uses.",
      "**Re-run it** at set intervals, such as quarterly, and show the movement.",
    ),

    h2("children", "Children and people with guardians"),
    p("Departments serve many children: school students, scholarship applicants, Anganwadi beneficiaries, child welfare cases. Section 9 of the Act and Rules 10 to 12 give children's data special treatment."),
    ul(
      "**Verifiable consent of the parent or lawful guardian** is needed before processing a child's data, where no exemption applies. Rule 10 asks the fiduciary to check that the person claiming to be the parent is an identifiable adult, by reference to reliable details it holds, or details or a virtual token from an authorised entity. Rule 11 asks that a guardian of a person with disability be appointed by a court, a designated authority or a local level committee.",
      "**No processing likely to harm a child's well-being** (section 9(2)), and **no tracking, behavioural monitoring or targeted advertising** aimed at children (section 9(3)).",
      "**Exemptions exist** (Rule 12 and the Fourth Schedule), within limits. Among them are State benefits and services given in the interests of a child under section 7(b), and listed classes such as educational institutions and clinical establishments, each with conditions.",
    ),
    visual(
      "Do we need a parent's consent?",
      "Answer each question to see what applies.",
      CHILD_CONSENT,
      "Even where an exemption removes the need for parental consent, section 9(2) still applies. Never treat an exemption as permission to ignore a child's interests.",
    ),
    warn("Age matters. A person under 18 is a child under the Act. Scholarship and school data often include people aged 14 to 17. Your register should flag where children's data appears.", "Flag children in the register"),

    h2("vendors", "Vendors and processors"),
    p("The department remains responsible for personal data even when a vendor handles it. The Act requires a valid contract with a processor, and the Rules ask for appropriate provision in the contract for reasonable security safeguards. Use a checklist before approving a vendor, and at renewal."),
    table(
      ["Contract point", "Why it matters"],
      [
        ["Acts only on the department's instructions", "The vendor does not use the data for its own purposes"],
        ["Security safeguards, at least as in Rule 6", "Encryption, access control, logs, backups"],
        ["Confidentiality for staff and sub-vendors", "Limits who sees the data"],
        ["Prompt notice of any breach to the department", "The department has to meet its own deadlines"],
        ["Where data is stored and who can access it", "Rule 15 and cross-border questions; support staff abroad"],
        ["Logs and data retention, with Rule 8(3) in mind", "The fiduciary must ensure the processor keeps logs for the required period"],
        ["Return or deletion at the end of the contract", "Data is not left behind"],
        ["Right to audit or to receive evidence", "The department can check"],
      ],
    ),
    p("Rule 15 says personal data may be transferred outside India subject to requirements the Central Government may specify for making it available to any foreign State or its agencies. Ask each vendor where it stores and accesses data, and record the answer."),

    exercise({
      title: "Gap assessment and a vendor",
      brief: "You assess the (fictional) Department of Rural Services. Findings: the department has a register covering only its Scholarship scheme; its portal notice is in English only; no contact person is published; there is no breach procedure; the portal vendor's contract says only that the vendor will 'maintain confidentiality'; the vendor's support staff are in another country and can log in to the database.",
      tasks: [
        "Give each finding a status (met, partial, not met, to confirm) and an owner.",
        "Score the vendor risk on the grid and say why.",
        "List the first three actions, in order.",
      ],
      hints: [
        "Use the 'Not met' status where there is no evidence. 'To confirm' means you cannot yet tell.",
        "Think about impact and likelihood: what data, how many people, how weak are the controls.",
      ],
      model: [
        "Register: Partial (Scholarship only): Data Owners. Notice: Partial (English only; none in Assamese): scholarship section. Contact person: Not met: DDO. Breach procedure: Not met: Compliance and Security. Vendor contract: Partial or not met (confidentiality only, no security terms, retention, breach notice or location terms): procurement and legal.",
        "High. Impact high: full portal database with names, bank accounts and some children's data. Likelihood medium to high: remote access from abroad under a thin contract, with unknown controls. Rule 15 and logging need checking.",
        "1. Publish a contact person and start a breach procedure (quick, and they matter most to people). 2. Get the vendor contract amended with security, breach notice, location, access logging and deletion terms, and ask the vendor how support access is controlled. 3. Extend the register to the other schemes and add the Assamese notice.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "What does 'privacy risk' measure?",
        options: [
          "The risk of bad press for the department",
          "The risk of harm to the people whose data it is, such as fraud, discrimination or loss of benefits",
          "The cost of the software",
          "The risk of a server failing",
        ],
        answer: 1,
        why: "Privacy risk is about people. Harm to the department follows from it, but the assessment starts with the person.",
      },
      {
        q: "Is a Data Protection Impact Assessment legally required of every government department under the Rules?",
        options: [
          "Yes, every year",
          "Rule 13 requires it annually of a Significant Data Fiduciary; for other departments it is good practice your ToR asks for, unless the CDM says otherwise",
          "No, it is banned",
          "Only for children's data",
        ],
        answer: 1,
        why: "Rule 13 applies to Significant Data Fiduciaries. Do the assessment as good practice and do not call it a legal duty for a department without confirmation.",
      },
      {
        q: "A scholarship dataset includes applicants aged 15. Which statement is right?",
        options: [
          "Under 18 is not a child under the Act",
          "They are children. Check whether a State-benefit exemption applies, keep section 9(2) in mind and flag children in the register",
          "Children's data is never allowed",
          "Parents must always sign every form",
        ],
        answer: 1,
        why: "A child is under 18. A State benefit in the child's interests may be exempt from parental consent within limits, but 9(2) still applies.",
      },
      {
        q: "Why must a gap assessment give each gap an owner and a date?",
        options: [
          "To meet a format rule",
          "Because gaps without an owner and a date are not tracked and stay open",
          "To share blame",
          "Because the Act requires it",
        ],
        answer: 1,
        why: "An assessment is only useful if it leads to fixes. Owners and dates turn findings into actions.",
      },
      {
        q: "A vendor's contract says only that it will 'maintain confidentiality'. What should the compliance officer do?",
        options: [
          "Accept it, because confidentiality is enough",
          "Raise the gap: ask for security terms, breach notice, data location, logging and deletion, and involve procurement and legal",
          "Cancel the contract at once",
          "Ignore it until a breach",
        ],
        answer: 1,
        why: "The department stays responsible. The contract should cover security safeguards, breach notice, location, logs and deletion.",
      },
    ),

    takeaways(
      "Keep a small set of short documents: policy, registers, notices, SOPs, retention schedule, vendor clauses and a training plan.",
      "Write down who does what. The department decides, you coordinate and advise, and security leads technical response.",
      "Privacy risk is risk to people. Use one scoring grid. Do a PIA before new schemes, systems or technology, as good practice, and say so.",
      "A gap assessment gives every requirement a status, evidence, owner and date, and is re-run on a schedule.",
      "Children are under 18. A State-benefit exemption may remove parental consent, but never the duty not to harm a child's well-being.",
      "Vendors do not remove the department's responsibility. Use a contract checklist, including data location and logs.",
    ),

    h2("references", "References and further reading"),
    refs(S.rules, S.actSection8, S.actSection7, S.actSchedule),
  ],
};
