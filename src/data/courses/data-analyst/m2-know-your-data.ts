import type { ClassifyVisual, CourseModule, FlowVisual } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const FOLLOW_THE_FORM: FlowVisual = {
  kind: "flow",
  stateTitle: "The inventory so far",
  steps: [
    { label: "Start from the process", detail: "Take one business process: the loyalty programme at Tara Retail (fictional). Ask what a customer fills in and what staff record.", state: { Datasets: "0", Systems: "0", "Hold personal data": "?" } },
    { label: "Follow the form", detail: "The sign-up form shows the fields collected: name, phone, email, date of birth, address. The shop also keeps a paper slip.", state: { Datasets: "1 (members)", Systems: "0", "Hold personal data": "Yes" }, tone: "primary" },
    { label: "Find where it goes", detail: "Ask who types it in, and where: the store till system, a head-office database, and a spreadsheet the marketing team keeps.", state: { Datasets: "1", Systems: "3", "Hold personal data": "Yes" }, tone: "primary" },
    { label: "Find what else it produces", detail: "Purchases linked to members, vouchers issued, complaints, an SMS list. Each is a dataset of its own.", state: { Datasets: "5", Systems: "3", "Hold personal data": "Yes (all five)" }, tone: "primary" },
    { label: "Find the copies and recipients", detail: "An SMS vendor holds the phone list. A partner gets a monthly voucher file. Analysts hold extracts.", state: { Datasets: "5", Systems: "5", "Hold personal data": "Yes" }, tone: "danger" },
    { label: "Confirm with the owner and date it", detail: "The owner checks the list, names and gaps. Record a version and date, and mark every unknown as an open question with a name.", state: { Datasets: "5", Systems: "5", "Hold personal data": "Yes, mapped" }, tone: "success" },
  ],
};

const IS_PERSONAL: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "yes", label: "Personal data" },
    { id: "no", label: "Not personal data" },
    { id: "depends", label: "Depends: check" },
  ],
  items: [
    { text: "A customer's name and mobile number", bucket: "yes", why: "Identifies an individual directly." },
    { text: "Total sales by region and month", bucket: "no", why: "An aggregate with no individual identified." },
    { text: "A member ID with no name, where another table links IDs to names", bucket: "yes", why: "The person can be identified by reference to other data the organisation holds, so it is still personal data." },
    { text: "Sales by postcode, where one postcode has a single member", bucket: "depends", why: "A tiny count can point to one person. Treat small cells with care." },
    { text: "CCTV footage of customers at the counter", bucket: "yes", why: "Faces and movements identify individuals." },
    { text: "The company's own office address and phone number", bucket: "no", why: "Information about the organisation, not about an individual." },
    { text: "An employee's work email address", bucket: "depends", why: "firstname.lastname@ identifies a person. Handle it as personal data in staff records." },
  ],
};

