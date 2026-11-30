import type { ClassifyVisual, CompareVisual, CourseModule, FlowVisual } from "../types";
import { h2, h3, p, ul, note, tip, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const KINDS: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "desc", label: "Descriptive" },
    { id: "tech", label: "Technical" },
    { id: "admin", label: "Administrative" },
  ],
  items: [
    { text: "Title: Loyalty members by sign-up channel, 2025–26", bucket: "desc", why: "A title tells a reader what the dataset is." },
    { text: "File format: Parquet, 120 MB, UTF-8", bucket: "tech", why: "How the data is stored is technical metadata." },
    { text: "Owner: Head of Customer Marketing", bucket: "admin", why: "Who is responsible is administrative metadata." },
    { text: "Keywords: loyalty, retail, customers", bucket: "desc", why: "Keywords help people find it." },
    { text: "Column types: member_id text, dob date, status code", bucket: "tech", why: "The structure of the fields is technical." },
    { text: "Update frequency: daily; last updated 5 March", bucket: "admin", why: "How the dataset is managed." },
    { text: "Coverage: all stores, April 2025 to March 2026", bucket: "desc", why: "What the dataset covers in place and time." },
    { text: "Access: restricted; owner approval needed", bucket: "admin", why: "The rules on who may see it." },
  ],
};

const LISTING: FlowVisual = {
  kind: "flow",
  stateTitle: "Where the entry stands",
  steps: [
    { label: "Pick the dataset", detail: "Start with the datasets people ask about most, not the biggest or easiest.", state: { Status: "Selected", "Missing fields": "All" } },
    { label: "Gather the facts", detail: "From the inventory, the dictionary, the owner and IT: what it is, who owns it, how it is stored, what it covers.", state: { Status: "Gathering", "Missing fields": "7" }, tone: "primary" },
    { label: "Draft the entry", detail: "Fill the catalogue template. Mark what you do not know as 'to be confirmed' with a name.", state: { Status: "Draft", "Missing fields": "3" }, tone: "primary" },
    { label: "Owner review", detail: "The owner reads it in plain words and corrects it. Fix the title and description first.", state: { Status: "Under review", "Missing fields": "2" }, tone: "primary" },
    { label: "Publish", detail: "Enter it in the catalogue with the right access level. Search for it as a stranger would.", state: { Status: "Live", "Missing fields": "1" }, tone: "success" },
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
    { label: "An analyst uses it to", values: { mdds: "Choose field names, formats and code lists", nmds: "Describe a statistical dataset the way statistical users expect" } },
  ],
  situations: [
    { label: "You are naming and formatting 'date of birth' and 'district' in a new beneficiary table for a government client", best: "mdds", why: "This is about data elements and codes, which MDDS standardises." },
    { label: "You are writing the metadata for a district-wise statistics release", best: "nmds", why: "A statistical product's description follows NMDS." },
  ],
};

