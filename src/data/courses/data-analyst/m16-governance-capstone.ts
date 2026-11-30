import type { ClassifyVisual, CompareVisual, CourseModule } from "../types";
import { h2, h3, p, ul, note, tip, warn, table, code, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const RISK_OWNER: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "quality", label: "Data quality risk" },
    { id: "privacy", label: "Privacy risk" },
    { id: "security", label: "Security risk" },
  ],
  items: [
    { text: "Two systems disagree on revenue, so reports contradict each other", bucket: "quality", why: "Consistency between sources is a quality problem, fixed by agreeing a source of truth." },
    { text: "Customer data used for targeting without a recorded basis", bucket: "privacy", why: "Whether the use is permitted is a privacy and compliance question." },
    { text: "A vendor with admin access to the database and no logging", bucket: "security", why: "Excess access and no visibility are security safeguards failing." },
    { text: "An analytics model trained on data that is two years old", bucket: "quality", why: "Timeliness affects whether results can be trusted." },
    { text: "A notice that does not mention sharing with partners", bucket: "privacy", why: "People were not told what happens to their data." },
    { text: "Backups never tested for restore", bucket: "security", why: "Availability and recovery are security controls that need testing." },
  ],
};

const STAKEHOLDER_STYLE: CompareVisual = {
  kind: "compare",
  options: [
    { id: "order", label: "Giving orders", summary: "\"You must fix this by Friday.\"" },
    { id: "ask", label: "Asking with a reason and a date", summary: "\"For the board review on the 20th, could you send the list by Friday?\"" },
    { id: "wait", label: "Waiting politely", summary: "\"Whenever you get a moment, it would be nice if...\"" },
  ],
  dimensions: [
    { label: "Effect on the other person", values: { order: "Defensive: you have no authority over them", ask: "Cooperative: they see why and by when", wait: "Relaxed: no reason to prioritise" } },
    { label: "Effect on the deadline", values: { order: "Often met on paper, with weak work", ask: "Usually met, with a better result", wait: "Missed, and nobody is surprised" } },
    { label: "Your position", values: { order: "Overstepping", ask: "A colleague with a clear need", wait: "Easy to ignore" } },
  ],
  situations: [
    { label: "A team lead has not replied for ten days to a request for a dataset list that a review depends on", best: "ask", why: "A reason and a date turn a vague request into a task. If it is still ignored, escalate through your manager." },
  ],
};

