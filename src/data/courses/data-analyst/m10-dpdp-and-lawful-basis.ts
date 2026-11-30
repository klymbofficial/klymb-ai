import type { ClassifyVisual, CourseModule, DecisionVisual, FlowVisual } from "../types";
import { h2, h3, p, ul, note, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const TIMELINE: FlowVisual = {
  kind: "flow",
  stateTitle: "What applies from this date",
  steps: [
    { label: "13 Nov 2025: Rules published", detail: "The DPDP Rules, 2025 were published in the Gazette (G.S.R. 846(E)). Rules 1, 2 and 17 to 21, covering the short title, definitions and the Data Protection Board, came into force at once.", state: { "In force": "Board and definitions", "Not yet": "Duties of organisations" }, tone: "primary" },
    { label: "About 13 Nov 2026: consent managers", detail: "Rule 4, on registering Consent Managers, comes into force one year after publication.", state: { "In force": "Board, definitions, Rule 4", "Not yet": "Duties of organisations" }, tone: "primary" },
    { label: "About 13 May 2027: the main duties", detail: "Rules 3 and 5 to 16, and 22 and 23, come into force eighteen months after publication: notices, State processing standards, security safeguards, breach intimation, retention, children's data and rights. Some summaries give 14 May, so confirm in the Gazette.", state: { "In force": "Everything", "Not yet": "Nothing" }, tone: "danger" },
    { label: "Your job now", detail: "The months in between are for building the registers, notices, procedures and drills these rules assume already exist.", state: { "In force": "Everything", "Not yet": "Nothing" }, tone: "success" },
  ],
};

const WHICH_BASIS: DecisionVisual = {
  kind: "decision",
  start: "purpose",
  nodes: {
    purpose: {
      question: "Is the use for something the organisation needs to do under a law, a court order, an emergency, or employment?",
      options: [
        { label: "Yes", next: "listed" },
        { label: "No", next: "voluntary" },
      ],
    },
    listed: {
      outcome: "A section 7 legitimate use may fit",
      text: "Section 7 lists nine closed situations: voluntary provision, State benefits, State functions, legal duty to disclose, court orders, medical emergency, epidemic, disaster, and employment. Name the exact one, and the law or event, and record it. Use only what that basis needs.",
      tone: "primary",
    },
    voluntary: {
      question: "Did the person give the data voluntarily for this stated purpose, and not say she objects?",
      options: [
        { label: "Yes", next: "a" },
        { label: "No, or the purpose is different", next: "consent" },
      ],
    },
    a: {
      outcome: "Section 7(a): voluntary provision",
      text: "Use the data only for the purpose it was given for, such as a phone number on a complaint form to call back about that complaint. Any other use needs a new basis.",
      tone: "success",
    },
    consent: {
      outcome: "Consent (section 6)",
      text: "Free, specific, informed, unconditional and unambiguous, by a clear affirmative action, limited to the data needed, with an easy way to withdraw. Keep proof of the notice and the consent.",
      tone: "primary",
    },
  },
};

const BASIS_FOR: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "consent", label: "Consent" },
    { id: "use", label: "Legitimate use" },
    { id: "none", label: "Neither works" },
  ],
  items: [
    { text: "Using staff bank details to pay salaries", bucket: "use", why: "Employment: section 7(i)." },
    { text: "Emailing a promotional newsletter to customers who ticked a box to receive it", bucket: "consent", why: "A choice for a separate purpose: consent under section 6." },
    { text: "Calling a customer back on the number she left on a complaint form, about that complaint", bucket: "use", why: "Voluntary provision for a stated purpose: section 7(a)." },
    { text: "Selling the loyalty member list to an advertiser", bucket: "none", why: "A different purpose from collection, with no listed use. Consent bundled with joining the programme would not be free." },
    { text: "Releasing data to a court because of an order", bucket: "use", why: "Complying with a judgment, decree or order: section 7(e)." },
    { text: "Training a model to target individual customers with offers, using purchase histories collected for billing", bucket: "none", why: "A new purpose with no basis recorded. Check the notice, and get consent or another valid basis before using the data." },
  ],
};

