import type { ClassifyVisual, CourseModule, FlowVisual } from "../types";
import { h2, h3, p, ol, note, tip, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const LIFECYCLE: FlowVisual = {
  kind: "flow",
  stateTitle: "The three checks",
  steps: [
    { label: "Collect", detail: "A customer fills a loyalty form in a shop or on an app. Someone decided which fields to ask for, and why.", state: { "Can I trust it?": "Unknown", "May I use it?": "Notice must say why", "Is it safe?": "Form and app" }, tone: "neutral" },
    { label: "Store", detail: "The data lands in a database, and copies appear in spreadsheets, backups and a vendor's system.", state: { "Can I trust it?": "Check duplicates", "May I use it?": "Purpose recorded", "Is it safe?": "Access, encryption, backups" }, tone: "primary" },
    { label: "Prepare", detail: "You pull an extract, clean it and join it with sales data.", state: { "Can I trust it?": "Profile and fix", "May I use it?": "Only the fields needed", "Is it safe?": "Work on a controlled copy" }, tone: "primary" },
    { label: "Analyse", detail: "You find that loyalty members buy 18% more. You check it holds across stores, not just one.", state: { "Can I trust it?": "Is the result sound?", "May I use it?": "Same purpose as collected?", "Is it safe?": "No stray copies" }, tone: "primary" },
    { label: "Share", detail: "You send a dashboard to the marketing team, and a summary to a partner.", state: { "Can I trust it?": "Source and date stated", "May I use it?": "Approval for each recipient", "Is it safe?": "Aggregates, not named rows" }, tone: "primary" },
    { label: "Retain or delete", detail: "The campaign ends. Working copies must be deleted and the retention rule applied.", state: { "Can I trust it?": "Archive the method", "May I use it?": "Keep only as long as needed", "Is it safe?": "Delete copies, keep logs" }, tone: "success" },
  ],
};

const WHICH_DISCIPLINE: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "gov", label: "Governance" },
    { id: "priv", label: "Privacy and compliance" },
    { id: "sec", label: "Security" },
  ],
  items: [
    { text: "Writing down who owns the customer table and what each column means", bucket: "gov", why: "Ownership, definitions and documentation are the core of data governance." },
    { text: "Deciding that a phone number collected for delivery cannot be used for marketing without a basis", bucket: "priv", why: "Whether you may use data for a purpose is a privacy and legal question." },
    { text: "Requiring multi-factor sign-in and removing a leaver's access the same day", bucket: "sec", why: "Controlling who can reach the data is a security control." },
    { text: "Measuring that 7% of postcodes are blank and agreeing who fixes them", bucket: "gov", why: "Data quality measurement and ownership of fixes belong to governance." },
    { text: "Telling a customer, in her language, what is collected and how to complain", bucket: "priv", why: "Notices and rights are privacy duties." },
    { text: "Encrypting a laptop that holds an extract, and keeping logs of who opened the file", bucket: "sec", why: "Encryption and logging are security safeguards." },
    { text: "Sending a breach alert to the people whose data was exposed", bucket: "priv", why: "Informing affected people is a legal duty, even though the security team leads the technical response." },
  ],
};

