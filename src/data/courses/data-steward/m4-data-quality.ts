import type { ClassifyVisual, CourseModule, DecisionVisual } from "../types";
import { h2, h3, p, ul, tip, warn, table, code, visual, quiz, takeaways, refs, exercise } from "../blocks";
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
    { text: "The district field is blank in 4,000 of 60,000 records", bucket: "complete", why: "Required values are missing: a completeness problem." },
    { text: "A date of birth reads 31-02-2001", bucket: "valid", why: "There is no 31 February. The value breaks the rule for what a date can be." },
    { text: "The same applicant appears twice, as 'Rina Devi' and 'Reena Devi'", bucket: "unique", why: "One real person, two records: a uniqueness (duplicate) problem." },
    { text: "The sanction register says ₹12,000 and the payment file says ₹10,000 for the same application", bucket: "consistent", why: "Two sources disagree about the same fact: a consistency problem." },
    { text: "The dataset says 'monthly' but was last updated eighteen months ago", bucket: "timely", why: "The data is not as fresh as it claims to be: a timeliness problem." },
    { text: "The mobile number field contains the text 'not available' in some rows", bucket: "valid", why: "A number field holds text that breaks the format rule: a validity problem." },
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
      question: "Has the Data Owner confirmed what the correct value is?",
      options: [
        { label: "Yes", next: "route" },
        { label: "No", next: "ask" },
      ],
    },
    ask: {
      outcome: "Log it and ask the owner",
      text: "Record the issue in the issues log with examples, and ask the Data Owner what the right value is. Do not guess.",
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
  title: "Data quality and standards",
  summary: "How to measure whether data can be trusted, find duplicates and gaps, apply standard formats and codes, and run an issues log that actually gets problems fixed.",
  minutes: 32,
  blocks: [
    h2("why", "Bad data is expensive, and quiet"),
    p("Poor data rarely announces itself. It shows up when a welfare payment is stopped because a person is listed twice. When a district report shows 4,000 \"unknown\" locations. When two departments compare their numbers and are 15% apart, and nobody can say why. Each time, the people who rely on the data lose time and trust."),
    p("Quality work is your most visible contribution as a steward, because it ends in something people can see: a number that was 78% last month and is 91% now. This module shows you how to get there without needing to be a programmer."),

    h2("dimensions", "What 'good quality' means"),
    p("\"Good quality\" is too vague to measure. Data-management practice breaks it into **dimensions**: separate ways in which data can be right or wrong. Different frameworks list different numbers of them. These six cover most of what you will meet."),
    table(
      ["Dimension", "The question", "Example failure", "A simple test"],
      [
        ["Completeness", "Is everything we need there?", "District blank in 4,000 rows", "Count blanks in required fields"],
        ["Validity", "Does it follow the rules of format and value?", "Date of birth 31-02-2001", "Check against format, range or code list"],
        ["Uniqueness", "Is each thing recorded once?", "Same person, two records", "Count repeats of a key or of a name, date of birth and district"],
        ["Consistency", "Do sources agree?", "₹12,000 sanctioned, ₹10,000 paid", "Compare the same fact across two datasets"],
        ["Accuracy", "Does it match reality?", "Age says 12 for an adult applicant", "Compare with a trusted source or the original document, on a sample"],
        ["Timeliness", "Is it fresh enough for its use?", "'Monthly' data, last updated a year ago", "Check the last update date against the promised one"],
      ],
      "Accuracy is the hardest to test because it needs something true to compare with, usually a sample checked against the paper original.",
    ),
    visual(
      "Which dimension is broken?",
      "Place each problem under the dimension it breaks.",
      WHICH_DIMENSION,
      "Naming the dimension tells you what to do next: completeness is fixed by collection, validity by input rules, uniqueness by matching, consistency by agreeing a source of truth.",
    ),

    h2("profile", "Profiling: looking before judging"),
    p("**Data profiling** is a first, systematic look at a dataset to see what is in it. You are not yet fixing anything. You are counting. A profile of one field tells you how many rows there are, how many are blank, how many different values, the smallest and largest, and the most common ones."),
    p("You can do a surprising amount in a spreadsheet. If the dataset is too large or lives in a database, ask IT for an extract, or ask them to run the same counts and send you the results."),
    code("text", "Profiling in a spreadsheet, column B = date of birth", `Total rows              =COUNTA(A:A)-1
Blank values            =COUNTBLANK(B2:B60001)
Distinct values         =SUMPRODUCT(1/COUNTIF(B2:B60001,B2:B60001))   (slow on big files)
Earliest / latest       =MIN(B2:B60001) , =MAX(B2:B60001)
Rows in a bad format    use Data > Text to Columns, or a filter on a pattern
Duplicate keys          Conditional Formatting > Duplicate Values on the ID column`, "Do these on a copy. Do not sort, delete or edit the department's original."),
    p("If IT runs the checks in a database, the same questions look like this. You do not need to write them, but it helps to recognise them and ask for them in the right words."),
    code("sql", "The same checks, as an analyst or IT would run them", `-- how many records have no district?
SELECT COUNT(*) FROM applications WHERE district_code IS NULL;

-- which application IDs appear more than once?
SELECT app_id, COUNT(*) FROM applications GROUP BY app_id HAVING COUNT(*) > 1;

-- dates of birth in the future or before 1900?
SELECT COUNT(*) FROM applications WHERE dob > CURRENT_DATE OR dob < DATE '1900-01-01';`, "Always ask for counts and sample rows with identifying details removed. You rarely need names to profile quality."),
    h3("What a profile looks like"),
    table(
      ["Field", "Rows", "Blank", "Distinct", "Pattern problems", "Verdict"],
      [
        ["app_id", "60,000", "0", "59,420", "580 repeats", "Uniqueness problem: find why"],
        ["dob", "60,000", "300", "21,000", "420 impossible dates", "Validity and completeness"],
        ["dist_code", "60,000", "4,000", "61", "Some codes not on the official list", "Blank and codes not on the list"],
        ["mobile", "60,000", "11,800", "47,900", "2,100 not 10 digits", "Completeness and validity"],
      ],
      "A made-up profile. The point is how fast a table like this tells you where to look.",
    ),

    h2("standards", "Standardisation and harmonisation"),
    p("Two words in your ToR look similar and mean different things."),
    ul(
      "**Standardisation** makes the values in one dataset follow one rule: one date format, one spelling of each district, one code for each status.",
      "**Harmonisation** makes datasets from **different sources** line up with each other, so that 'district' in the scholarship data and 'district' in the health data mean the same place and can be joined.",
    ),
    table(
      ["Before", "Problem", "After"],
      [
        ["Guwahati, Gauhati, GHY, Kamrup (M)", "Four spellings of a place", "One name and one official code from the prescribed list"],
        ["5/3/24, 05-03-2024, 2024.03.05", "Three date formats, and 5/3 can be read two ways", "DD-MM-YYYY throughout, or the format the standard names"],
        ["M, Male, 1, male", "Four codes for one value", "A single code list with agreed values"],
        ["Rina devi / RINA DEVI / Rina  Devi", "Case and spacing differ", "One consistent format, with spacing and case rules"],
      ],
    ),
    p("You do not invent these rules. They come from the standards your ToR asks you to adopt, such as MDDS for common data elements, and from the code lists the CDM prescribes. For places, national and state lists of official codes exist, and your CDM lead will tell you which one to use. When a standard exists, **point to it**. When none does, propose a rule and ask the owner and your CDM lead to approve it."),
    warn("Standardising changes records. Do it in a working copy, write down each rule you applied, and give the owner the list of changes. Do not overwrite the source.", "Cleaning is not the same as fixing"),

    h2("log", "The issues log: how problems get fixed"),
    p("A problem you notice but do not record is a problem you will find again in three months. The **data quality issues log** is a simple register, usually a spreadsheet, with one row per issue. It is the single most useful tool in this module."),
    table(
      ["Column", "What goes in it", "Example"],
      [
        ["ID", "Running number", "DQ-014"],
        ["Dataset and field", "Where it is", "Scholarship applications, dist_code"],
        ["Dimension", "Which kind of problem", "Completeness"],
        ["What is wrong", "A sentence, with a count and 2–3 examples with identifying details removed", "4,000 of 60,000 rows blank"],
        ["Likely cause", "If known", "Field optional in the portal"],
        ["Impact", "Why it matters", "District-wise reports undercount"],
        ["Severity", "High, medium or low", "High"],
        ["Proposed fix", "What would solve it", "Make the field mandatory; fill missing from address"],
        ["Fix owner", "A named post, usually IT or the Data Owner", "Scholarship portal team"],
        ["Status and date", "Open, in progress, closed; with dates", "Open since 12 Jan"],
      ],
    ),
    tip("Always ask *who* will fix it and *by when*. An issue with no name against it will stay open for ever. If the owner won't agree a date, record that and report it upward (Module 7)."),
    h3("What to do when you find an error"),
    visual(
      "I've found a mistake: now what?",
      "Answer each question to reach what the steward should do.",
      FOUND_AN_ERROR,
      "In every branch you log it and you do not touch the live record. The only thing that differs is who acts next.",
    ),

    h2("causes", "Prevention beats cleaning"),
    p("If you only clean, the same errors return every month. When you log an issue, always ask *how did this get in?* The usual causes are:"),
    ul(
      "**Free-text fields** where a drop-down would do. Ten spellings of one district.",
      "**No validation at entry.** The portal accepts 31-02-2001 or a nine-digit mobile number.",
      "**Optional fields that should be mandatory.**",
      "**Two systems, one fact.** The same applicant keyed twice with no shared ID.",
      "**Migration from old systems**, which carry old mistakes into the new one.",
      "**No one owns the field.** Nobody is accountable for district codes being right.",
    ),
    p("Prevention usually means a change to a form or a system, so it goes through the owner and IT. Your contribution is the evidence: *these 4,000 blanks come from this field being optional.* That is more persuasive than any request."),

    h2("report", "Reporting quality honestly"),
    p("Once you can measure, you can report. Keep the report short. For each dataset, show a handful of measures against a target, and always say how you measured."),
    table(
      ["Dataset", "Completeness", "Validity", "Uniqueness", "Open issues"],
      [
        ["Scholarship applications", "93%", "96%", "99.0%", "4 (1 high)"],
        ["Payments", "99%", "99%", "100%", "1 (low)"],
      ],
      "A made-up scorecard. Always add: *measured on [date], on all rows / a sample of 500.*",
    ),
    ul(
      "**Do not invent precision.** If you checked a sample, say it was a sample.",
      "**Show the trend**, not just the number: *up from 81% in December.*",
      "**Name what changed things.** *Rise because the portal now makes district mandatory.*",
    ),

    table(
      ["Row", "app_id", "Name", "dob", "dist_code", "mobile", "status"],
      [
        ["1", "S-101", "Rina Devi", "12-04-1990", "KAM", "98XXXXXX12", "A"],
        ["2", "S-102", "Mohan Das", "31-02-1985", "KAM", "97XXXXXX45", "A"],
        ["3", "S-103", "Reena Devi", "12-04-1990", "KAMRUP", "98XXXXXX12", "A"],
        ["4", "S-104", "Biju Rai", "07-09-1979", "", "96XXXXXX20", "R"],
        ["5", "S-105", "Anita Roy", "22-11-2001", "DIB", "9XXXX", "A"],
        ["6", "S-105", "Anita Roy", "22-11-2001", "DIB", "95XXXXXX33", "P"],
        ["7", "S-107", "Hari Nath", "15-06-1960", "NGN", "94XXXXXX08", "X"],
      ],
      "All names and numbers are made up. Status codes allowed: A approved, R rejected, P pending.",
    ),
    exercise({
      title: "Profile a small extract",
      brief: "The table above is a seven-row extract from a made-up beneficiary file. Find as many quality problems as you can and name the dimension for each.",
      tasks: [
        "List each problem with the row number and the dimension it breaks.",
        "Write two lines for the issues log for the most serious problem.",
        "Say what you would ask the owner about the duplicate.",
      ],
      hints: [
        "Check each column in turn, from the left. Then look for rows that look alike.",
        "Think about which problem would harm a citizen most, not which is easiest to spot.",
      ],
      model: [
        "Problems: row 2 impossible date (validity); rows 1 and 3 look like one person spelled two ways (uniqueness); rows 1 and 3 use KAM and KAMRUP for one place (consistency / standardisation); row 4 blank district (completeness); row 5 mobile too short (validity); rows 5 and 6 repeat an ID with different mobile and status (uniqueness and consistency); row 7 status 'X' is not on the code list (validity).",
        "Log: DQ-001, Beneficiary file, app_id: 'The ID S-105 appears twice with different status (A and P). Seen in 580 of 60,000 rows. High: a person may be paid or refused wrongly.' Fix owner: Scholarship portal team, with the Data Owner's rule on which record wins.",
        "Ask the owner: which record is correct when the same ID appears twice, and is the ID meant to be unique? Do any people legitimately have two applications? What is the rule for merging?",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Three hundred rows have a date of birth of 01-01-1900. Which dimension is most likely at fault?",
        options: ["Timeliness", "Validity or accuracy, since it is a placeholder, not a real date", "Uniqueness", "Completeness only"],
        answer: 1,
        why: "A default date typed in place of the real one passes a format check but is not true. It is an accuracy and validity problem, and often a sign that the field is mandatory but unknown.",
      },
      {
        q: "What is the difference between standardisation and harmonisation?",
        options: [
          "They mean the same thing",
          "Standardisation makes values in one dataset follow one rule; harmonisation makes datasets from different sources line up",
          "Standardisation is for people, harmonisation is for machines",
          "Harmonisation deletes duplicates",
        ],
        answer: 1,
        why: "Inside one dataset you standardise. Across datasets you harmonise, for example by using the same district codes.",
      },
      {
        q: "You discover many misspelled districts in the department's live portal. What should you do first?",
        options: [
          "Correct them in the live database",
          "Log the issue with counts and examples and tell the Data Owner; fix only your own working copy if you need clean data now",
          "Wait for the next audit",
          "Delete the records",
        ],
        answer: 1,
        why: "You never change live records. You record the evidence, route the fix to the people who can approve and make it, and work on a copy.",
      },
      {
        q: "Why should every entry in the issues log have a named fix owner and a date?",
        options: [
          "To assign blame",
          "Because issues with no one responsible and no date tend to stay open for ever",
          "The CDM requires a name for every field",
          "To make the log longer",
        ],
        answer: 1,
        why: "Accountability is what moves an issue from 'noticed' to 'fixed'.",
      },
      {
        q: "You checked 500 of 60,000 records and found 96% valid. How should you report it?",
        options: [
          "'The data is 96% valid'",
          "'96% valid in a sample of 500 records checked on [date]'",
          "Do not report it",
          "'The data is of high quality'",
        ],
        answer: 1,
        why: "Say it was a sample, how big and when. A sample result stated as a whole-dataset result will be quoted wrongly later.",
      },
    ),

    takeaways(
      "Quality is measurable: completeness, validity, uniqueness, consistency, accuracy and timeliness each have a simple test.",
      "Profile before you judge: counts of blanks, distinct values, ranges and repeats in each field tell you where to look.",
      "Standardise inside a dataset and harmonise across datasets, using the standards and code lists the CDM prescribes.",
      "Never edit live data. Clean a copy, write down your rules and log the source problem.",
      "Run an issues log with a named fix owner and a date on every row.",
      "Ask how the error got in. Prevention changes a form or a system, and your evidence is what persuades.",
    ),

    h2("references", "References and further reading"),
    refs(S.dama, S.mddsOverview, S.mddsDemographic, S.apiSetuStandards),
  ],
};
