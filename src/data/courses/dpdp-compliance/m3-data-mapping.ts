import type { ArchitectureVisual, ClassifyVisual, CourseModule } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const SCHOLARSHIP_FLOW: ArchitectureVisual = {
  kind: "architecture",
  width: 760,
  height: 380,
  nodes: [
    { id: "student", label: "Student / parent", sub: "Data Principal", x: 10, y: 20, w: 170, h: 52, tone: "neutral", detail: "Fills the application form on paper at the block office or online. Gives name, address, marks, bank account, caste certificate." },
    { id: "block", label: "Block office", sub: "paper forms, scans", x: 10, y: 160, w: 170, h: 52, tone: "muted", detail: "Collects paper forms, scans them and keys the details into the portal. A paper copy stays in a file." },
    { id: "portal", label: "Scholarship portal", sub: "department system", x: 280, y: 90, w: 190, h: 56, tone: "primary", detail: "The main record. Holds applications, approvals and payment status." },
    { id: "vendor", label: "Portal vendor", sub: "Data Processor", x: 280, y: 250, w: 190, h: 52, tone: "muted", detail: "Hosts and maintains the portal under a contract. Has administrator access." },
    { id: "excel", label: "District Excel files", sub: "local copies", x: 560, y: 20, w: 190, h: 52, tone: "danger", detail: "Copies exported by district staff for follow-up. Held on desktops and shared by email: a common source of leaks." },
    { id: "bank", label: "Bank / treasury", sub: "payment", x: 560, y: 160, w: 190, h: 52, tone: "neutral", detail: "Receives the payment file with names, accounts and amounts. Acts on the department's instructions." },
    { id: "plan", label: "Planning Department", sub: "recipient", x: 560, y: 290, w: 190, h: 52, tone: "neutral", detail: "Receives district-wise scholarship counts. Check whether the data is aggregated and whether any small counts could identify a person." },
  ],
  edges: [
    { from: "student", to: "block", label: "form" },
    { from: "block", to: "portal", label: "keyed in" },
    { from: "portal", to: "vendor", label: "hosted by" },
    { from: "portal", to: "excel", label: "exports", dashed: true },
    { from: "portal", to: "bank", label: "payment file" },
    { from: "portal", to: "plan", label: "reports" },
  ],
  scenarios: [
    {
      name: "Follow one student's data",
      steps: [
        { nodes: ["student", "block"], edges: [["student", "block"]], text: "The student hands over a form with her name, address, marks, bank account and caste certificate." },
        { nodes: ["block", "portal"], edges: [["block", "portal"]], text: "A clerk keys the details into the portal. The paper form is kept in a cabinet: another copy, another place to protect." },
        { nodes: ["portal", "vendor"], edges: [["portal", "vendor"]], text: "The portal is hosted by a vendor with administrator access. This is a Data Processor, and the contract must cover security." },
        { nodes: ["portal", "excel"], edges: [["portal", "excel"]], text: "District staff export the list into Excel for follow-up. These copies are outside the portal's controls.", tone: "danger" },
        { nodes: ["portal", "bank"], edges: [["portal", "bank"]], text: "The payment file goes to the bank with names, accounts and amounts." },
        { nodes: ["portal", "plan"], edges: [["portal", "plan"]], text: "District-wise counts go to Planning. Check that no cell is small enough to identify a person.", tone: "success" },
      ],
    },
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
    { text: "A beneficiary's name and bank account number", bucket: "yes", why: "Identifies an individual directly." },
    { text: "The total number of scholarships sanctioned in each district", bucket: "no", why: "An aggregate with no individual identified, as long as the counts are not tiny." },
    { text: "A beneficiary ID with no name, where the department holds the table that links IDs to names", bucket: "yes", why: "The person can be identified by reference to other data the department holds, so it is still personal data." },
    { text: "A table of disability pensions by village, where one village shows a count of 1", bucket: "depends", why: "The aggregate may point to one person in a small village. Treat small counts with care." },
    { text: "CCTV footage of citizens at the department's counter", bucket: "yes", why: "Faces and movements identify individuals. Footage held digitally is personal data." },
    { text: "The department's own office address and phone number", bucket: "no", why: "Information about the office, not about an individual." },
    { text: "An officer's official email address", bucket: "depends", why: "An address like firstname.lastname@ identifies a person. It is data about an individual as well as about the office. Handle it as personal data in staff records." },
  ],
};

