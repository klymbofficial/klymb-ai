import type { ClassifyVisual, CourseModule, FlowVisual } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const SCHEME_TO_ENTRY: FlowVisual = {
  kind: "flow",
  stateTitle: "The inventory so far",
  steps: [
    { label: "Start from the scheme", detail: "Take one scheme or service, such as the (fictional) Rural Scholarship Scheme. Ask: what does a citizen have to fill in, and what does an officer have to record?", state: { Datasets: "0", Systems: "0", "Open questions": "0" } },
    { label: "Follow the form", detail: "The application form gives you the fields collected. The office register gives you what is kept on paper. Photograph or copy both.", state: { Datasets: "1 (applications)", Systems: "0", "Open questions": "2" }, tone: "primary" },
    { label: "Find where it goes", detail: "Ask: after the form is filled, where is it typed in? A web portal, an Excel file on a desktop, a vendor's system? Each is a system or a store.", state: { Datasets: "1", Systems: "2 (portal, Excel)", "Open questions": "3" }, tone: "primary" },
    { label: "Find the other datasets", detail: "Ask what else the scheme produces: sanctions, payments, rejections, grievances. Each is usually its own dataset.", state: { Datasets: "4", Systems: "2", "Open questions": "5" }, tone: "primary" },
    { label: "Confirm with the owner", detail: "Show the draft entries to the Data Owner. Fix names, owners and what you missed.", state: { Datasets: "4", Systems: "3 (bank file)", "Open questions": "2" }, tone: "success" },
    { label: "Record and date it", detail: "Enter everything in the inventory with a version and date. Mark gaps as open questions with a name against each.", state: { Datasets: "4", Systems: "3", "Open questions": "2 (named)" }, tone: "success" },
  ],
};

const WHICH_ONE: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "asset", label: "Data asset" },
    { id: "system", label: "Data system" },
    { id: "doc", label: "Dictionary / glossary" },
  ],
  items: [
    { text: "The list of approved scholarship applicants for 2025–26", bucket: "asset", why: "A collection of data about something, with an owner and a purpose: a data asset." },
    { text: "The web portal where officers enter scholarship applications", bucket: "system", why: "Software that stores and processes data. It may hold several data assets." },
    { text: "A table describing every field in the applicant list: name, type, allowed values", bucket: "doc", why: "That is a data dictionary: it describes fields, not records." },
    { text: "A shared Excel file kept by the section clerk with monthly payment figures", bucket: "asset", why: "An informal file, but it is still a data asset and often the most important one to find." },
    { text: "A one-page note that defines \"active beneficiary\" the same way for all schemes", bucket: "doc", why: "Shared meanings of terms are the business glossary." },
    { text: "The state treasury payment application the department uses to release funds", bucket: "system", why: "A system the department uses, even if another office runs it. Still listed in the system inventory." },
  ],
};

