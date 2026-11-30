import type { ClassifyVisual, CourseModule, DecisionVisual } from "../types";
import { h2, p, ul, tip, warn, table, code, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const WHICH_DIMENSION: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "complete", label: "Completeness" },
    { id: "valid", label: "Validity" },
    { id: "unique", label: "Uniqueness" },
    { id: "consistent", label: "Consistency" },
    { id: "timely", label: "Timeliness" },
  ],
  items: [
    { text: "The city field is blank in 4,000 of 60,000 rows", bucket: "complete", why: "Required values are missing: a completeness problem." },
    { text: "A date of birth reads 31-02-2001", bucket: "valid", why: "There is no 31 February. The value breaks the rule for what a date can be." },
    { text: "The same member appears twice, as 'Rina Devi' and 'Reena Devi'", bucket: "unique", why: "One real person, two records: a uniqueness (duplicate) problem." },
    { text: "The order system says ₹1,200 and the payment file says ₹1,000 for the same order", bucket: "consistent", why: "Two sources disagree about one fact: a consistency problem." },
    { text: "A dataset says 'daily' but was last updated eighteen months ago", bucket: "timely", why: "The data is not as fresh as it claims: a timeliness problem." },
    { text: "A mobile number field contains the text 'not available' in some rows", bucket: "valid", why: "A number field holds text that breaks the format rule: a validity problem." },
  ],
};

const FOUND_AN_ERROR: DecisionVisual = {
  kind: "decision",
  start: "live",
  nodes: {
    live: {
      question: "Does fixing it mean changing a record in the live system?",
      options: [
        { label: "Yes", next: "owner" },
        { label: "No, it's only in an extract I hold", next: "copy" },
      ],
    },
    owner: {
      question: "Has the owner confirmed what the correct value is?",
      options: [
        { label: "Yes", next: "route" },
        { label: "No", next: "ask" },
      ],
    },
    ask: {
      outcome: "Log it and ask the owner",
      text: "Record the issue with examples and ask the owner what the right value is. Do not guess.",
      tone: "primary",
    },
    route: {
      outcome: "Log it and route the fix",
      text: "Record the issue, the correct value and the owner's approval. Hand it to IT to correct, and track it until the log shows it closed.",
      tone: "success",
    },
    copy: {
      question: "Is the problem likely in the source as well?",
      options: [
        { label: "Probably, or I can't tell", next: "source" },
        { label: "No, I caused it", next: "own" },
      ],
    },
    source: {
      outcome: "Treat it as a source issue",
      text: "Clean your extract only in a copy, write down every rule you applied, and log the source problem for the owner. Never overwrite the original.",
      tone: "primary",
    },
    own: {
      outcome: "Fix your copy and note it",
      text: "Correct your own working file, keep the original and make a note of what you changed.",
      tone: "success",
    },
  },
};

