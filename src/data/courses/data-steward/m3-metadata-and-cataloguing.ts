import type { ClassifyVisual, CompareVisual, CourseModule, FlowVisual } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const KINDS: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "desc", label: "Descriptive" },
    { id: "tech", label: "Technical" },
    { id: "admin", label: "Administrative" },
  ],
  items: [
    { text: "Title: Rural Scholarship applications, 2025–26", bucket: "desc", why: "A title tells a reader what the dataset is, so it is descriptive metadata." },
    { text: "File format: CSV, 48 MB, UTF-8 encoding", bucket: "tech", why: "How the data is stored and encoded is technical metadata." },
    { text: "Data Owner: Section Officer, Scholarships", bucket: "admin", why: "Who is responsible and who to contact is administrative metadata." },
    { text: "Keywords: scholarship, education, rural, students", bucket: "desc", why: "Keywords help people find it, which is descriptive." },
    { text: "Column types: app_id text, dob date, dist_code code", bucket: "tech", why: "The structure of the fields is technical metadata." },
    { text: "Update frequency: monthly; last updated 5 March", bucket: "admin", why: "How often and when it was last updated describes how the dataset is managed." },
    { text: "Coverage: all districts, April 2025 to March 2026", bucket: "desc", why: "What the dataset covers, in place and time, is descriptive." },
    { text: "Access: restricted, approval of Data Owner needed", bucket: "admin", why: "Rules on who may see it are administrative metadata." },
  ],
};

const ONBOARDING: FlowVisual = {
  kind: "flow",
  stateTitle: "Where the entry stands",
  steps: [
    { label: "Pick the dataset", detail: "Start with datasets the department itself values and uses most, not the biggest or easiest.", state: { Status: "Selected", "Missing fields": "All" } },
    { label: "Gather the facts", detail: "From the inventory, the dictionary, the owner and IT: what it is, who owns it, how it is stored, what it covers.", state: { Status: "Gathering", "Missing fields": "7" }, tone: "primary" },
    { label: "Draft the entry", detail: "Fill the catalogue template. Mark what you do not know as 'to be confirmed' with a name.", state: { Status: "Draft", "Missing fields": "3" }, tone: "primary" },
    { label: "Owner review", detail: "The Data Owner reads it in plain words and corrects what is wrong. Fix the title and the description first, since readers see those first.", state: { Status: "Under review", "Missing fields": "2" }, tone: "primary" },
    { label: "DDO confirmation", detail: "The DDO confirms the entry, and its access level, is correct to publish in the catalogue.", state: { Status: "Confirmed", "Missing fields": "1" }, tone: "success" },
    { label: "Onboard to the catalogue", detail: "Enter or upload it to the State Data Catalogue or other approved platform. Check it appears and reads correctly.", state: { Status: "Live in the catalogue", "Missing fields": "1" }, tone: "success" },
    { label: "Maintain", detail: "Re-confirm on a schedule and whenever the dataset changes. Record the date.", state: { Status: "Maintained", "Missing fields": "0" }, tone: "success" },
  ],
};

const MDDS_VS_NMDS: CompareVisual = {
  kind: "compare",
  options: [
    { id: "mdds", label: "MDDS", summary: "Metadata and Data Standards from MeitY, for e-governance data elements" },
    { id: "nmds", label: "NMDS", summary: "National Metadata Structure from MoSPI, for statistical products" },
  ],
  dimensions: [
    { label: "Issued by", values: { mdds: "Ministry of Electronics and IT (MeitY)", nmds: "Ministry of Statistics and Programme Implementation (MoSPI)" } },
    { label: "Main purpose", values: { mdds: "Common names, formats and codes for data elements, so systems mean the same thing by 'name' or 'district'", nmds: "A common way to describe statistical datasets and releases" } },
    { label: "What it standardises", values: { mdds: "Data elements: e.g. person identification and land region coding in the Demographic standard", nmds: "Metadata about a statistical product: what it is, its coverage, method, periodicity" } },
    { label: "A steward uses it to", values: { mdds: "Choose field names, formats and code lists in a dictionary", nmds: "Describe a dataset in the structure statistical users expect" } },
  ],
  situations: [
    { label: "You are naming and formatting the 'date of birth' and 'district' fields in a new beneficiary dataset", best: "mdds", why: "This is about data elements and codes, which is what MDDS standardises." },
    { label: "You are writing the metadata for a district-wise enrolment statistics release", best: "nmds", why: "A statistical product's description follows the structure NMDS sets out." },
  ],
};