export const m1: CourseModule = {
  slug: "the-analysts-job",
  number: 1,
  title: "The analyst's job: data you can trust, protect and share",
  summary: "Why every analysis rests on three questions, and where an analyst's work meets governance, privacy and security.",
  minutes: 28,
  blocks: [
    h2("why", "A chart is a claim"),
    p("When an analyst shows a chart, the audience hears three claims. **This number is right.** **We were allowed to use this data.** **Nothing got out that should not have.** Most of the time nobody checks. When something goes wrong, they check all three."),
    p("A dashboard built on a spreadsheet nobody owns reports the wrong month. A campaign list made from data collected for deliveries starts a complaint. A laptop with a customer extract is stolen from a car. In each case the analysis was fine. The handling was not."),
    p("This course teaches both halves of the job. The first half is the one you expect: finding data, checking it, querying it, cleaning it, analysing it, showing it. The second half is what makes the first half **safe to rely on**: knowing what data exists, who owns it, whether you may use it, and whether it is protected."),
    note("The material comes from three real job descriptions: a data steward, a DPDP compliance officer and a security and technical readiness officer, in a state data programme. Their work is turned here into what an analyst needs to know in any organisation. Examples are made up, and Indian law, the DPDP Act and Rules, is the legal setting."),

    h2("three", "Three questions before you touch any data"),
    p("Keep three questions in your head at every stage of the work."),
    table(
      ["Question", "It is about", "Where this course answers it"],
      [
        ["**Can I trust it?**", "Governance and quality: ownership, definitions, accuracy, documentation", "Modules 2 to 4, 6, 7"],
        ["**May I use it for this?**", "Privacy and compliance: purpose, consent, classification, the law", "Modules 9 to 11"],
        ["**Is it safe?**", "Security: access, logging, encryption, vendors, breach response", "Modules 12 to 15"],
      ],
    ),
    visual(
      "One dataset, from collection to deletion",
      "Press Start, or click a step. The panel shows what each question looks like at that stage.",
      LIFECYCLE,
      "The checks change at every stage, but the three questions stay the same. A habit of asking them is worth more than any one tool.",
    ),

    h2("disciplines", "Three disciplines, and how they differ"),
    p("People use the words governance, privacy and security loosely. They overlap, but each has its own owners and its own questions."),
    table(
      ["", "Data governance", "Privacy and compliance", "Security"],
      [
        ["Protects", "The value and meaning of data", "People's rights over their personal data", "Data and systems from unauthorised access, loss or change"],
        ["Asks", "Is it accurate, defined, owned and findable?", "Do we have a lawful basis? Did we tell people?", "Who can reach it? Can we detect misuse? Can we recover?"],
        ["Typical outputs", "Inventory, dictionary, catalogue, quality reports", "Notices, consent records, rights register, privacy assessments", "Access reviews, logs, vulnerability reports, incident plans"],
        ["Led by", "Data owners and stewards", "A privacy or compliance lead", "The security team or CISO"],
        ["The analyst's part", "Document, check, flag", "Use data only for permitted purposes; raise doubts", "Handle data safely; report incidents at once"],
      ],
    ),
    visual(
      "Which discipline is it?",
      "Place each activity where it belongs. After each answer you see why.",
      WHICH_DISCIPLINE,
      "Many tasks touch two disciplines. The last item shows it: a breach is a security event and a privacy duty at the same time.",
    ),

    h2("people", "Who is who around you"),
    table(
      ["Role", "What they do", "What you ask them"],
      [
        ["Data owner", "Answers for a dataset: why it exists, who may use it, how long it is kept", "May I use this for my purpose? Who approves sharing?"],
        ["Data steward", "Coordinates documentation, quality and sharing records for the owner", "What does this field mean? Who knows the history?"],
        ["Data engineer or IT", "Runs the systems and pipelines, extracts and fixes data", "Where does it live? Can you extract it? How is it backed up?"],
        ["Privacy or compliance lead", "Advises on lawful basis, notices, rights and assessments", "Is this use covered? What must we tell people?"],
        ["Security team or CISO", "Sets and checks safeguards, leads incident response", "Is this tool approved? How should I store this extract?"],
        ["You, the analyst", "Query, prepare, analyse and explain data", "All of the above, early"],
      ],
      "Small organisations combine several of these in one person. The questions still need answers.",
    ),
    h3("The line you do not cross"),
    p("The analyst **prepares, checks, documents, explains and flags.** The owner **decides** who may use data and for what. IT **changes** live systems. You do not release data on your own authority, and you do not edit live records. If you find an error, log it and tell the owner."),
    example("A sales head asks you for 'the customer list with phone numbers, for a campaign dashboard'. A dashboard needs counts by region, not phone numbers. You reply: *I can build it from counts by region today. If you need the named list, please send me the owner's approval and the purpose, and I will use a controlled copy.* You have not refused. You have offered the safer route.", "A sentence worth practising"),

    h2("five", "Five questions for every new dataset"),
    ol(
      "**Where did it come from?** The system, the form, the vendor, the date.",
      "**Who owns it?** A named post, not 'the team'.",
      "**What is in it?** Fields, meanings and, above all, whether it holds personal data.",
      "**May I use it for this purpose?** The purpose it was collected for, and the owner's approval for yours.",
      "**Where will my copy live and who will see my output?** A controlled place, and the audience you intend.",
    ),
    tip("Write the five answers in the first lines of your notebook or query file. Six months later, you, and any reviewer, will thank you."),

    h2("law", "The legal setting in one paragraph"),
    p("India's **Digital Personal Data Protection (DPDP) Act, 2023** governs digital personal data, and the **DPDP Rules, 2025** were published on 13 November 2025. The Rules' main duties on organisations come into force about eighteen months later, around mid-May 2027. Any organisation that decides why and how personal data is processed, a company or a government department, is a **Data Fiduciary**. Analysts handle personal data every day, so they are part of how that duty is met. Modules 9 to 11 and 15 cover what it means in practice."),
    warn("This is training, not legal advice. Check the current text of the Act and Rules, and ask your organisation's legal or privacy lead before applying a point of law.", "A note on sources"),

    h2("map", "How the course is organised"),
    table(
      ["Part", "Modules", "You will be able to"],
      [
        ["Know and trust your data", "2 to 4", "Inventory it, describe it in a catalogue and measure its quality"],
        ["Analyse", "5 to 8", "Query it, prepare it, analyse it soundly and tell the story"],
        ["Share and permit", "9 to 11", "Classify it, share it properly and respect the law and people's rights"],
        ["Protect and respond", "12 to 15", "Handle data securely, check systems and vendors, and respond to an incident"],
        ["Put it together", "16", "Govern, assess risk, report and prepare for the job"],
      ],
    ),

    exercise({
      title: "Apply the five questions",
      brief: "A product manager at a (fictional) retail company, Tara Retail, sends you a message: \"Can you send me last year's loyalty customers, with names, phones and purchases, so I can build a dashboard and share it with our delivery partner?\"",
      tasks: [
        "Answer the five questions as far as you can, and list what you do not yet know.",
        "Name two ways this request could go wrong across the three questions.",
        "Write the reply you would send.",
      ],
      hints: [
        "A dashboard and a partner file are different purposes and different audiences.",
        "Ask what the delivery partner actually needs.",
      ],
      model: [
        "Where: the loyalty database, last year. Owner: unknown, so ask. What: names, phones, purchases, so personal data. Purpose: a dashboard, plus sharing with a partner, which is a new use needing approval. Where my copy lives and who sees it: not yet decided. Unknown: owner, the basis for sharing, whether the partner has a contract.",
        "Trust: purchases may include returns and duplicates, so totals could mislead. Permission: the loyalty notice may not cover sharing with a partner. Safety: names and phones in a spreadsheet sent by email or chat would be hard to control.",
        "*Thanks. I can build the dashboard from purchases by region, month and product, without names or phones, and share that safely. For the delivery partner, could you tell me what they need, and who approves sharing customer data with them? If it is only delivery addresses for current orders, there may be a simpler route. I will start on the dashboard now.*",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Which three questions should an analyst keep in mind about any dataset?",
        options: [
          "How big is it, how fast is it and how old is it?",
          "Can I trust it, may I use it for this purpose, and is it safe?",
          "Who made it, who paid for it and who will read it?",
          "Is it in SQL, in Excel or in the cloud?",
        ],
        answer: 1,
        why: "Trust (governance and quality), permission (privacy and the law) and safety (security) cover most of what goes wrong.",
      },
      {
        q: "A manager asks you to email a customer list with phone numbers to a partner. What is the best first move?",
        options: [
          "Send it quickly, since the manager asked",
          "Ask what the partner needs and who approves sharing, and offer a safer route such as aggregates",
          "Refuse and say nothing more",
          "Send it with the phone numbers hidden by changing the font colour",
        ],
        answer: 1,
        why: "The analyst flags and offers an alternative. Sharing needs an owner's approval and a purpose.",
      },
      {
        q: "You find a wrong value in a live production table. What should you do?",
        options: [
          "Correct it yourself, since you found it",
          "Log it with evidence and tell the data owner, so the fix is approved and made by the people with access",
          "Ignore it",
          "Delete the row",
        ],
        answer: 1,
        why: "Analysts report errors. Changes to live systems need the owner's approval and the right access.",
      },
      {
        q: "A laptop with a customer extract is stolen. Which discipline leads the technical response, and which has duties to affected people?",
        options: [
          "Governance leads technical response; security informs people",
          "Security leads the technical response; privacy and compliance carry the duty to inform affected people",
          "Neither is involved",
          "Only the analyst is involved",
        ],
        answer: 1,
        why: "The security team contains and investigates. The law places the duty to inform people on the organisation, usually coordinated by privacy or compliance.",
      },
      {
        q: "Why write the five answers at the top of your working file?",
        options: [
          "It makes the file longer",
          "A reviewer, or you in six months, can see where the data came from, who owns it, what it holds and why you used it",
          "The law requires it in that exact form",
          "To avoid using SQL",
        ],
        answer: 1,
        why: "Notes about source, owner, contents, purpose and storage make an analysis checkable and repeatable.",
      },
    ),

    takeaways(
      "Every chart carries three claims: the number is right, we were allowed to use the data, and it stayed safe.",
      "Ask three questions at every stage: can I trust it, may I use it for this, is it safe?",
      "Governance, privacy and security are different disciplines with different owners. The analyst documents, checks, flags and handles data carefully.",
      "Analysts prepare and explain. Owners decide who may use data. IT changes live systems. Never release or edit on your own authority.",
      "Ask five questions of every new dataset: source, owner, contents, purpose and where your copy lives.",
      "The DPDP Act and Rules apply to any organisation handling personal data; the main duties begin around mid-May 2027.",
    ),

    h2("references", "References and further reading"),
    refs(S.dama, S.rules, S.rulesSummary),
  ],
};