export const m10: CourseModule = {
  slug: "dpdp-and-lawful-basis",
  number: 10,
  title: "The DPDP Act and the lawful basis for using data",
  summary: "What India's DPDP Act and Rules require of any organisation, which dates matter, and how to settle and record the lawful basis for each use of personal data.",
  minutes: 30,
  blocks: [
    h2("why", "Why analysts need to know the law"),
    p("Analytics runs on personal data: customers, patients, citizens, staff. India's **Digital Personal Data Protection (DPDP) Act, 2023**, and the **DPDP Rules, 2025** that explain how to apply it, set the rules for that data. An analyst who does not know them can create a legal problem with one innocent query."),
    p("The Act applies to digital personal data processed in India, and also to some processing outside India connected with offering goods or services to people in India. It covers companies, charities and government departments alike. The organisation that decides why and how data is processed is the **Data Fiduciary**. You are not the fiduciary, but you are the person who processes the data every day."),
    warn("This is training, not legal advice. The statutory points here were read from the Gazette text of the Rules and the verbatim text of the Act. Dates, notifications and exemptions change. Check the current text and ask your privacy or legal lead before advising on a point of law.", "A note on sources"),

    h2("dates", "The dates that matter"),
    visual(
      "From publication to full force",
      "Press Start, or click a step. The panel shows what applies at each stage.",
      TIMELINE,
      "Most duties apply from about mid-May 2027. Organisations that begin mapping, noticing and training only then will be late.",
    ),

    h2("terms", "The words the law uses"),
    table(
      ["Term", "Meaning, in short", "Example"],
      [
        ["Personal data", "Any data about an individual who is identifiable by or in relation to it", "Name, phone, order history linked to an ID"],
        ["Processing", "Any operation on it: collecting, storing, using, sharing, erasing", "Running a query; building a dashboard"],
        ["Data Principal", "The person the data is about. For a child, this includes the parent or lawful guardian", "A customer, a patient"],
        ["Data Fiduciary", "Whoever decides why and how the data is processed", "The retailer, the hospital, the department"],
        ["Data Processor", "Whoever processes it on behalf of a fiduciary", "A cloud host, an SMS vendor, an analytics agency"],
        ["Personal data breach", "Unauthorised processing, or accidental disclosure, loss or alteration that compromises confidentiality, integrity or availability", "A customer file emailed to the wrong person"],
      ],
    ),
    p("If you work for an **analytics agency or other vendor**, you are likely a Data Processor. The client stays responsible to the people, but the Act expects a contract and security safeguards from you, and the Rules expect the fiduciary to hold you to them."),

    h2("map", "What the law asks of a Data Fiduciary"),
    table(
      ["Duty", "In plain words", "Where in this course"],
      [
        ["Lawful basis (sections 6 and 7)", "Consent, or one of the listed legitimate uses", "This module"],
        ["Notice (section 5, Rule 3)", "Tell people what is collected and why, in plain language, in English or an Eighth Schedule language", "11"],
        ["Purpose and accuracy (section 8)", "Use data for the stated purpose; keep it accurate when it drives decisions", "4, 10"],
        ["Security safeguards (section 8(5), Rule 6)", "Encryption, access control, logs, backups, vendor terms", "12 to 14"],
        ["Breach intimation (section 8(6), Rule 7)", "Tell the Board and affected people; a detailed report to the Board within 72 hours", "15"],
        ["Rights of Data Principals (sections 11 to 14)", "Access, correction and erasure, grievance, nomination", "11"],
        ["Children's data (section 9, Rules 10 to 12)", "Verifiable consent of a parent or guardian, subject to exemptions; no harm to a child's well-being", "11"],
        ["Contact point (section 8(9), Rule 9)", "Publish who can answer questions", "11"],
      ],
    ),
    h3("What is at stake"),
    table(
      ["Failure", "Maximum penalty (Schedule)"],
      [
        ["Failing to take reasonable security safeguards (section 8(5))", "Up to ₹250 crore"],
        ["Failing to notify the Board or affected people of a breach (section 8(6))", "Up to ₹200 crore"],
        ["Breaching the duties on children's data (section 9)", "Up to ₹200 crore"],
        ["Other breaches of the Act or Rules", "Up to ₹50 crore"],
      ],
      "These are ceilings the Data Protection Board may impose, not fixed amounts. The Schedule also lists lower penalties for other items.",
    ),

    h2("basis", "The lawful basis: consent or a legitimate use"),
    p("Every use of personal data needs a basis. The Act offers two routes: the person's **consent**, or one of a **closed list of legitimate uses** in section 7. If the use is not on the list and there is no valid consent, it does not happen."),
    h3("Consent (section 6)"),
    ul(
      "**Free, specific, informed, unconditional and unambiguous**, by a clear affirmative action such as a tick or a click. Not silence, and not a pre-ticked box.",
      "**Limited to the personal data necessary** for the stated purpose.",
      "**In clear, plain language**, with the option of English or any Eighth Schedule language, and a contact for questions.",
      "**Withdrawable as easily as it was given.** After withdrawal, processing must stop within a reasonable time, and processors must stop too, unless a law allows or requires otherwise.",
      "**Provable.** The organisation must be able to show that a notice was given and consent obtained.",
    ),
    h3("Legitimate uses (section 7)"),
    table(
      ["Use", "In plain words", "Example"],
      [
        ["(a) Voluntary provision", "The person gave data for a stated purpose and has not objected to that use", "A phone number on a complaint form, used to call back about that complaint"],
        ["(b) State benefits and services", "The State gives a subsidy, benefit, service, certificate, licence or permit, as the Act and Rules allow", "Pension, scholarship, ration card"],
        ["(c) State functions under law", "A function of the State under a law, or in the interest of sovereignty or security", "A statutory survey"],
        ["(d) Legal duty to disclose", "A person is required by law to give information to the State", "Tax or registration returns"],
        ["(e) Court orders", "Complying with an Indian court order and some foreign judgments", "Producing records under a decree"],
        ["(f) Medical emergency", "A threat to life or immediate health", "Sharing a patient's details with a hospital"],
        ["(g) Epidemic or public-health threat", "Treatment or measures during an epidemic", "Contact tracing during an outbreak"],
        ["(h) Disaster or breakdown of public order", "Safety or assistance during a disaster", "Flood alerts and relief lists"],
        ["(i) Employment", "Processing for employment, or to protect the employer from loss or liability", "Payroll and service records"],
      ],
      "Read from the verbatim text of section 7. Check the current text before relying on a limb.",
    ),
    note("For a **company**, the uses most often relevant are voluntary provision (a), legal duties and court orders (d) and (e), and employment (i). Marketing, personalisation and profiling usually need **consent**. For a **government department** giving benefits, section 7(b) is the usual basis, with standards in Rule 5 and the Second Schedule; it depends on earlier consent or a register the Central Government has notified, so check which limb applies before relying on it."),
    visual(
      "Which basis fits?",
      "Answer each question to see which basis applies.",
      WHICH_BASIS,
      "The path ends with a basis you can write in a register. If you cannot name one, the use should wait.",
    ),
    visual(
      "Name the basis",
      "Place each activity under the basis that fits. After each answer you see why.",
      BASIS_FOR,
      "The last two items show the common trap: data collected for one purpose is not free to use for another.",
    ),

    h2("purpose", "Purpose and necessity"),
    ul(
      "**One purpose, one sentence.** *To process orders and deliver them.* If you cannot write it in a line, it is too vague.",
      "**Only the fields the purpose needs.** If a report does not depend on date of birth, leave it out.",
      "**A new purpose needs a new basis.** Using billing data to profile individual customers is a different purpose from billing.",
    ),
    example("A team wants to use delivery addresses to send offers. The purpose of collection was delivery. An offer is a different purpose. It may be possible with consent, but it does not follow from the delivery basis. The analyst asks the privacy lead before building the list.", "A new use is a new question"),

    h2("stats", "What about 'just statistics'?"),
    p("The Act and Rules contain a narrow exemption for **research, archiving or statistical purposes**: it applies only where the data is **not used to take any decision specific to a Data Principal**, and the processing follows the standards in the Second Schedule. In plain terms: producing aggregate trends can fit; building a list of named customers to target does not. Do not assume your analysis qualifies. Ask."),

    h2("register", "The basis register"),
    table(
      ["Dataset and purpose", "Data used", "Basis", "Evidence", "Reviewed"],
      [
        ["Loyalty members: run the programme and send vouchers", "Name, phone, purchases", "Consent (s.6)", "Sign-up form v3 with tick box; log of each opt-in", "15 Jan"],
        ["Orders: process and deliver", "Name, address, items", "To confirm: 7(a), voluntary provision for delivery, or consent at checkout", "Checkout notice v2", "15 Jan"],
        ["Staff payroll", "Name, bank, service record", "7(i)", "Employment terms", "15 Jan"],
        ["Aggregate sales trends", "Counts by region and month, no individuals", "Not personal data once aggregated", "Aggregation rule documented", "15 Jan"],
      ],
      "A made-up register. 'To confirm' is an honest entry and an action.",
    ),
    p("Your privacy lead owns the register. Your part is to **read it before you use data, tell them when a new use appears, and use the data only for the recorded purpose.**"),

    exercise({
      title: "Name the basis for five analytics requests",
      brief: "Tara Retail (fictional) gives you these requests. For each, name the likely basis, one risk and one action.",
      tasks: [
        "A monthly dashboard of sales by city, built from orders, with no customer details.",
        "A list of loyalty members for a festival SMS campaign, who joined through a form that mentions only 'vouchers and updates'.",
        "A churn model that predicts which named customers will leave, built from billing data.",
        "Sharing delivery addresses of current orders with the courier company.",
        "A study of staff attendance patterns, naming individuals, for a performance review.",
      ],
      hints: [
        "Ask what the person was told when the data was collected.",
        "Remember that models used to target individuals are not 'just statistics'.",
      ],
      model: [
        "1. Aggregate, not personal data once no individual is identifiable. Risk: tiny cells. Action: suppress small counts and document the rule.",
        "2. Consent, if the form clearly said updates and promotions by SMS, with a tick and easy opt-out. Risk: the notice may not mention festival campaigns or SMS. Action: check the notice and consent record; if unclear, get fresh consent.",
        "3. Billing data was collected for billing. A churn model that targets individuals is a new purpose. Risk: no basis, and the statistical exemption does not cover decisions about individuals. Action: ask the privacy lead; likely needs consent or a documented basis, and a short privacy assessment.",
        "4. Likely 7(a), voluntary provision for delivery, or consent at checkout, with the courier as a processor. Risk: the courier uses addresses for its own marketing. Action: contract terms on use, security and deletion; share only current-order data.",
        "5. Employment: 7(i), if for employment purposes. Risk: monitoring that is excessive or not told to staff. Action: confirm the policy, limit the data and tell staff.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "A retailer used delivery addresses to send promotional SMS. What is the main problem?",
        options: [
          "None, because the data was already held",
          "Delivery was the collection purpose; promotions are a new purpose that needs its own basis, such as consent",
          "SMS is not allowed by law",
          "Addresses are not personal data",
        ],
        answer: 1,
        why: "A new purpose needs a new basis. The delivery basis does not stretch to marketing.",
      },
      {
        q: "Which statement about consent is correct?",
        options: [
          "Silence counts if the notice was posted",
          "It must be free, specific, informed, unconditional and unambiguous, with a clear affirmative action, easy withdrawal and proof kept",
          "It can never be withdrawn",
          "It is always required, even for legal duties",
        ],
        answer: 1,
        why: "Section 6 sets this standard. Section 7 lists situations where consent is not needed.",
      },
      {
        q: "When do most of the Rules' duties on organisations come into force?",
        options: [
          "Immediately, on 13 November 2025",
          "About eighteen months after publication, around mid-May 2027, with the Board and definitions in force earlier",
          "They never do",
          "In 2030",
        ],
        answer: 1,
        why: "Rules 3 and 5 to 16 come into force eighteen months after publication. Use the time to prepare.",
      },
      {
        q: "You work for an agency that builds dashboards for a client using the client's customer data. What are you likely to be under the Act?",
        options: [
          "A Data Principal",
          "A Data Processor, acting for the client, which remains the Data Fiduciary",
          "The Data Protection Board",
          "Exempt from everything",
        ],
        answer: 1,
        why: "A processor processes on behalf of a fiduciary. The fiduciary stays responsible, but the contract and security expectations apply to you.",
      },
      {
        q: "Can an analyst assume that 'statistical analysis' is exempt from the Act?",
        options: [
          "Yes, always",
          "No: the exemption is narrow, applies only if no decision specific to a person is taken and the Second Schedule standards are met, so ask the privacy lead",
          "Yes, for any model",
          "Only for children's data",
        ],
        answer: 1,
        why: "Targeting named individuals is a decision about them. The exemption is narrow and conditional.",
      },
    ),

    takeaways(
      "The DPDP Act and Rules apply to any organisation that decides why and how personal data is processed. Most duties begin about mid-May 2027.",
      "Every use of personal data needs a basis: consent, or one of the nine legitimate uses in section 7.",
      "Consent must be free, specific, informed, unconditional and unambiguous, easy to withdraw, and provable.",
      "A new purpose needs a new basis. Targeting individuals is not 'just statistics'.",
      "Read the basis register before using data, tell the privacy lead about new uses, and use data only for its recorded purpose.",
      "Security and breach failures carry the largest penalty ceilings. Modules 12 to 15 cover them.",
    ),

    h2("references", "References and further reading"),
    refs(S.rules, S.actSection7, S.actSection8, S.actSection17, S.actSchedule, S.rulesSummary),
  ],
};