export const m16: CourseModule = {
  slug: "governance-capstone",
  number: 16,
  title: "Risk, governance, reporting and capstone",
  summary: "How to bring quality, privacy and security together into one risk view, one set of routines and one honest report, then put the whole course to work on a case, with interview preparation.",
  minutes: 40,
  blocks: [
    h2("why", "Putting it together"),
    p("The earlier modules treated data quality, privacy and security one at a time. In real work they arrive together. A single request, such as *build a churn model from customer data*, touches whether the data is good, whether you may use it and whether it will be safe. This module shows how to hold all three at once, with a small set of routines that make the work repeatable."),

    h2("risk", "One risk view"),
    p("Keep one **risk register** for a data project or system, with all three kinds of risk side by side, scored on the same grid (Module 12). It lets leaders see the whole picture and decide what to fix first."),
    visual(
      "Which kind of risk is it?",
      "Place each risk. After each answer you see why.",
      RISK_OWNER,
      "Some risks sit in two places. What matters is that each has one owner and one date.",
    ),
    table(
      ["Risk", "Type", "Likelihood", "Impact", "Score", "Owner", "Action and date"],
      [
        ["Loyalty data used for targeting with no basis recorded", "Privacy", "Medium", "High", "High", "Head of Marketing", "Record basis or stop; 30 Jan"],
        ["Excel exports of customer data on desktops", "Security", "High", "High", "High", "IT lead", "Move to approved workspace; 28 Feb"],
        ["Blank city in 7% of members", "Quality", "High", "Medium", "High", "CRM owner", "Make field mandatory; 15 Feb"],
        ["Vendor contract has no breach-notice clause", "Security and privacy", "Medium", "High", "High", "Procurement", "Amend contract; 31 Jan"],
      ],
      "A made-up register. One list, three kinds of risk, one scoring grid.",
    ),
    h3("Privacy impact assessments and gap assessments"),
    p("Two tools give the register its content. A **gap assessment** compares an organisation with what the law and standards expect, and gives each requirement a status, evidence, owner and date. A **privacy impact assessment (PIA)** looks ahead at one new plan: describe it, check necessity, list the risks to people, add controls, score what is left and get a sign-off. Rule 13 of the DPDP Rules requires a Data Protection Impact Assessment and audit every year from a **Significant Data Fiduciary**. Most organisations are not one, but a PIA before a new system, data-sharing arrangement or technology is good practice."),
    table(
      ["Requirement", "Status", "Evidence", "Owner", "Due"],
      [
        ["Data inventory and processing register kept", "Partial", "Covers 3 of 10 systems", "Data owners", "31 Mar"],
        ["Basis recorded for each purpose", "Not met", "No register", "Privacy lead", "28 Feb"],
        ["Notice in the languages users read; contact published", "Partial", "English only; no contact", "Privacy lead", "30 Apr"],
        ["Rights request route and register", "Not met", "None", "Privacy lead", "31 Mar"],
        ["MFA, access reviews, logging", "Partial", "MFA on email only; no reviews", "Security lead", "30 Apr"],
        ["Vendor contracts with security terms", "To confirm", "Contracts not reviewed", "Procurement", "31 Mar"],
        ["Breach procedure, register and drill", "Not met", "None", "Security and privacy leads", "30 Apr"],
        ["Staff training", "Not met", "None", "Privacy lead", "15 May"],
      ],
      "A made-up result. Status comes from evidence, not from what someone says.",
    ),
    tip("Use the same checklist for every team or system so results can be compared, and base each status on a document you can point to."),

    h2("routines", "Routines that make it repeatable"),
    p("A few short documents are worth more than a thick manual."),
    table(
      ["Document", "Purpose"],
      [
        ["Inventory, dictionary, glossary, catalogue", "What data exists and what it means (Modules 2, 3)"],
        ["Quality issues log", "Problems tracked to closure (Module 4)"],
        ["Sharing register and SOP", "Requests handled and recorded (Module 9)"],
        ["Basis register and notices", "Why data is used and what people are told (Modules 10, 11)"],
        ["Rights requests register", "Requests answered on time (Module 11)"],
        ["Access review and vulnerability tracker", "Technical gaps and fixes (Modules 13, 14)"],
        ["Breach procedure and register", "Incidents handled and learned from (Module 15)"],
      ],
    ),
    h3("Writing an SOP that people follow"),
    p("A **Standard Operating Procedure** says who does what, in order, using what, and where it is recorded. Keep it to a page or two, test it on someone new, get it approved by the person who answers for it, and version it."),
    code("text", "A short SOP, as it might be drafted", `SOP-02: Publishing a dashboard                       Version 1.0, 20 Jan 2027
Approved by: Head of Analytics

Purpose: To make sure a dashboard is correct, safe to share and owned.

Scope: Any dashboard shown to people outside the team that built it.

Roles: Author (builds and checks); Data owner (approves data use);
Reviewer (a second analyst); Security (access settings).

Steps
1. Author: write the headline, definitions, source, date and owner on the page.
2. Author: reconcile totals with a trusted figure; record the difference.
3. Author: check for personal data and small groups; aggregate or suppress.
4. Reviewer: repeat steps 2 and 3 independently and sign off.
5. Data owner: approve the data use and audience.
6. Author: set access by role; switch off public links and raw-data export.
7. Author: record in the catalogue with a review date.

Records: Dashboard register entry and reviewer's note.
Exceptions: Urgent dashboards may be published after steps 1 to 4 with the owner's
written approval, and completed within 5 working days.
Review: Every six months.`),

    h2("people", "Working with the people who hold the data"),
    p("The three roles behind this course all depend on one skill: getting information and action from people who do not report to you. You have no authority to order and you should not wait. What you have is a reason, a date and a good relationship."),
    visual(
      "Order, ask or wait?",
      "Compare the three, then pick the situation to check your answer.",
      STAKEHOLDER_STYLE,
      "Asking with a reason and a date is not soft. It is the most reliable way to get something done by someone who does not report to you.",
    ),
    ul(
      "**Map who matters**: who decides, who holds the data, who can block, who does the daily work. The person who opens the files every day is often the most useful.",
      "**Meetings**: an agenda before, decisions and actions with names and dates during, minutes within a day.",
      "**Ask for one thing at a time**, for something that already exists, and offer to draft the rest.",
      "**Find the worry** behind resistance: blame, workload or loss of control. Treat the worry, not the words.",
      "**Escalate last**, through your manager, and never let the other person be surprised.",
    ),

    h2("report", "Reporting honestly"),
    p("Report a handful of measures from all three areas, with the trend, the blocker and the ask."),
    table(
      ["Question", "Measure"],
      [
        ["Do we know our data?", "Datasets in the inventory, confirmed by owners; catalogue entries live"],
        ["Can we trust it?", "Quality scores for priority datasets; open issues, with how many are old"],
        ["May we use it?", "Purposes with a recorded basis; notices in the right languages; rights requests answered on time"],
        ["Is it safe?", "Access reviews done; MFA coverage; high-severity findings open and their age"],
        ["Are we ready for an incident?", "Procedure in place; drills held; breaches and near misses logged, with time to report"],
      ],
    ),
    code("text", "A monthly status note, as it could be written", `Data readiness, Tara Retail, May 2027: AMBER

Verdict: On track for the main DPDP duties if the vendor contract is amended by 30 June.

Measures (last month in brackets):
- Datasets inventoried and owner-confirmed: 9 of 14 (6)
- Priority datasets with quality score: 3 of 5 (1)
- Purposes with a recorded basis: 6 of 11 (3)
- Customer notice in English and one regional language: yes (no)
- High-severity findings open: 2 (4), oldest 21 days
- Breach drill held: 1 (0); breaches logged: 1

Done: contact person published; first drill held; access review on the customer database.
Blocker: vendor contract still says only 'maintain confidentiality'. Procurement has owed a reply since 12 May.
Ask: please raise the contract amendment at Thursday's review.
Next: extend the register to the remaining datasets; patch the two open findings.`),
    ul(
      "**Show the trend**, not just the number.",
      "**Report bad news early and plainly.**",
      "**Do not report what you have not checked.** Say if a number is an estimate.",
      "**Use the same status rules** for every team.",
    ),
    warn("Do not tidy a number to please someone. A person caught softening figures loses the trust the whole job depends on.", "Report what is true"),

    h2("capstone", "Capstone: Tara Retail's loyalty analytics"),
    p("This case uses a **fictional** retailer and invented facts. Work through the three parts in a document. A model answer follows each part, and other good answers exist."),
    note("**The case file.** Tara Retail runs 40 stores and a mobile app, with a loyalty programme of about 400,000 members. A new analytics project will build a churn model and a regional dashboard from loyalty and order data. You are the analyst. You learn: (1) there is no inventory; data sits in a CRM, a till system, a marketing spreadsheet and an SMS vendor; (2) the CRM has 7% of cities blank and 580 member IDs that appear twice with different status; (3) the sign-up form is in English only and says members will receive 'vouchers and updates'; (4) the marketing head wants the model to target individual members and to share a member list with a delivery partner; (5) the SMS vendor's contract says only that it will 'maintain confidentiality' and its support staff are abroad; (6) analysts export customer data to Excel on their laptops, with single-factor sign-in; (7) last week an analyst emailed a 2,300-row extract to a wrong address; (8) the main DPDP duties begin in about six months.", "The case file"),
    exercise({
      title: "Capstone, part 1: know and trust the data",
      brief: "Using the case file, set the starting position for the data.",
      tasks: [
        "List the datasets and systems you can see already, and what is missing.",
        "Write two issues-log entries for the quality findings.",
        "Say what your first three questions to the owner are.",
      ],
      model: [
        "Datasets: loyalty members; purchases; vouchers; SMS list. Systems: CRM; till system; marketing spreadsheet; SMS vendor; analyst laptops and Excel exports. Missing: owners, retention, a catalogue, a dictionary and the partner list.",
        "DQ-001: completeness, city blank in 7% of members (about 28,000), high: regional reporting is understated; fix owner CRM team, make the field mandatory. DQ-002: uniqueness, 580 member IDs appear twice with different status, high: members may be treated as both active and closed; owner decides which record wins.",
        "(1) Who owns each dataset and what is the retention rule? (2) What does 'active member' mean, and is it the same in marketing and finance? (3) What were members told when they joined, and does it cover modelling and sharing with partners?",
      ],
    }),
    exercise({
      title: "Capstone, part 2: permission and protection",
      brief: "Handle the targeting request, the partner request and the security gaps.",
      tasks: [
        "Say what basis and notice questions the churn model raises, and what you would do.",
        "Say how you would reply to the partner list request.",
        "List the first three security fixes, in order, and why.",
      ],
      model: [
        "The form promised 'vouchers and updates'. A model targeting individuals is a new purpose with no recorded basis, and the statistical exemption does not cover decisions about individuals. Ask the privacy lead; likely options are consent for personalised offers, or aggregate segments instead. Update the notice and add a regional-language version.",
        "Log it, classify the list as personal data, ask what the partner needs, and offer aggregates or have Tara send the message itself so the partner never receives the list. If named records are essential, route to the owner with written conditions and check the notice and a contract with the partner.",
        "(1) Move analysis into an approved workspace with MFA and stop local Excel exports: it removes the main leak. (2) Amend the SMS vendor contract with security, breach-notice, location and deletion terms, and ask how support access from abroad is controlled and logged. (3) Run an access review on the CRM and turn on logging, so any future incident can be scoped.",
      ],
    }),
    exercise({
      title: "Capstone, part 3: respond and report",
      brief: "Handle the misdirected email, write the status note and name the first SOP.",
      tasks: [
        "Say what you do about the misdirected email, even though the main duties are not yet in force.",
        "Write a six-line status note, with a colour and the reason.",
        "Name the first SOP you would write, and why.",
      ],
      model: [
        "Treat it as a live incident: report at once if you were the person, or if someone else tells you, escalate to the incident contact; contain it by recalling the email and asking the recipient in writing to delete it; preserve the evidence; tell the privacy lead and leadership; record it in a breach register; tell the 2,300 customers in plain language. It is practice for the real thing and the first entry in the register.",
        "Status: *Tara Retail: RED.* Verdict: not ready on the current path. Measures: no inventory yet; basis recorded for 0 of 4 purposes; notice English only; single-factor sign-in with local exports; one unreported misdirected email. Blocker: no owners named for the datasets; vendor terms thin. Ask: please name owners this week and approve the move to a managed workspace. Next: inventory and breach procedure within two weeks.",
        "The data-request and sharing SOP, because requests are already arriving, an ad hoc answer carries risk, and the process is the same for every team.",
      ],
    }),

    h2("interview", "If you are preparing to apply"),
    p("This course was built from three real job descriptions for a state data programme: a **Data Steward**, a **DPDP Compliance, Rights and Breach Readiness Officer** and a **Security and Technical Readiness Officer**. Here is how the skills map, and some practice questions. They are examples, not any employer's actual questions."),
    table(
      ["Skill area (from the three job descriptions)", "Modules"],
      [
        ["Coordination and liaison with departments, owners and IT", "1, 16"],
        ["Inventories, registers, dictionaries, glossaries, metadata and cataloguing", "2, 3"],
        ["Data quality, profiling, standards and issues tracking", "4"],
        ["Classification, authorised sharing and records", "9"],
        ["DPDP compliance: lawful basis, notices, consent, rights", "10, 11"],
        ["Privacy risk assessments, policies and remediation tracking", "16"],
        ["Access, logging, encryption, backups and secure data exchange", "12, 13, 14"],
        ["Vulnerability and configuration reviews, cloud and vendor risk", "14"],
        ["Breach and incident response, reporting and drills", "15"],
        ["Dashboards, status reports, training and SOPs", "8, 16"],
        ["Analytics: SQL, preparation, statistics and storytelling", "5, 6, 7, 8"],
      ],
    ),
    p("The job descriptions name certifications such as CIPM, CIPP, CDPSE, ISO/IEC 27001 Lead Implementer or Auditor, CISSP, CISM, CISA, CCSP and CEH as added advantages. They are not required. What shows in an interview is whether you can explain a duty simply and say what you would do on Monday."),
    table(
      ["Practice question", "A strong answer includes"],
      [
        ["How do you make sure an analysis can be trusted?", "Source and owner, quality profile, documented cleaning steps, reconciliation to a trusted figure, stated limits"],
        ["A manager asks you to send customer data to a partner today. What do you do?", "Log it, classify, ask purpose, offer aggregates, route for written approval, explain it protects them"],
        ["Does DPDP apply to our analytics?", "Yes to digital personal data; basis for each purpose; new purpose needs a new basis; statistical exemption is narrow; key dates"],
        ["What makes consent valid?", "Free, specific, informed, unconditional, unambiguous, affirmative action, easy withdrawal, proof kept"],
        ["What would you check before onboarding a vendor?", "Data touched, contract terms, location, evidence of controls, sub-processors, breach notice, deletion"],
        ["You find customer data on a public link. What do you do?", "Contain, preserve, report at once, note the time, help scope with logs; the 72-hour clock"],
        ["How do you rank security findings?", "Severity, exposure and data sensitivity; owner and date; verify; accepted risk signed by the owner"],
        ["Show a result that looks causal but may not be.", "Self-selection, confounders; say 'associated with'; propose a before-and-after or an experiment"],
        ["A team says it is too busy to help. What do you do?", "Find the worry, shrink the first ask, offer to draft, ask with a reason and a date, escalate last"],
        ["What would you put in a monthly status note?", "Verdict, a few measures with trend, done, blockers, asks, next; honest status"],
      ],
    ),
    tip("Prepare two true stories: one in which you found and fixed a data problem, and one in which you explained a rule to someone who did not want to hear it. Tell each as situation, action, result and what you would change."),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Why keep one risk register for quality, privacy and security together?",
        options: [
          "To make the register longer",
          "A single scoring grid and one owner and date per risk let leaders see the whole picture and decide what to fix first",
          "The law requires it in that format",
          "Because they are the same thing",
        ],
        answer: 1,
        why: "The three kinds of risk arrive together. One register and one grid make them comparable.",
      },
      {
        q: "Is a Data Protection Impact Assessment legally required of every organisation under the Rules?",
        options: [
          "Yes, every year",
          "Rule 13 requires it annually of Significant Data Fiduciaries; for others it is good practice before new systems or sharing arrangements, unless another rule applies",
          "No, it is forbidden",
          "Only for analytics agencies",
        ],
        answer: 1,
        why: "Do not describe a PIA as a general legal duty for every organisation. Use it as good practice.",
      },
      {
        q: "A team does not reply to three requests for a dataset list. What is the best next step?",
        options: [
          "Complain to their director immediately",
          "Find the reason, make the ask smaller, offer help, then raise it through your manager if it is still stuck",
          "Stop asking",
          "Do the work in their name",
        ],
        answer: 1,
        why: "Remove the blocker yourself where you can. Escalate last, and never let the other person be surprised.",
      },
      {
        q: "Your manager asks you to show a red project as amber. What do you do?",
        options: [
          "Show amber to keep the peace",
          "Apply the agreed status rule, report the colour it gives and explain it calmly",
          "Leave the project out of the report",
          "Show green",
        ],
        answer: 1,
        why: "Credibility depends on applying the same rules to every team.",
      },
      {
        q: "Which is the best first SOP for the capstone's retailer?",
        options: [
          "A long policy on office furniture",
          "The data-request and sharing SOP, because requests are already arriving and the process repeats",
          "A dashboard colour guide",
          "A holiday rota",
        ],
        answer: 1,
        why: "Start with the repeated process that carries the most risk.",
      },
    ),

    takeaways(
      "Hold quality, privacy and security in one risk register, scored on one grid, each with an owner and a date.",
      "A gap assessment compares you with requirements, with status from evidence. A PIA looks ahead at one new plan, and is good practice rather than a general legal duty.",
      "A few short routines make the work repeatable: inventory, issues log, sharing register, basis register, rights register, access and findings tracker, breach register.",
      "Ask with a reason and a date, find the worry behind resistance and escalate last, through your manager.",
      "Report a handful of measures from all three areas with trend, blocker and ask. Never tidy a number.",
      "For interviews, explain each duty simply, say what you would do on Monday, and prepare two true stories.",
    ),

    h2("references", "References and further reading"),
    refs(S.dama, S.rules, S.nistCsf, S.actSchedule),
  ],
};