export const m3: CourseModule = {
  slug: "data-mapping",
  number: 3,
  title: "Data discovery, mapping and the processing register",
  summary: "How to find the personal data a department holds, follow it from collection to disposal, and record it in a register that supports notices, rights and breach response.",
  minutes: 30,
  blocks: [
    h2("why", "You cannot protect what you have not found"),
    p("Ask a department what personal data it holds and the first answer is usually the portal. The honest answer includes paper forms in cabinets, scans on desktops, Excel exports in email, copies with the vendor and files on a clerk's phone. A leak almost always comes from one of the places nobody listed."),
    p("**Data discovery** finds the personal data. **Data mapping** follows it through its life: where it comes from, where it sits, who touches it, where it goes and when it ends. The ToR asks you to *conduct data discovery and data mapping exercises and maintain a repository of personal data assets and processing activities.* This module shows how."),
    note("If the department already has a data inventory from the Data Steward work, **start there**. A steward's inventory lists datasets and systems. You add the privacy view: which of them hold personal data, why, and where it flows."),

    h2("what", "What counts as personal data"),
    p("The Act defines **personal data** as any data about an individual who is identifiable by or in relation to that data. The Act covers it in digital form, or digitised later. Two points that surprise people:"),
    ul(
      "**Removing the name is not enough.** If the department can still identify the person from other data it holds, such as an ID and a lookup table, it is still personal data.",
      "**The Act does not create a separate 'sensitive' class.** It treats all personal data under the same duties. In practice some data carries more risk: health, financial, children's data, and government-issued identifiers. Give those extra care in your risk work, and remember that children's data has its own rules (Module 6).",
    ),
    visual(
      "Personal data, or not?",
      "Place each item. After each answer you see the reason.",
      IS_PERSONAL,
      "When in doubt, treat it as personal data and ask what makes it identifiable. It is easier to relax later than to explain a leak.",
    ),

    h2("discover", "Finding it"),
    p("Use several routes, because each misses something."),
    table(
      ["Route", "How", "What it finds", "What it misses"],
      [
        ["Walk through a scheme", "Follow the form from applicant to payment, with the officer who does it", "The real flow, including paper and workarounds", "Data in systems the officer does not use"],
        ["Review forms and templates", "Collect every form, register and report format", "Every field collected", "What happens after collection"],
        ["System walkthrough with IT", "Ask for table and field lists, exports and integrations", "Databases, APIs, scheduled exports", "Spreadsheets and paper"],
        ["Search shared drives and email, by agreement", "Look for patterns such as 10-digit mobile numbers or account numbers, with the owner present", "Stray copies", "Anything stored elsewhere"],
        ["Ask vendors", "Request a list of what they hold and where", "Copies with processors", "Data they have not disclosed"],
      ],
    ),
    warn("Search only with the owner's written permission, and never open or copy personal data for its own sake. You are looking for where it is, not reading it. Government identifiers such as Aadhaar numbers have their own legal restrictions, so ask the CDM before handling them.", "Be careful while looking"),
    h3("Questions that work"),
    ol(
      "*Walk me through what happens, from the moment a citizen applies until the benefit reaches her.*",
      "*Where do you write or type her details? Do you keep a copy?*",
      "*Who else receives these details, and how?*",
      "*How long do you keep them? What happens to old files?*",
      "*Who outside the department can log in?*",
    ),

    h2("flow", "Mapping the flow"),
    p("A **data map** follows personal data through six stages. Ask about each stage for every dataset."),
    table(
      ["Stage", "Questions"],
      [
        ["Collect", "From whom, on which form or screen, in which language, with what notice?"],
        ["Store", "In which systems and files, paper and digital? Who holds copies?"],
        ["Use", "For which purposes? Who in the department sees it? Are there other uses?"],
        ["Share", "With which departments, vendors, banks or agencies? By what channel?"],
        ["Keep", "For how long, and why? Where is the retention rule written?"],
        ["Dispose", "How is it deleted or destroyed? Who checks?"],
      ],
    ),
    visual(
      "Follow one student's data",
      "Press a scenario to step through the flow, or click a box to read what it holds.",
      SCHOLARSHIP_FLOW,
      "The dashed line is the one nobody lists: copies exported to Excel. Each stage you find is a place to protect, and a place a notice must describe.",
    ),

    h2("register", "The processing register"),
    p("Write what you find in one **register of processing activities**. The Act does not use that phrase or require a particular format, but a register is the most practical way to meet the duties you will meet next: it supplies the facts for the **notice**, shows the **basis** for each purpose, tells you where to look when a **rights request** arrives and helps you respond fast to a **breach**."),
    table(
      ["Field", "What to record", "Example"],
      [
        ["Activity ID and name", "A code and a plain name", "RS-01 Rural Scholarship: applications and payment"],
        ["Purpose", "One sentence", "To assess eligibility and pay the scholarship"],
        ["Basis", "From Module 2, with section", "7(b), to confirm which limb"],
        ["Categories of Data Principals", "Who the data is about, including children", "Students aged 14 to 25; parents or guardians; some under 18"],
        ["Categories of personal data", "Fields or groups", "Name, address, marks, bank account, caste certificate"],
        ["Source", "Where it comes from", "Application form; school records"],
        ["Systems and locations", "Digital and paper", "Portal; district Excel files; paper files at block offices"],
        ["Recipients and processors", "Who else gets or handles it", "Portal vendor (processor); bank; Planning (aggregate only)"],
        ["Transfers outside India", "Any cross-border flow (Rule 15)", "None known: to confirm with vendor"],
        ["Retention", "How long, and the source of the rule", "Not documented: to confirm"],
        ["Security notes", "Main safeguards and known gaps", "Excel copies not encrypted"],
        ["Owner and contact", "Post, not just a name", "Section Officer, Scholarships"],
        ["Last reviewed", "Date", "15 Jan"],
      ],
    ),
    tip("Add one column called *Open questions*. A register that shows its gaps honestly is more useful, and more trusted, than one that looks complete."),

    h2("keep", "Keeping and erasing: what to record"),
    p("Retention is the field departments leave blank most often. Two points on the law:"),
    ul(
      "The **Second Schedule** (standards for State benefits) says personal data is retained **till required for the use or achieving the purpose, or for compliance with any law**. The register should therefore name the scheme rule or law that fixes the period.",
      "**Rule 8(3)** says that a Data Fiduciary must keep personal data, associated traffic data and other logs of the processing for at least **one year** from the date of the processing, for the purposes in the Seventh Schedule, and then erase them unless another law requires longer. It also has to make its processors do the same. How this sits with the State's relaxed erasure duty under section 17(4) is a point to confirm with the CDM's legal adviser.",
    ),
    p("Whatever the exact rule, the **register must say how long and why**. If nobody knows, that is a finding to report."),

    h2("minimise", "A minimisation pass"),
    p("While mapping, ask of each field: *Is this needed for the purpose?* The Act and Second Schedule require limiting processing to what is necessary. A short table keeps the conversation honest."),
    table(
      ["Field", "Purpose it serves", "Keep, justify or remove?"],
      [
        ["Bank account", "Pay the scholarship", "Keep"],
        ["Caste certificate", "Reserved-category eligibility", "Keep, for those who claim it only"],
        ["Religion", "None stated", "Remove, or justify in writing"],
        ["Mobile number", "Contact about the application", "Keep; make optional if not needed"],
        ["Family income", "Means test", "Keep, with proof limited to what the rule needs"],
      ],
      "A made-up pass. The point is to ask the question for every field and write down the answer.",
    ),

    h2("who", "Processors, recipients and cross-border flows"),
    ul(
      "**Processors.** List every vendor that handles the data. Note whether a written contract covers security and the return or erasure of data. The Act requires a valid contract and the Rules ask for security terms in it.",
      "**Recipients.** Banks, other departments and agencies. Note what they get, in what form, and the basis for sharing. Use the sharing register from the Data Steward work if it exists.",
      "**Outside India.** Rule 15 allows transfers abroad subject to requirements the Central Government may specify. Record any hosting, support or email service whose servers may be outside India. Ask the vendor.",
    ),
    example("A department finds that a vendor's support staff in another country can log in to the portal to fix problems. Nobody listed it, because the contract mentioned only 'technical support'. Recording it in the register lets the department ask whether it is allowed, whether data leaves India and what controls apply.", "A line in the register can surface a real risk"),

    exercise({
      title: "Map a pension scheme",
      brief: "A section clerk tells you: \"Widows fill a form at the block office. We copy their name, age, address, bank account and Aadhaar number into an Excel file on my computer. Every month I email the Excel file to the Treasury to release payments. A copy goes to the district office, who keep it on a shared drive. The paper forms go into a cupboard. I don't know how long we keep them. Our IT person said a vendor also keeps a backup of the shared drive.\"",
      tasks: [
        "Draw the data flow in words: collect, store, use, share, keep, dispose.",
        "Fill the key fields of a register entry.",
        "Name the three biggest risks and one question for each.",
      ],
      hints: [
        "Count the places the data sits. There are more than the clerk named.",
        "The Aadhaar number has its own legal restrictions: note it, and ask the CDM.",
      ],
      model: [
        "Collect: paper form at the block office. Store: paper cupboard; Excel on the clerk's computer; district shared drive; the vendor's backup of the drive. Use: pay the pension. Share: monthly email of the Excel file to the Treasury; copy to the district office. Keep: not documented. Dispose: not documented.",
        "Register: Purpose: pay the widow pension. Basis: 7(b), to confirm limb. Principals: widows (some may be elderly or have disabilities). Data: name, age, address, bank account, Aadhaar number. Systems: paper; Excel; shared drive; vendor backup. Recipients: Treasury; district office; vendor (backup). Retention: not documented. Security: unencrypted Excel sent by email.",
        "Risks: (1) the Excel file with bank and Aadhaar details is emailed and kept on a personal computer: ask what controls exist and who else has access; (2) a vendor holds a backup with no known contract: ask for the contract and its security terms; (3) no retention rule, so the data may never be deleted: ask which scheme rule or law applies.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "A table holds beneficiary IDs but no names. The department also holds a table linking IDs to names. Is the ID table personal data?",
        options: [
          "No, because there are no names",
          "Yes, because the person can be identified by reference to other data the department holds",
          "Only if the IDs are longer than ten digits",
          "Only on paper",
        ],
        answer: 1,
        why: "Personal data is data about an individual who is identifiable by or in relation to it. A linkable ID counts.",
      },
      {
        q: "What does the DPDP Act say about 'sensitive' personal data?",
        options: [
          "It lists three sensitive categories with stricter rules",
          "It does not create a separate sensitive class: all personal data falls under the same duties, though some data deserves extra care in risk work",
          "Sensitive data is exempt",
          "Only health data is covered",
        ],
        answer: 1,
        why: "The Act treats personal data under one set of duties. Risk still varies, and children's data has special rules.",
      },
      {
        q: "Why start a data map from the way a scheme works, not from a list of databases?",
        options: [
          "Databases hold no personal data",
          "Following the form finds paper, spreadsheets and vendor copies that a list of databases misses",
          "It is faster to read",
          "Schemes have no databases",
        ],
        answer: 1,
        why: "The real flow includes copies and workarounds. Following the form reveals them.",
      },
      {
        q: "Why keep a processing register when the Act does not name one?",
        options: [
          "Because a register is required by the Act in that exact form",
          "It supplies the facts for notices, shows the basis for each purpose, speeds up rights requests and helps in a breach",
          "To impress auditors",
          "It replaces the notice",
        ],
        answer: 1,
        why: "The register is a practical tool that serves every later duty, even though the Act does not use the phrase.",
      },
      {
        q: "A register entry has 'Retention: not documented'. What is the right action?",
        options: [
          "Write 'indefinite'",
          "Leave it, as it is a technical field",
          "Keep it as an honest finding, ask which scheme rule or law fixes the period, and report it",
          "Delete the entry",
        ],
        answer: 2,
        why: "A gap should be reported and chased. A guess becomes a rule by accident.",
      },
    ),

    takeaways(
      "Personal data is data about an identifiable individual, including data linkable through other data the department holds. Treat tiny aggregate counts with care.",
      "The Act has no separate 'sensitive' class, but risk still varies: health, financial, children's and government-ID data need extra care.",
      "Find the data by following the scheme's form, then confirm with IT and vendors. Search only with permission and do not read what you find.",
      "Map six stages: collect, store, use, share, keep, dispose. The unlisted copies are where leaks happen.",
      "Keep one processing register with purpose, basis, principals, data, systems, recipients, retention, security and open questions.",
      "Record retention and its source. If none exists, report it. Confirm with the CDM's legal adviser how the one-year log rule and section 17(4) apply.",
    ),

    h2("references", "References and further reading"),
    refs(S.rules, S.actSection8, S.actSection17, S.asdp2026Devdiscourse),
  ],
};