export const m2: CourseModule = {
  slug: "know-your-data",
  number: 2,
  title: "Know your data: inventories, dictionaries and mapping",
  summary: "How to find what data an organisation holds, describe it field by field, spot personal data and follow it from collection to deletion.",
  minutes: 28,
  blocks: [
    h2("why", "You cannot analyse, govern or protect what you have not found"),
    p("Ask a team how many datasets it has, and you will hear a small, confident number. Then follow one business process from the form to the report, and the count triples: a database, a spreadsheet on a desktop, an export in email, a copy at a vendor. None were on the list."),
    p("The first job is an **inventory**: a written, dated, owner-confirmed list of what exists. It makes your analysis findable and repeatable, it lets owners govern their data, and it is the starting point for privacy and security, since you cannot protect or justify data you cannot name."),

    h2("five", "Five documents, five questions"),
    table(
      ["Document", "Question it answers", "Example"],
      [
        ["Data asset inventory", "What datasets do we hold?", "Loyalty members; purchases; vouchers; complaints"],
        ["System inventory", "Which systems store or process them?", "Till system; CRM; marketing spreadsheet; SMS vendor"],
        ["Data dictionary", "What does each field mean?", "`dob`: customer's date of birth, DD-MM-YYYY, optional"],
        ["Business glossary", "What does a business term mean?", "\"Active member\": made a purchase in the last 12 months"],
        ["Register", "What has happened to the data over time, such as sharing, issues and requests?", "Sharing register; issues log"],
      ],
    ),
    p("Think of them as layers. The inventory lists the data. The system inventory says where it lives. The dictionary opens each dataset. The glossary fixes the meaning of business words. Registers record what happens next."),

    h2("find", "Finding the data: follow the form"),
    p("Do not start by asking IT for a list of databases. You will miss spreadsheets, paper records and vendor-held copies. Start from the **work**."),
    visual(
      "From a process to an inventory",
      "Press Start, or click a step. The panel shows how the inventory grows as you ask the next question.",
      FOLLOW_THE_FORM,
      "The count of datasets rose from one to five without opening a database. The process told you where to look.",
    ),
    h3("Questions that get good answers"),
    ol(
      "*Walk me through what happens, from the moment a customer signs up until she gets a voucher.*",
      "*Where do you type or write her details? Do you keep a copy?*",
      "*If I asked for last year's numbers, which file or screen would you open?*",
      "*Who else sends you data, and who do you send it to?*",
      "*Who can log in, including people outside the team?*",
    ),
    tip("Take a screenshot of the screen and a photo of the form. In minutes they show the fields, formats and gaps better than a long conversation."),

    h2("entry", "What an inventory entry holds"),
    table(
      ["Field", "Example"],
      [
        ["Name and description", "Loyalty members: one row per member, with contact details and sign-up channel"],
        ["Owner (a post)", "Head of Customer Marketing"],
        ["System and location", "CRM database; marketing spreadsheet; SMS vendor"],
        ["Format and size", "Database table, about 400,000 rows"],
        ["Update frequency", "Daily"],
        ["Contains personal data?", "Yes: name, phone, email, date of birth"],
        ["Shared with", "SMS vendor; delivery partner (vouchers)"],
        ["Retention", "Not documented: to confirm"],
        ["Status and date", "Draft, 12 Jan"],
      ],
    ),
    warn("A blank cell is honest. Write *to be confirmed by [name]* instead of a guess. A guess turns into a fact the first time someone relies on it.", "Do not guess"),

    h2("dictionary", "The data dictionary and the glossary"),
    p("A **data dictionary** describes a dataset field by field. It is what a new analyst reads before using the data."),
    table(
      ["Field", "Meaning", "Type", "Allowed values", "Required?"],
      [
        ["member_id", "Unique number for each member", "Text", "M-NNNNNN", "Yes"],
        ["dob", "Member's date of birth", "Date", "DD-MM-YYYY", "No"],
        ["status", "Membership status", "Code", "A active, L lapsed, C closed", "Yes"],
        ["channel", "Where the member signed up", "Code", "STORE, APP, WEB", "Yes"],
      ],
      "Made-up fields. Always say what a blank means: not asked, not given or not known.",
    ),
    p("A **business glossary** fixes the meaning of words. Marketing may say *active* means a purchase in 12 months, and Finance may say it means a payment in 3. A report that mixes them is wrong, and nobody knows why. Your job is to **surface the difference** and ask the owner to agree one definition, or to label the two clearly."),
    example("A dashboard shows 40,000 'active members' and a finance report shows 31,000. Neither is wrong. They use different definitions of active. A one-line glossary entry ends the argument, and next quarter no one repeats it.", "Why a glossary pays for itself"),

    h2("personal", "Spotting personal data"),
    p("India's DPDP Act defines **personal data** as any data about an individual who is identifiable by or in relation to that data. Two things surprise people:"),
    ul(
      "**Removing the name is not enough.** If the organisation can still identify the person from other data it holds, such as an ID and a lookup table, it is personal data.",
      "**The Act has no separate 'sensitive' class.** All personal data falls under the same duties, though some, such as health, financial, children's and government-ID data, carries more risk and deserves extra care.",
    ),
    visual(
      "Personal data, or not?",
      "Place each item. After each answer you see why.",
      IS_PERSONAL,
      "When in doubt, treat it as personal data and ask what makes it identifiable. It is easier to relax later than to explain a leak.",
    ),

    h2("map", "Mapping the flow"),
    p("A data map follows personal data through six stages. Ask about each for every dataset."),
    table(
      ["Stage", "Questions"],
      [
        ["Collect", "From whom, on which form or screen, with what notice?"],
        ["Store", "In which systems, files and papers? Who holds copies?"],
        ["Use", "For which purposes? Who inside sees it?"],
        ["Share", "With which teams, vendors or partners, and by what channel?"],
        ["Keep", "For how long, and where is the retention rule written?"],
        ["Dispose", "How is it deleted, and who checks?"],
      ],
    ),
    p("Write what you find in one **processing register**: purpose, data, people it is about, systems, recipients and processors, retention and owner. The Act does not demand that exact format, but the register is the most practical tool for the duties you will meet in Modules 9 to 11, and for finding data fast in an incident."),
    note("Where an organisation has no inventory, **start small**. Five well-described datasets that an owner has confirmed are worth more than fifty rough ones."),

    exercise({
      title: "Map a process",
      brief: "A team member tells you: \"For staff expense claims, employees fill a form in an app. Finance copies the amount and bank account into an Excel file on a shared drive, and emails it every month to the bank to pay. A vendor backs up the shared drive. I don't know how long we keep it.\"",
      tasks: [
        "Write the data flow in words: collect, store, use, share, keep, dispose.",
        "List the datasets and systems you can see, and what is missing.",
        "Name three risks and one question for each.",
      ],
      hints: [
        "Count the places the data sits. There are more than the speaker named.",
        "Bank details and names are personal data.",
      ],
      model: [
        "Collect: staff app form. Store: the app database; Excel on a shared drive; the vendor's backup of the drive. Use: pay claims. Share: monthly email of the Excel file to the bank. Keep: unknown. Dispose: unknown.",
        "Datasets: expense claims; the monthly payment file. Systems: the app; the shared drive; email; the backup. Missing: the owner, retention rule, who can open the shared drive, the vendor contract and any copies on laptops.",
        "Risks: (1) the Excel file with bank details is emailed: ask what controls apply and who else gets it; (2) a vendor holds a backup: ask for the contract and its security terms; (3) no retention rule, so data may never be deleted: ask which rule applies.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Why start an inventory from a process and its forms rather than a list of databases?",
        options: [
          "Databases are not important",
          "Forms and processes reveal spreadsheets, paper records and vendor copies that a list of databases will miss",
          "Forms are shorter",
          "Databases contain no personal data",
        ],
        answer: 1,
        why: "Real data lives in many places. Following the work finds them.",
      },
      {
        q: "Two reports show 40,000 and 31,000 'active members'. What is the most likely cause?",
        options: [
          "One report is broken",
          "The two teams define 'active' differently, so a glossary entry should fix one meaning or label both",
          "The database is corrupt",
          "Members are counted twice by law",
        ],
        answer: 1,
        why: "Different definitions of a business term are a common cause. The glossary is the fix.",
      },
      {
        q: "A table holds member IDs but no names. Another table links IDs to names. Is the first table personal data?",
        options: [
          "No, there are no names",
          "Yes, because the person can be identified by reference to other data the organisation holds",
          "Only if it is on paper",
          "Only if it has more than 1,000 rows",
        ],
        answer: 1,
        why: "Personal data is data about an identifiable individual. A linkable ID counts.",
      },
      {
        q: "A data owner cannot say how long a dataset is kept. What do you write in the retention field?",
        options: [
          "Indefinite",
          "Five years",
          "Not documented, to be confirmed by the owner",
          "Leave the dataset out of the inventory",
        ],
        answer: 2,
        why: "Record the gap honestly and chase it. A guess becomes a rule by accident.",
      },
      {
        q: "What does the DPDP Act say about 'sensitive' personal data?",
        options: [
          "It lists three sensitive classes with stricter rules",
          "It creates no separate sensitive class: all personal data falls under the same duties, though some deserves extra care in risk work",
          "Sensitive data is exempt",
          "Only health data counts",
        ],
        answer: 1,
        why: "The Act treats personal data under one set of duties. Risk still varies, and children's data has its own rules.",
      },
    ),

    takeaways(
      "You cannot analyse, govern or protect data you have not found. Start with an inventory.",
      "Five documents: assets, systems, dictionary, glossary and registers. Each answers one question.",
      "Find data by following the process and the form, then confirm with IT, vendors and the owner.",
      "A blank is honest. Write 'to be confirmed by [name]', never a guess.",
      "Personal data includes anything linkable to a person. The Act has no separate sensitive class, but risk varies.",
      "A processing register with purpose, data, people, systems, recipients, retention and owner supports privacy and incident response.",
    ),

    h2("references", "References and further reading"),
    refs(S.dama, S.rules, S.actSection8),
  ],
};