export const m3: CourseModule = {
  slug: "metadata-and-catalogues",
  number: 3,
  title: "Metadata, catalogues and standards",
  summary: "How to describe a dataset so a stranger can find it, trust it and know whether to ask for it, and which standards to apply.",
  minutes: 26,
  blocks: [
    h2("why", "Metadata is the label on the box"),
    p("A warehouse with ten thousand unlabelled boxes is useless, however good the contents. **Metadata** is the label: data about data. It says what a dataset is, who owns it, what it covers, how it is stored and how fresh it is. A **data catalogue** is the shelf of labels."),
    p("As an analyst you use catalogues to find data and you add to them when you create or document data. A good entry saves the next person days of asking around, and often that person is you."),
    note("**Describing a dataset is not releasing it.** A catalogue entry can be public inside the organisation while the data behind it stays restricted. The entry says: *this exists, here is its owner, here is how to ask.* This reassures nervous owners more than anything else you will say."),

    h2("kinds", "Three kinds of metadata"),
    table(
      ["Kind", "Tells you", "Examples"],
      [
        ["Descriptive", "What it is, so you can find it", "Title, description, keywords, coverage, language"],
        ["Technical", "How it is stored", "Format, size, field names and types, encoding, system"],
        ["Administrative", "How it is managed", "Owner, update frequency, access level, classification, retention"],
      ],
      "Some catalogues add business metadata (glossary terms), quality notes and lineage. Fill what your template asks for.",
    ),
    visual(
      "Which kind of metadata?",
      "Place each item. After each answer you see why.",
      KINDS,
      "A good entry has some of each, so the reader can find the data, use it and know who to ask.",
    ),

    h2("entry", "Anatomy of a good catalogue entry"),
    table(
      ["Field", "Write it like this", "Common mistake"],
      [
        ["Title", "What it is, how it is cut, and the period: *Loyalty members by sign-up channel, 2025–26*", "*Members data* or *final_v3*"],
        ["Description", "Two to four plain sentences on what it holds, why, and what it can and cannot be used for", "Repeating the title"],
        ["Owner and contact", "A named post with a team email", "A person's name only, who then moves"],
        ["Coverage", "Place and time", "Blank"],
        ["Update frequency", "Daily, monthly, one-off", "'As needed'"],
        ["Access level", "Open, restricted or confidential", "Marking everything restricted, or nothing"],
        ["Source and lineage", "Where it comes from and what it is built from", "Left out"],
        ["Quality notes", "Known gaps: *phone missing for about 20% of members*", "Silence, so users find out the hard way"],
        ["Keywords", "Words a user would search for", "Internal jargon only"],
      ],
    ),
    table(
      ["Before", "After"],
      [
        ["CRM extract", "Loyalty members, one row per member, with contact details and sign-up channel, refreshed daily from the CRM"],
        ["Contains all customer details.", "One row per member, with member ID, status, channel and city. Does not include names, phone numbers or purchase history."],
      ],
    ),
    example("A colleague searches the catalogue for 'churn'. An entry titled *Customer lapse flags by month* with the keyword *churn* is found. An entry called *tmp_flags_v2* is not, and might as well not exist.", "Why titles matter"),

    h2("standards", "Standards: do not invent what already exists"),
    p("Inconsistent dates, spellings and codes cause more broken joins than any bug. Wherever a standard exists, **use it**:"),
    ul(
      "**Dates in ISO 8601 form** (YYYY-MM-DD) inside databases and files, formatted for people only at the edge.",
      "**Official code lists** for places, currencies, languages and similar. Do not make your own.",
      "**Your organisation's naming rules** for tables and fields. If there are none, propose a short rule and get it agreed.",
      "**Common catalogue vocabularies**, such as DCAT or Dublin Core, if your catalogue tool uses them.",
    ),
    p("In India, the public sector uses two standards that sound alike and do different jobs. They appear in government data programmes, and are good examples of the principle:"),
    visual(
      "MDDS and NMDS side by side",
      "Compare the two, then pick a situation to see which fits.",
      MDDS_VS_NMDS,
      "MDDS is about the fields inside a dataset. NMDS is about the description of a statistical release. A project may use both.",
    ),
    p("The MDDS series sets standard names, formats and code lists for common data elements. Its Demographic standard, for example, covers how a person is identified and how land regions are coded. MoSPI's National Metadata Structure (NMDS) has been issued in editions, with a second edition in 2024."),
    tip("You apply standards, you do not memorise them. Keep the current documents in a folder and look up the field you are working on. Always check you have the latest version."),

    h2("listing", "Listing a dataset, step by step"),
    visual(
      "From inventory entry to live catalogue entry",
      "Press Start, or click a step. The panel shows the entry's status and how many fields are missing.",
      LISTING,
      "The owner confirms before anything goes live. The analyst drafts and chases, but does not decide who sees the data.",
    ),
    h3("When an owner says no"),
    ul(
      "Offer to publish **only the metadata**, marked restricted, with a contact for requests.",
      "Describe the **kind** of data without the specifics: *customer records for a loyalty scheme, personal data held.*",
      "If the owner still objects, record it, mark the entry *held by owner* and tell your lead. It is their conversation to continue.",
    ),

    h2("yours", "Document your own work too"),
    p("The datasets you build are datasets. Add them to the catalogue, or at least describe them in a README. Record:"),
    ul(
      "the **question** the analysis answers and the **date**;",
      "the **sources**, with their owners and the date you pulled them;",
      "every **filter and cleaning step** you applied;",
      "the **definitions** you used for terms like 'active' or 'revenue';",
      "the **known limits**: what the data cannot tell you.",
    ),
    warn("An analysis nobody can reproduce is an opinion. If your notes would not let a colleague rebuild your numbers, add what is missing.", "Reproducibility is a control"),

    exercise({
      title: "Write a catalogue entry",
      brief: "A colleague tells you: \"This is the store footfall file. Door sensors count people entering each store every hour. We load it into a spreadsheet every Monday for the previous week. It started in 2023. Sensors in some stores go down, so there are gaps. The operations head owns it.\"",
      tasks: [
        "Write a title and a three-sentence description.",
        "Fill coverage, update frequency, format, source, owner and quality notes.",
        "Propose an access level and say what you would ask the owner first.",
      ],
      hints: [
        "You were not told the number of stores. Mark it to be confirmed.",
        "Ask whether the file contains any personal data, such as camera images.",
      ],
      model: [
        "Title: Store footfall, hourly door-sensor counts, 2023 onward. Description: Hourly counts of people entering each store, recorded by door sensors and loaded weekly into a spreadsheet. Useful for seeing traffic trends by store and time of day. Counts only, so it cannot be used to follow individuals. Some sensors go offline, so some hours are missing.",
        "Coverage: stores to be confirmed; January 2023 onward. Frequency: weekly load (previous week). Format: spreadsheet. Source: door sensors in each store. Owner: Head of Operations (post). Quality notes: gaps where sensors are offline, share of missing hours to be measured.",
        "Access: open internally, if it is confirmed that it holds counts only. Ask the owner: does any file include images or device IDs, how many stores have gaps, and who may request the data.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "An owner worries that a catalogue entry will expose a dataset. What is the best answer?",
        options: [
          "An entry is the dataset, so you are right to worry",
          "The entry only describes it and can be marked restricted, so who gets the data is still the owner's decision",
          "The catalogue makes everything public by law",
          "Publish it without telling the owner",
        ],
        answer: 1,
        why: "Describing is not releasing. The entry says the data exists and how to ask.",
      },
      {
        q: "Which title helps a stranger find a dataset?",
        options: ["final_v3", "Members data", "Loyalty members by sign-up channel, 2025–26", "CRM extract"],
        answer: 2,
        why: "A good title says what it is, how it is cut and the period.",
      },
      {
        q: "Why name the owner by post and team email rather than by personal name?",
        options: [
          "It is shorter",
          "Posts outlast the people in them, so the entry stays useful when someone moves",
          "Personal names are secret",
          "Catalogue tools only accept emails",
        ],
        answer: 1,
        why: "People change roles. A post keeps the entry usable.",
      },
      {
        q: "What is the difference between MDDS and NMDS?",
        options: [
          "They are the same standard issued twice",
          "MDDS (from MeitY) sets standard data elements for e-governance; NMDS (from MoSPI) describes statistical products",
          "NMDS is only for health data",
          "MDDS is a database product",
        ],
        answer: 1,
        why: "They come from different ministries and do different jobs: one standardises data elements, the other the description of statistical products.",
      },
      {
        q: "Why write down your own cleaning steps and definitions?",
        options: [
          "To make the file longer",
          "So a colleague can reproduce your numbers and see what the analysis can and cannot say",
          "Because the law requires it for every query",
          "To avoid asking the owner",
        ],
        answer: 1,
        why: "Reproducibility and stated limits make an analysis trustworthy.",
      },
    ),

    takeaways(
      "Metadata is data about data. A catalogue lets a stranger find a dataset, judge it and know whom to ask.",
      "Describing a dataset is not releasing it. A restricted entry can still be listed.",
      "Good entries mix descriptive, technical and administrative metadata. Titles and descriptions matter most.",
      "Use existing standards: ISO 8601 dates, official code lists, and in Indian government work MDDS for data elements and NMDS for statistical products.",
      "Name posts rather than people, write 'to be confirmed' instead of guessing, and keep a review date.",
      "Document your own datasets and steps so others can reproduce your numbers.",
    ),

    h2("references", "References and further reading"),
    refs(S.mddsOverview, S.mddsDemographic, S.apiSetuStandards, S.nmds, S.dama),
  ],
};