export const m3: CourseModule = {
  slug: "metadata-and-cataloguing",
  number: 3,
  title: "Metadata and cataloguing",
  summary: "How to describe a dataset so a stranger can find it, understand it and know whether to ask for it, and how to onboard it to the State Data Catalogue.",
  minutes: 30,
  blocks: [
    h2("why", "Metadata is the label on the box"),
    p("Imagine a warehouse with ten thousand boxes and no labels. Everything you could want is in there, and it is useless because nobody can find or trust any of it. **Metadata** is the label: it is data about data. It says what the dataset is, who owns it, what it covers, how it is stored and how fresh it is."),
    p("A **data catalogue** is the shelf of labels. A person looks for \"school enrolment by district\", finds the entry, reads the label, sees who owns it and how to ask for it. They have not seen the data. They have found out that it exists and whether it is the right one."),
    note("**Describing a dataset is not releasing it.** A catalogue entry can be public while the data behind it is restricted. The entry says: *this exists, here is its owner, and here is how to request it.* This idea reassures nervous owners more than anything else you will say, so use it often."),

    h2("types", "Three kinds of metadata"),
    p("Metadata is usually grouped by what it tells you:"),
    table(
      ["Kind", "Tells you", "Examples"],
      [
        ["Descriptive", "What it is, so you can find it", "Title, description, keywords, coverage in place and time, language"],
        ["Technical", "How it is stored", "File format, size, field names and types, encoding, system"],
        ["Administrative", "How it is managed", "Owner, steward, update frequency, last updated, access level, classification, licence"],
      ],
      "Some frameworks add more kinds, such as business metadata (terms from the glossary) and quality or lineage metadata. Your catalogue template will decide which fields you fill.",
    ),
    visual(
      "Which kind of metadata?",
      "Place each item in the kind of metadata it belongs to.",
      KINDS,
      "The kinds matter less than the habit: a good entry has some of each, so the reader can find it, use it and know who to ask.",
    ),

    h2("standards", "The standards you will hear about"),
    p("Your ToR asks you to apply approved standards, naming **MDDS** and **NMDS**. They sound alike and are not the same thing."),
    visual(
      "MDDS and NMDS side by side",
      "Compare the two, then pick a situation to see which fits.",
      MDDS_VS_NMDS,
      "In short: MDDS is about the fields inside a dataset. NMDS is about the description of a statistical release. A steward often uses both for one dataset.",
    ),
    p("The MDDS series sets out standard names, formats and code lists for common data elements. Its Demographic standard, for example, covers how a person is identified and how land regions are coded. Domain-specific standards, such as for health, are built by committees under MeitY's institutional mechanism. MoSPI's National Metadata Structure (NMDS) has been issued in editions, with a second edition in 2024."),
    warn("Your ToR also names **NADA** as a platform for onboarding datasets. NITI Aayog's national platform is called the **National Data and Analytics Platform (NDAP)**. We could not confirm from public sources what NADA refers to. Ask your CDM lead which platform and which template to use, and do not assume.", "Confirm the platform name"),
    tip("Standards are for you to **apply**, not to memorise. Keep the current MDDS and NMDS documents in a folder, and look up the field you are working on when you need it. Always check you are using the latest version."),

    h2("entry", "Anatomy of a good catalogue entry"),
    p("The State Data Catalogue will have its own template, so use that. In most catalogues the core fields are these:"),
    table(
      ["Field", "Write it like this", "Common mistake"],
      [
        ["Title", "What it is, for whom and when: *Rural Scholarship applications by district, 2025–26*", "*Scholarship data* or *file_final_v3*"],
        ["Description", "Two to four plain sentences: what it holds, why it was collected, what it can and cannot be used for", "Copying the scheme's official name and nothing more"],
        ["Owner and contact", "A named post with an official email", "A person's name only, who then moves"],
        ["Coverage", "Place and time: *All districts, April 2025–March 2026*", "Leaving it blank"],
        ["Update frequency", "Monthly, quarterly, annual, one-off", "'As needed'"],
        ["Format", "Table (CSV), spreadsheet, PDFs, paper", "Not saying"],
        ["Access level", "Open, restricted or confidential, as classified (Module 5)", "Leaving it undefined or marking everything restricted"],
        ["Source / lineage", "Where the data comes from: *entered from application forms by block officers*", "Leaving it out"],
        ["Quality notes", "Known gaps: *mobile number missing in about 20% of records*", "Saying nothing, so users find out the hard way"],
        ["Keywords", "Words a user would search for, from the glossary where possible", "Only the department's internal jargon"],
      ],
    ),
    h3("Titles and descriptions: before and after"),
    table(
      ["Before", "After"],
      [
        ["PMS data", "Pension beneficiaries, monthly payment list, April 2025 onward"],
        ["Contains the details of all applicants.", "One row per scholarship application received between April 2025 and March 2026, with district, status and amount sanctioned. Does not include student names or bank details."],
      ],
    ),
    example("A researcher in another department searches for 'school dropout'. A catalogue entry titled *Dropout tracking register (blocks)* with the keyword *dropout* and a note that it covers classes 6 to 10 gets found. An entry called *Tracker_v2* does not, and might as well not exist.", "Why titles matter"),

    h2("onboarding", "Onboarding a dataset, step by step"),
    p("\"Onboarding\" means taking a dataset from the department's own files into the State Data Catalogue or another approved platform. The same steps work every time."),
    visual(
      "From inventory entry to live catalogue entry",
      "Press Start or click a step. The panel on the right shows the status of the entry and how many fields are still missing.",
      ONBOARDING,
      "The owner and the DDO both appear before anything goes live. The steward drafts and chases but never publishes on their own authority.",
    ),
    ol(
      "**Choose** a small number of datasets that matter to the department. Five good entries beat fifty rushed ones.",
      "**Draft** from what you already have: the inventory entry and the data dictionary give you most of the fields.",
      "**Review** with the owner in plain words. Read the title and description aloud: if the owner winces, rewrite.",
      "**Check** each field against the standards: names, code lists, date formats.",
      "**Onboard**, then search for the dataset the way a stranger would, and fix anything that doesn't turn up.",
      "**Maintain**: set a review date in the tracker.",
    ),
    h3("When an owner says no"),
    p("Owners often say *We cannot put this in a public catalogue.* Do not argue. Offer a way to describe the data without showing it:"),
    ul(
      "Publish only the metadata, marked **restricted**, with a contact for requests.",
      "Describe the **kind** of data rather than the specifics: *beneficiary records for a state scheme, personal data held.*",
      "If the owner still objects, record the objection, mark the entry *held by owner*, and tell your CDM lead. It is their conversation to continue, not yours.",
    ),

    h2("quality", "Keeping the catalogue honest"),
    p("A catalogue loses trust quickly if it is out of date. Three problems come up again and again:"),
    ul(
      "**Stale entries.** *Last updated: 2023* on a dataset that is updated monthly. Fix by scheduling reviews and showing the 'last reviewed' date.",
      "**Duplicates.** The same dataset described twice by two sections, with different owners. Resolve by finding which is the source and linking the other to it.",
      "**Orphans.** Entries whose owner has been transferred. Fix by naming a post, not a person.",
    ),
    exercise({
      title: "Write a catalogue entry",
      brief: "You are given the following facts about a made-up dataset. A section officer says: \"This is the Anganwadi attendance record. Each worker marks the number of children present every day on a paper sheet. The block office types the monthly totals into an Excel sheet and sends it to the district. It has been going since 2022. Some centres don't send their numbers. The officer in charge is the District Programme Officer.\"",
      tasks: [
        "Write a title and a three-sentence description a stranger would understand.",
        "Fill in coverage, update frequency, format, source, owner and quality notes.",
        "Say what access level you would propose, and what you would ask the owner before deciding.",
      ],
      hints: [
        "You were not told the number of districts or the exact periods. Write what you know and mark the rest to be confirmed.",
        "The data counts children but may not name them. Ask before you assume either way.",
      ],
      model: [
        "Title: Anganwadi centres, monthly child attendance totals, 2022 onward. Description: Monthly totals of children present at each Anganwadi centre, entered by block offices from daily paper sheets kept by the centre workers. Useful for seeing attendance trends by block and district. Totals only, so it cannot be used to follow an individual child. Some centres do not report every month.",
        "Coverage: districts and blocks to be confirmed; January 2022 onward. Frequency: monthly. Format: spreadsheet (Excel) at the block, sent to district. Source: daily paper attendance sheets at the centre. Owner: District Programme Officer (post). Quality notes: some centres do not send monthly totals, share of missing to be measured.",
        "Proposed access: open or restricted, to be decided with the owner once it is confirmed that the file contains no names or other identifying details. Ask the owner: does any sheet or file list individual children, how many centres are missing and who can request the data.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "A Data Owner worries that listing a dataset in the catalogue will expose it. What is the best answer?",
        options: [
          "A catalogue entry is the dataset, so you are right to worry",
          "The entry only describes the dataset and can be marked restricted, so who gets the data is still the owner's decision",
          "The policy requires everything to be public",
          "Don't tell the owner, just publish",
        ],
        answer: 1,
        why: "Describing is not releasing. The entry says the data exists and how to ask for it, and access stays controlled.",
      },
      {
        q: "Which title would help a stranger find a dataset?",
        options: ["Data_final_v3", "Scholarship data", "Rural Scholarship applications by district, 2025–26", "RS file"],
        answer: 2,
        why: "A good title says what it is, how it is cut and the period. The others mean nothing to someone outside the section.",
      },
      {
        q: "Which statement about MDDS and NMDS is correct?",
        options: [
          "They are the same standard issued twice",
          "MDDS sets standard data elements for e-governance; NMDS (from MoSPI) describes statistical products",
          "NMDS is only for health data",
          "Neither applies to a steward",
        ],
        answer: 1,
        why: "They come from different ministries and do different jobs: one standardises data elements, the other the description of statistical products.",
      },
      {
        q: "The owner of a dataset has been transferred. How should the catalogue entry have named the owner so that this does not cause a gap?",
        options: ["By personal name only", "By post (for example, Section Officer, Scholarships) with an official email", "By the steward's name", "Not at all"],
        answer: 1,
        why: "A post outlives the person holding it. Naming a post keeps the entry useful.",
      },
      {
        q: "Your ToR mentions onboarding to 'NADA'. You cannot tell from public sources what that is. What do you do?",
        options: [
          "Pick the national platform that seems closest and proceed",
          "Skip the step",
          "Ask your CDM lead which platform and template are meant, and note the answer",
          "Ask the department to decide",
        ],
        answer: 2,
        why: "Do not guess at the platform. The CDM lead will know, and noting the answer saves the next steward the same doubt.",
      },
    ),

    takeaways(
      "Metadata is data about data: it lets a stranger find a dataset, judge it and know who to ask.",
      "Describing a dataset is not releasing it. A restricted entry can still be listed.",
      "Good entries mix descriptive, technical and administrative metadata. Titles and descriptions matter most.",
      "MDDS standardises data elements; NMDS standardises the description of statistical products. Look them up as you work and use the current version.",
      "Onboarding moves through owner and DDO before anything goes live. The steward drafts and chases.",
      "Name posts rather than people, write 'to be confirmed' instead of guessing, and keep a review date.",
    ),

    h2("references", "References and further reading"),
    refs(S.mddsOverview, S.mddsDemographic, S.mddsMechanism, S.apiSetuStandards, S.nmds, S.ndap),
  ],
};