export const m4: CourseModule = {
  slug: "data-quality",
  number: 4,
  title: "Data quality: measuring and fixing",
  summary: "How to measure whether data can be trusted, find duplicates and gaps, and keep an issues log that gets problems fixed.",
  minutes: 28,
  blocks: [
    h2("why", "Bad data is expensive, and quiet"),
    p("Poor data rarely announces itself. It shows up when a customer gets two bills, when a regional report has 4,000 'unknown' locations, or when two teams compare numbers and are 15% apart. The people relying on the data lose time and trust."),
    p("For an analyst, quality is not someone else's problem: every result you report inherits it. The skill is to **measure** quality rather than argue about it, and to say honestly how far a result can be trusted."),

    h2("dimensions", "What 'good quality' means"),
    p("\"Good quality\" is too vague to measure. Practice breaks it into **dimensions**, separate ways in which data can be right or wrong. These six cover most of what you will meet."),
    table(
      ["Dimension", "The question", "Example failure", "A simple test"],
      [
        ["Completeness", "Is everything we need there?", "City blank in 4,000 rows", "Count blanks in required fields"],
        ["Validity", "Does it follow the rules of format and value?", "Date of birth 31-02-2001", "Check against format, range or code list"],
        ["Uniqueness", "Is each thing recorded once?", "Same person twice", "Count repeats of a key"],
        ["Consistency", "Do sources agree?", "₹1,200 in one system, ₹1,000 in another", "Compare the same fact across two sources"],
        ["Accuracy", "Does it match reality?", "Age says 12 for an adult", "Compare a sample to the original document"],
        ["Timeliness", "Is it fresh enough?", "'Daily' data, a year old", "Check the last update against the promise"],
      ],
      "Accuracy is the hardest to test because it needs something true to compare with, usually a sample checked against an original.",
    ),
    visual(
      "Which dimension is broken?",
      "Place each problem under the dimension it breaks.",
      WHICH_DIMENSION,
      "Naming the dimension tells you what to do next: completeness is fixed by collection, validity by input rules, uniqueness by matching, consistency by agreeing a source of truth.",
    ),

    h2("profile", "Profiling: counting before judging"),
    p("**Data profiling** is a systematic first look at a dataset. For each field, count the rows, blanks, distinct values, smallest and largest values and the most common ones. You are not fixing anything yet."),
    code("sql", "A basic profile in SQL", `-- how many rows have no city?
SELECT COUNT(*) FROM members WHERE city IS NULL;

-- which member IDs appear more than once?
SELECT member_id, COUNT(*) AS n
FROM members
GROUP BY member_id
HAVING COUNT(*) > 1;

-- impossible dates of birth?
SELECT COUNT(*) FROM members
WHERE dob > CURRENT_DATE OR dob < DATE '1900-01-01';

-- how many distinct values, and which are most common?
SELECT status, COUNT(*) FROM members GROUP BY status ORDER BY COUNT(*) DESC;`, "You will write queries like these properly in Module 5. In a spreadsheet, COUNTBLANK, COUNTIF and a duplicate-values filter do the same on a copy."),
    table(
      ["Field", "Rows", "Blank", "Distinct", "Pattern problems", "Verdict"],
      [
        ["member_id", "60,000", "0", "59,420", "580 repeats", "Uniqueness problem: find why"],
        ["dob", "60,000", "300", "21,000", "420 impossible dates", "Validity and completeness"],
        ["city", "60,000", "4,000", "61", "Some not on the official list", "Blank and unmatched values"],
        ["mobile", "60,000", "11,800", "47,900", "2,100 not 10 digits", "Completeness and validity"],
      ],
      "A made-up profile. A table like this tells you where to look in minutes.",
    ),
    warn("Ask for counts and sample rows with identifying details removed. You rarely need names to profile quality, and the fewer copies of personal data you create, the better.", "Profile with the least data you can"),

    h2("standards", "Standardising and harmonising"),
    ul(
      "**Standardisation** makes the values in one dataset follow one rule: one date format, one spelling of each city, one code for each status.",
      "**Harmonisation** makes datasets from different sources line up so they can be joined: the same city codes in sales and in support data.",
    ),
    table(
      ["Before", "Problem", "After"],
      [
        ["Guwahati, Gauhati, GHY", "Three spellings of one city", "One name and one official code"],
        ["5/3/24, 05-03-2024, 2024.03.05", "Three formats, and 5/3 can be read two ways", "ISO 8601 (2024-03-05) throughout"],
        ["M, Male, 1, male", "Four codes for one value", "One code list"],
      ],
    ),
    warn("Standardising changes records. Do it in a working copy, write down each rule you applied and give the owner the list of changes. Do not overwrite the source.", "Cleaning is not the same as fixing"),

    h2("log", "The issues log"),
    p("A problem you notice but do not record is a problem you will find again in three months. A **data quality issues log** is a simple register with one row per issue."),
    table(
      ["Column", "What goes in it", "Example"],
      [
        ["ID", "Running number", "DQ-014"],
        ["Dataset and field", "Where it is", "members.city"],
        ["Dimension", "Which kind of problem", "Completeness"],
        ["What is wrong", "A sentence, a count, 2–3 examples with identifiers removed", "4,000 of 60,000 rows blank"],
        ["Impact", "Why it matters", "Regional reports undercount"],
        ["Severity", "High, medium, low", "High"],
        ["Proposed fix", "What would solve it", "Make the field mandatory at sign-up"],
        ["Fix owner", "A named post", "CRM team"],
        ["Status and date", "Open, in progress, closed", "Open since 12 Jan"],
      ],
    ),
    tip("Always ask who will fix it, and by when. An issue with no name against it stays open for ever."),
    visual(
      "I've found a mistake: now what?",
      "Answer each question to reach what to do.",
      FOUND_AN_ERROR,
      "In every branch you log it and you do not touch the live record. Only who acts next differs.",
    ),

    h2("causes", "Prevention beats cleaning"),
    p("If you only clean, the same errors return every month. Ask *how did this get in?* The usual causes are free-text fields where a drop-down would do, no validation at entry, optional fields that should be mandatory, two systems keying the same fact, migrations from old systems and fields nobody owns. Prevention usually means a change to a form or a system, so it goes through the owner and IT. Your contribution is the evidence: *these 4,000 blanks come from this field being optional.*"),

    h2("report", "Reporting quality honestly"),
    table(
      ["Dataset", "Completeness", "Validity", "Uniqueness", "Open issues"],
      [
        ["Members", "93%", "96%", "99.0%", "4 (1 high)"],
        ["Orders", "99%", "99%", "100%", "1 (low)"],
      ],
      "A made-up scorecard. Always add: measured on [date], on all rows or a sample of 500.",
    ),
    ul(
      "**Do not invent precision.** If you checked a sample, say it was a sample.",
      "**Show the trend**, not just the number.",
      "**Name what changed things.** *Rise because sign-up now makes city mandatory.*",
      "**State the limit on your analysis**: *revenue by city is understated by up to 7% because of blank cities.*",
    ),
    table(
      ["Row", "member_id", "Name", "dob", "city", "mobile", "status"],
      [
        ["1", "M-101", "Rina Devi", "12-04-1990", "GHY", "98XXXXXX12", "A"],
        ["2", "M-102", "Mohan Das", "31-02-1985", "GHY", "97XXXXXX45", "A"],
        ["3", "M-103", "Reena Devi", "12-04-1990", "GUWAHATI", "98XXXXXX12", "A"],
        ["4", "M-104", "Biju Rai", "07-09-1979", "", "96XXXXXX20", "L"],
        ["5", "M-105", "Anita Roy", "22-11-2001", "DIB", "9XXXX", "A"],
        ["6", "M-105", "Anita Roy", "22-11-2001", "DIB", "95XXXXXX33", "C"],
        ["7", "M-107", "Hari Nath", "15-06-1960", "NGN", "94XXXXXX08", "X"],
      ],
      "All names and numbers are made up. Status codes allowed: A active, L lapsed, C closed.",
    ),
    exercise({
      title: "Profile a small extract",
      brief: "The table above is a seven-row extract from a made-up member file. Find as many quality problems as you can and name the dimension for each.",
      tasks: [
        "List each problem with the row number and the dimension it breaks.",
        "Write two lines for the issues log for the most serious problem.",
        "Say what you would ask the owner about the duplicate.",
      ],
      hints: [
        "Check each column from the left, then look for rows that look alike.",
        "Think about which problem would harm a customer most.",
      ],
      model: [
        "Row 2: impossible date (validity). Rows 1 and 3: look like one person spelled two ways (uniqueness), and GHY and GUWAHATI for one place (consistency, standardisation). Row 4: blank city (completeness). Row 5: mobile too short (validity). Rows 5 and 6: same ID with different mobile and status (uniqueness and consistency). Row 7: status 'X' not on the code list (validity).",
        "DQ-001: uniqueness, member ID M-105 appears twice with different status (A and C), seen in 580 of 60,000 rows, high: a person may be treated as both active and closed. Fix owner: CRM team, with the owner's rule on which record wins.",
        "Ask: which record is correct when an ID repeats; is the ID meant to be unique; can a person legitimately have two memberships; what is the rule for merging?",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Three hundred rows have a date of birth of 01-01-1900. Which problem is most likely?",
        options: ["Timeliness", "Validity or accuracy: a placeholder typed in place of the real date", "Uniqueness", "Completeness only"],
        answer: 1,
        why: "A default date passes a format check but is not true. It often shows a mandatory field with no real value.",
      },
      {
        q: "What is the difference between standardisation and harmonisation?",
        options: [
          "They mean the same thing",
          "Standardisation makes values within one dataset follow one rule; harmonisation lines up datasets from different sources",
          "Standardisation is for people, harmonisation for machines",
          "Harmonisation deletes duplicates",
        ],
        answer: 1,
        why: "Inside one dataset you standardise. Across datasets you harmonise, for example by using the same city codes.",
      },
      {
        q: "You find many misspelled cities in a live system. What should you do first?",
        options: [
          "Correct them in the live system",
          "Log the issue with counts and examples and tell the owner; fix only your own working copy if you need clean data now",
          "Wait for the next audit",
          "Delete the records",
        ],
        answer: 1,
        why: "You never change live records yourself. Record the evidence and route the fix to the people who can approve and make it.",
      },
      {
        q: "Why should each issues-log entry have a named fix owner and a date?",
        options: [
          "To assign blame",
          "Because issues with no owner and no date tend to stay open for ever",
          "A tool requires it",
          "To make the log longer",
        ],
        answer: 1,
        why: "Accountability moves an issue from noticed to fixed.",
      },
      {
        q: "You checked 500 of 60,000 records and 96% were valid. How should you report it?",
        options: [
          "'The data is 96% valid'",
          "'About 96% valid in a sample of 500 records checked on [date]'",
          "Do not report it",
          "'The data is of high quality'",
        ],
        answer: 1,
        why: "Say it was a sample, how big and when. A sample result quoted as a whole-dataset result gets repeated wrongly.",
      },
    ),

    takeaways(
      "Quality is measurable: completeness, validity, uniqueness, consistency, accuracy and timeliness each have a simple test.",
      "Profile before you judge: counts of blanks, distinct values, ranges and repeats show where to look.",
      "Standardise within a dataset and harmonise across datasets, on a copy, with every rule written down.",
      "Never edit live data. Log the issue with a named owner and a date.",
      "Ask how the error got in: prevention changes a form or a system, and your evidence persuades.",
      "Report quality honestly: say what you measured, on how many rows, and what limit it puts on your analysis.",
    ),

    h2("references", "References and further reading"),
    refs(S.dama, S.mddsOverview, S.apiSetuStandards),
  ],
};