export const m2: CourseModule = {
  slug: "inventories",
  number: 2,
  title: "Data asset and system inventories",
  summary: "How to find out what data a department holds, and record it in registers, dictionaries and a glossary others can trust.",
  minutes: 30,
  blocks: [
    h2("why", "You cannot govern what you cannot list"),
    p("Ask a department head how many datasets the department holds and you will usually hear a small, confident number. Then you follow one scheme from the application form to the bank payment, and the count triples: a portal, an Excel file on a desktop, a payment file from the bank, a paper register at the block office. None of these were on the list."),
    p("This is why the first formal job of a steward is an **inventory**: a written, dated, owner-confirmed list of what exists. Every later activity depends on it. You cannot catalogue what you have not found, you cannot check the quality of a dataset nobody knows about, and you cannot classify or share data you cannot name."),
    note("Your ToR names five documents: **data asset inventories, data system inventories, data registers, data dictionaries and business glossaries**. They are different things. This module explains each one and how they fit together."),

    h2("terms", "Five documents, five questions"),
    p("Each document answers one question about the department's data."),
    table(
      ["Document", "Question it answers", "Example"],
      [
        ["Data asset inventory", "What datasets do we hold?", "Scholarship applications 2025–26; payment records; grievance log"],
        ["Data system inventory", "Which systems store or process them?", "Scholarship web portal; district Excel files; treasury application"],
        ["Data register", "A running record kept about data activity, such as sharing, issues or changes", "Register of data-sharing requests; register of data quality issues"],
        ["Data dictionary", "What does each field in a dataset mean?", "Field `dob`: date of birth of the applicant, format DD-MM-YYYY, mandatory"],
        ["Business glossary", "What does a term mean in the department's own words?", "\"Active beneficiary\": a person who has received a payment in the last 12 months"],
      ],
      "The same word, 'register', also means a paper register in an office. Say 'data register' when you mean the governance record.",
    ),
    p("Think of them as layers. The **inventory** lists the data. The **system inventory** says where it lives. The **dictionary** opens up each dataset and explains the fields. The **glossary** fixes the meaning of the business words that appear in them. **Registers** record what happens to the data over time."),

    h2("discover", "Finding the data: follow the form"),
    p("Do not begin by asking IT for a list of databases. You will miss the spreadsheets, the paper files and the vendor-held data, which are often where the real information is. Begin with the **work**."),
    visual(
      "From a scheme to an inventory entry",
      "Press Start or click each step. The panel shows how the inventory grows, and how the list of open questions changes as you confirm things.",
      SCHEME_TO_ENTRY,
      "Notice that the count of datasets rose from one to four without opening a database. The scheme's paperwork told you what to look for.",
    ),
    h3("Where data hides"),
    ul(
      "**Paper registers and forms** at block, circle and district offices.",
      "**Spreadsheets** on desktops, in email attachments and on shared drives.",
      "**Web portals and applications**, including ones run by another department or by a vendor.",
      "**Bank and treasury files** that carry payment details.",
      "**Reports and dashboards** that are themselves built from underlying data.",
      "**Messaging apps**, where officers sometimes receive and forward lists. Record these as a risk, not as a source.",
    ),
    h3("Questions that get good answers"),
    p("Officers are busy and may be wary of an audit. Ask about their work, not about their data. These questions tend to work:"),
    ol(
      "*Walk me through what happens from the moment a citizen applies until the money reaches them.*",
      "*Where do you write or type the details down?*",
      "*If I asked for last year's numbers, which file or screen would you open?*",
      "*Who else sends you information, and who do you send information to?*",
      "*What do you wish was easier to find?*",
    ),
    tip("Take the photograph of the register page and the screenshot of the portal screen. Within a few minutes, they show you the fields, the format and the gaps better than a long conversation."),

    h2("entry", "What goes in an inventory entry"),
    p("Keep the first version short enough that busy officers will confirm it. These fields are a good start. Your CDM lead may give you a template, in which case use that and treat this as a checklist."),
    table(
      ["Field", "What to record", "Example"],
      [
        ["ID", "A short unique code", "RS-DS-001"],
        ["Name", "A clear name a stranger would understand", "Rural Scholarship applications"],
        ["Description", "One or two sentences on what it holds and why", "Applications received from students for the rural scholarship, with documents attached"],
        ["Data Owner", "Named person and post", "Section Officer, Scholarships"],
        ["Steward", "You", "Your name"],
        ["System / location", "Where it lives", "Scholarship portal; also district Excel files"],
        ["Format", "Structured table, document, image, paper", "Database table plus scanned PDFs"],
        ["Contains personal data?", "Yes or No, and which kinds", "Yes: name, address, bank account, caste certificate"],
        ["Classification", "Set under the policy (see Module 5)", "To be assigned"],
        ["Update frequency", "How often it changes", "Daily during application window"],
        ["Approximate size", "Rows or files, roughly", "About 60,000 records a year"],
        ["Shared with", "Who receives it now", "Finance (monthly payment file)"],
        ["Retention", "How long it is kept, if known", "Not documented"],
        ["Status and date", "Draft, confirmed, and when", "Draft, 12 Jan"],
      ],
    ),
    warn("A blank cell is useful information. Never fill in a guess to make the table look complete. Write *Not documented* or *To be confirmed by [name]*, and chase it.", "Do not guess"),
    h3("The system inventory"),
    p("For each system, record its name, what it is used for, who runs it (the department, NIC, a vendor), who is the technical contact, the datasets it holds, where it is hosted if known, and whether it connects to any other system. One line per system is enough to begin."),

    h2("dictionary", "The data dictionary"),
    p("A data dictionary describes a dataset **field by field**. It is the document a new analyst, or another department, reads before using the data. Without it, the column `stat` in a spreadsheet is a guess."),
    table(
      ["Field", "Meaning", "Type", "Allowed values / format", "Required?"],
      [
        ["app_id", "Unique number given to each application", "Text", "RS-YYYY-NNNNNN", "Yes"],
        ["dob", "Applicant's date of birth", "Date", "DD-MM-YYYY", "Yes"],
        ["dist_code", "District of residence", "Code", "Official district code list", "Yes"],
        ["stat", "Status of the application", "Code", "A = approved, R = rejected, P = pending", "Yes"],
        ["mobile", "Applicant's mobile number", "Text", "10 digits", "No"],
      ],
      "Illustrative fields from a made-up scholarship dataset.",
    ),
    p("When a field is a person, a place or a date, the national standards (Module 4) often already say how it should be written. A good dictionary points to them instead of inventing a new rule."),
    h3("Writing a good description"),
    ul(
      "**Say what it is, not what it is called.** Not *Status*, but *Current stage of the application.*",
      "**Give an example.** Real-looking, made-up values help a reader more than a paragraph.",
      "**Say what blank means.** Is blank \"not applicable\", \"not collected\" or \"unknown\"? They are different.",
      "**Name the source.** Entered by an officer, taken from the application form or calculated?",
    ),

    h2("glossary", "The business glossary"),
    p("A glossary is for words, not fields. It matters because the same word means different things in different offices. Departments often discover this only when they try to combine their data and the numbers do not match."),
    table(
      ["Term", "Meaning in the Scholarships section", "Meaning in the Finance section"],
      [
        ["Beneficiary", "A student whose application was approved", "A person who has received a payment"],
        ["Active", "Application is within the current academic year", "Received a payment in the last 12 months"],
        ["District", "Where the student lives", "Where the payment was issued"],
      ],
      "A made-up example. Both sections use the same word and are both right, but a report that mixes them will be wrong.",
    ),
    p("Your job is not to decide which meaning is correct. It is to **surface the difference**, record each meaning, and ask the Data Owner or DDO to agree one definition for shared use, or to label the two clearly."),

    h2("kinds", "Sort it out"),
    visual(
      "Asset, system, or document?",
      "Place each item in the right column. After each answer you will see why.",
      WHICH_ONE,
      "The confusion between a dataset and the system that stores it is the most common mistake in a first inventory. Keep a column for each.",
    ),

    h2("keep", "Keeping it alive"),
    p("An inventory that is correct on the day it is written is wrong within months. Build the habit of keeping it current."),
    ul(
      "**Version and date every change.** A short change log at the bottom of the file is enough.",
      "**Ask the owner to confirm.** Once a quarter, send each Data Owner their entries and ask: *Is this still right?*",
      "**Put new data on the list when you hear of it.** A new scheme, a new portal or a new vendor should reach the inventory without waiting for the next review.",
      "**Keep one master copy.** If two stewards each hold a copy, you will have two inventories and no inventory.",
    ),
    example("In a review meeting, the DDO says the department has \"about five\" datasets. Your inventory lists fourteen, of which nine are confirmed by owners. You do not argue. You show the list and ask which of the nine unconfirmed ones the owner would like to review first.", "Using the inventory in a meeting"),

    exercise({
      title: "Draft an inventory entry from a conversation",
      brief: "A section clerk tells you: \"For the Pension Scheme, people fill a form at the block office. We note them in a paper register and also type name, age, bank account and the amount into an Excel file. At month end I send the Excel file to the Treasury by email. The Excel file is kept on my computer. Our DDO is Mr Bora, and the programme is run by the Assistant Director, Mrs Hazarika.\"",
      tasks: [
        "Write one inventory entry for the Excel file, using the fields in this module.",
        "List the data assets and systems you can already see, and which are missing.",
        "Name two risks you would raise with the DDO.",
      ],
      hints: [
        "Be careful to separate the dataset from the place it is stored.",
        "Fill in only what you were told. Mark the rest to be confirmed, with a name.",
      ],
      model: [
        "Entry: Name: Pension beneficiaries, monthly payment list. Description: monthly list of pensioners with bank details and amount to be paid. Owner: Assistant Director, Mrs Hazarika. System: Excel file on a section clerk's computer; sent monthly to the Treasury by email. Format: spreadsheet. Personal data: yes, name, age, bank account. Update frequency: monthly. Shared with: Treasury. Classification, retention and size: to be confirmed.",
        "Assets: paper register of applications at the block office; the Excel payment list; the form itself. Systems: Excel on a single computer; the email system. Missing: the Treasury's own system and what it keeps; any backup of the Excel file; district-level versions.",
        "Risks: bank account details held on one personal computer and sent by email; the paper register may be the only record of applications, with no copy; there may be no backup if the computer fails.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Why is it better to start an inventory from the schemes and forms than from a list of databases?",
        options: [
          "Databases are not important",
          "Forms and registers reveal spreadsheets, paper records and vendor systems that a list of databases will miss",
          "Forms are easier to read than databases",
          "Departments do not have databases",
        ],
        answer: 1,
        why: "Much departmental data lives outside formal databases. Following the work finds it.",
      },
      {
        q: "A column in a dataset is called `stat` and contains A, R and P. Which document explains it?",
        options: ["Data system inventory", "Business glossary", "Data dictionary", "Data register"],
        answer: 2,
        why: "A data dictionary describes the fields of a dataset: what each means, its type and its allowed values.",
      },
      {
        q: "A data owner cannot say how long a dataset is kept. What should you write in the retention field?",
        options: ["Indefinite", "Five years, the usual period", "Not documented, to be confirmed by the owner", "Leave the whole entry out until you know"],
        answer: 2,
        why: "Record the gap honestly and chase it. A guess becomes a fact the first time someone relies on it, and leaving the entry out hides the dataset.",
      },
      {
        q: "Scholarships and Finance both use the word 'beneficiary' with different meanings. What is your role?",
        options: [
          "Decide which meaning is right",
          "Use the Finance meaning because money is more precise",
          "Record both meanings and ask the owner or DDO to agree on one shared definition or clear labels",
          "Stop using the word",
        ],
        answer: 2,
        why: "A steward surfaces the difference and gets the owners to resolve it. You do not decide it yourself.",
      },
      {
        q: "Which is a data system rather than a data asset?",
        options: ["The list of approved applicants", "The payment file for March", "The web portal where applications are entered", "The glossary"],
        answer: 2,
        why: "A system is the software or platform that stores or processes data. The list and the file are datasets, and the glossary is a document.",
      },
    ),

    takeaways(
      "The inventory comes first: you cannot catalogue, check, classify or share data you have not found.",
      "Five documents, five questions: assets (what), systems (where), registers (what happened), dictionary (what each field means), glossary (what each term means).",
      "Find data by following the work: scheme, form, register, system, report.",
      "A blank cell is honest. Write *to be confirmed by [name]* and chase it, never a guess.",
      "Do not settle word-meaning arguments yourself. Surface the difference and let the owner decide.",
      "Version, date and re-confirm the inventory regularly, and keep a single master copy.",
    ),

    h2("references", "References and further reading"),
    refs(S.dama, S.mddsOverview, S.mddsDemographic),
  ],
};
