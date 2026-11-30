import type { ClassifyVisual, CourseModule, FlowVisual } from "../types";
import { h2, h3, p, ul, ol, warn, example, table, code, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const PIPELINE: FlowVisual = {
  kind: "flow",
  stateTitle: "State of the data",
  steps: [
    { label: "Raw: keep it untouched", detail: "Save the extract exactly as received, with the date and source. Never edit it. Everything after this is repeatable from here.", state: { Rows: "60,000", Identifiers: "Names, phones", Changed: "No" }, tone: "neutral" },
    { label: "Reduce: drop what you do not need", detail: "Remove columns the question does not use, especially direct identifiers. Keep a member ID if you need to join.", state: { Rows: "60,000", Identifiers: "ID only", Changed: "Columns dropped" }, tone: "primary" },
    { label: "Fix types and formats", detail: "Parse dates, cast numbers, trim spaces, standardise case and codes. Fail loudly when a value will not parse.", state: { Rows: "60,000", Identifiers: "ID only", Changed: "Types fixed" }, tone: "primary" },
    { label: "Handle duplicates and missing values", detail: "Decide, with a rule you can state, what to do with repeats and blanks. Count what each rule affects.", state: { Rows: "59,420", Identifiers: "ID only", Changed: "580 repeats removed" }, tone: "primary" },
    { label: "Check outliers and impossible values", detail: "Investigate before deleting. An outlier may be an error, or the most important row in the data.", state: { Rows: "59,420", Identifiers: "ID only", Changed: "12 flagged" }, tone: "primary" },
    { label: "Join and derive", detail: "Join other tables on checked keys and add derived fields, such as month or age band. Check row counts after each join.", state: { Rows: "59,420", Identifiers: "ID only", Changed: "Joined and derived" }, tone: "primary" },
    { label: "Analysis-ready, with a record", detail: "Save the prepared table and the script that made it, with a note of every rule applied.", state: { Rows: "59,420", Identifiers: "ID only", Changed: "Documented" }, tone: "success" },
  ],
};

const WHAT_TO_DO: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "fix", label: "Fix in my copy" },
    { id: "flag", label: "Flag to the owner" },
    { id: "keep", label: "Keep and investigate" },
  ],
  items: [
    { text: "Dates stored as text in three different formats", bucket: "fix", why: "A formatting problem you can standardise in a working copy, with the rule documented." },
    { text: "The same order appears twice with identical values", bucket: "fix", why: "An exact duplicate in your extract can be removed in your copy. Log that it exists in the source." },
    { text: "The same order appears twice with different amounts", bucket: "flag", why: "You cannot tell which is right. Ask the owner, and do not guess." },
    { text: "One order of ₹9,00,000 when typical orders are under ₹5,000", bucket: "keep", why: "It may be a data-entry error or a genuine bulk order. Investigate it before deciding. Deleting it blindly could hide the most important sale." },
    { text: "A status code 'X' that is not on the code list", bucket: "flag", why: "You do not know what it means. Ask the owner, and exclude or label it explicitly in the meantime." },
    { text: "Trailing spaces and mixed case in city names", bucket: "fix", why: "A cosmetic fix with no change in meaning." },
  ],
};

export const m6: CourseModule = {
  slug: "preparing-data",
  number: 6,
  title: "Preparing and cleaning data for analysis",
  summary: "A repeatable way to turn a raw extract into an analysis-ready table: reduce, fix, check, join, and record every rule, with privacy built in.",
  minutes: 28,
  blocks: [
    h2("why", "Most of the time goes here, and most mistakes start here"),
    p("Analysts often spend most of their time preparing data. It is also where wrong answers are born: a duplicate removed without a rule, a blank filled with zero, an outlier deleted because it looked odd. Done carefully, preparation is repeatable, documented and small. Done carelessly, it quietly changes the answer."),
    p("A good rule is that **a colleague could re-run your preparation tomorrow, from the raw extract, and get the same table.**"),

    h2("pipeline", "A repeatable path"),
    visual(
      "From raw extract to analysis-ready table",
      "Press Start, or click a step. The panel shows how the data changes at each step.",
      PIPELINE,
      "Two things are constant: the raw file is never edited, and every rule that changes the data is written down with a count of what it affected.",
    ),
    ul(
      "**Keep raw, working and final data apart.** Raw is read-only. Working copies can be thrown away. Final is what you share.",
      "**Script it.** Use SQL, Python, R or a spreadsheet tool with recorded steps, rather than manual edits that cannot be repeated.",
      "**Count at every step.** If rows drop from 60,000 to 59,420, you should know why.",
    ),

    h2("privacy", "Build privacy in from the first step"),
    p("Preparation is the best moment to reduce risk, because you decide what the working copy holds."),
    ul(
      "**Drop direct identifiers early.** Names, phone numbers, emails and ID numbers are rarely needed for analysis. Keep only a key to join on.",
      "**Replace identifiers with a code** (pseudonymise) when you need to count people or link tables. The code is still personal data if the organisation can link it back, so keep the lookup table apart and protected.",
      "**Be careful with hashing.** Hashing a phone number does not anonymise it: anyone can hash every possible number and match them. Use a secret key or a lookup table, and ask your security team.",
      "**Generalise.** Use age bands instead of birth dates and districts instead of addresses where that answers the question.",
      "**Watch small groups.** A table cell with one or two people can identify them. Combine categories or suppress small cells in what you share.",
      "**Delete working copies** when the work is done, keeping the script and the aggregated results.",
    ),
    warn("'We removed the names' is a start, not a finish. If someone can still identify a person by combining fields, such as city, age and a rare condition, it is personal data and must be handled that way.", "Anonymisation is hard"),

    h2("types", "Types, formats and text"),
    code("python", "Typical clean-up with pandas", `import pandas as pd

df = pd.read_csv("orders_raw.csv", dtype={"member_id": "string"})

# parse dates; raise an error rather than guess
df["order_date"] = pd.to_datetime(df["order_date"], format="%Y-%m-%d", errors="raise")

# trim spaces and standardise case in text
df["city"] = df["city"].str.strip().str.title()

# map known variants to one code list
df["city"] = df["city"].replace({"Gauhati": "Guwahati", "Ghy": "Guwahati"})

# amounts must be numbers
df["amount"] = pd.to_numeric(df["amount"], errors="raise")

print(len(df))   # note the row count`, "Failing loudly with errors='raise' is a feature. A silent guess hides the problem."),
    table(
      ["Task", "Do", "Avoid"],
      [
        ["Dates", "One format (ISO 8601) and a real date type", "Text dates with the day and month ambiguous"],
        ["Codes", "Map variants to one code list; check for unknown codes", "Letting new codes pass silently"],
        ["Numbers", "Store as numbers; keep units in the column name", "Mixing '₹1,200' and '1200'"],
        ["Text", "Trim, standardise case, normalise spellings", "Using free text as a join key"],
        ["IDs", "Treat as text, keep leading zeros", "Letting a spreadsheet turn IDs into numbers or dates"],
      ],
    ),

    h2("duplicates", "Duplicates and missing values"),
    h3("Duplicates"),
    p("First decide **what makes a record the same**. An exact duplicate row is easy. Two rows with the same member ID but different amounts are not duplicates, they are a conflict, and you need to ask which is right."),
    ul(
      "**Count them** and see whether they cluster, for example from one system or one date.",
      "**Remove exact duplicates in your copy**, and log that the source has them.",
      "**Do not choose between conflicting rows silently.** Apply a rule the owner agrees, such as 'latest update wins'.",
    ),
    h3("Missing values"),
    p("A blank can mean *not asked*, *not given*, *not applicable* or *lost*. The right treatment depends on which."),
    table(
      ["Option", "When it fits", "The risk"],
      [
        ["Exclude the rows", "Few rows missing, and the reason is unrelated to the answer", "Bias if the missing rows differ from the rest"],
        ["Fill with a typical value (median or mode)", "A modelling step that needs complete data, with the fill documented", "Understates variation and hides the gap"],
        ["Keep as 'Unknown' and report it", "Reporting where the share missing is itself information", "Needs a clear note in the output"],
        ["Fix at the source", "The field should have been mandatory", "Needs the owner and takes time"],
      ],
    ),
    warn("Never fill blanks with zero unless zero is truly what a blank means. A zero in an average of order values pulls the average down and looks like data.", "Zero is a value"),

    h2("outliers", "Outliers: investigate, then decide"),
    p("An **outlier** is a value far from the rest. It may be an error, such as a misplaced decimal, or the most important event in your data. The rule is: **investigate first, then decide, and write the decision down.**"),
    visual(
      "Fix, flag or keep?",
      "Place each situation. After each answer you see why.",
      WHAT_TO_DO,
      "You can fix formatting yourself. You cannot decide what a conflicting or unknown value means. That is the owner's call.",
    ),
    example("A weekly sales chart shows one store at ten times the others. An analyst deletes it as an error. It was the new flagship store, correctly recorded. The next report 'finds' that sales fell by a third. Keeping the row and adding a note would have shown the truth.", "Deleting is a decision"),

    h2("joins", "Joining safely"),
    ol(
      "**Check the key** is unique on the side you expect it to be, with a count of distinct keys against rows.",
      "**Check the row count** before and after the join. It should change only in ways you can explain.",
      "**Check the match rate**: how many rows found a partner. A match rate of 70% is a finding.",
      "**Join on IDs, not on names or free text.**",
    ),
    code("sql", "A quick join check", `SELECT COUNT(*)                         AS order_rows,
       COUNT(m.member_id)               AS matched_to_member,
       COUNT(*) - COUNT(m.member_id)    AS unmatched
FROM orders o
LEFT JOIN members m ON m.member_id = o.member_id;`),

    h2("record", "Record what you did"),
    p("Keep a short **preparation log** alongside the script. It is the documentation Module 3 asked for."),
    table(
      ["Step", "Rule applied", "Rows affected", "Reason"],
      [
        ["Drop columns", "Removed name, phone, email", "n/a", "Not needed; reduces risk"],
        ["Dates", "Parsed as YYYY-MM-DD; none failed", "0 failed", "Standardisation"],
        ["Duplicates", "Removed exact duplicate rows", "580", "Source repeats; logged as DQ-014"],
        ["Conflicts", "Kept latest row per order ID, as agreed with owner", "36", "Owner decision, 14 Jan"],
        ["Outliers", "Kept; 12 flagged for review", "12", "Possible bulk orders"],
      ],
    ),

    exercise({
      title: "Prepare a messy extract",
      brief: "You receive orders.csv with these issues: names and phone numbers in the file; order_date in three formats; city has 'Delhi', 'delhi ', 'New Delhi'; amount has '₹1,200' and '1200'; 300 order IDs appear twice, 250 with identical rows and 50 with different amounts; one order is ₹12,00,000 when most are under ₹5,000; the task is to report monthly revenue by city.",
      tasks: [
        "List the preparation steps in order, with the rule for each.",
        "Say what you would ask the owner, and what you would flag.",
        "Say what the final table should keep and what it should not.",
      ],
      hints: [
        "Remember the first two steps: keep raw untouched, and reduce columns early.",
        "Think about which decisions are yours and which belong to the owner.",
      ],
      model: [
        "1. Save the raw file untouched. 2. Drop name and phone, keep order ID and member ID if needed. 3. Parse dates into one format and fail on anything that does not parse. 4. Standardise city: trim, title-case, map 'New Delhi' to the agreed code only if the code list says so. 5. Convert amount to a number by removing '₹' and commas. 6. Remove 250 identical duplicates in the working copy, and log it. 7. Hold the 50 conflicting rows aside. 8. Flag the ₹12,00,000 order. 9. Aggregate revenue by month and city, checking the total against finance.",
        "Ask the owner: which of the 50 conflicting rows is right, and what the rule is; whether 'New Delhi' and 'Delhi' are one city for reporting; whether the large order is genuine. Flag: duplicates in the source, and the date and amount formats in the source system.",
        "Keep: month, city, revenue, order count, with the preparation log and script. Do not keep names or phone numbers. Keep the raw file in its protected place only, and delete the working copies after the report.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "A colleague deletes a very large sale because it looks like an error. What should have happened first?",
        options: [
          "Nothing, outliers are always errors",
          "Investigate it with the owner, since it may be genuine, then decide and write the decision down",
          "Replace it with zero",
          "Hide it in a footnote",
        ],
        answer: 1,
        why: "Outliers can be errors or the most important rows. Investigate, then record the decision.",
      },
      {
        q: "Two rows share an order ID but have different amounts. What is the right treatment?",
        options: [
          "Keep the first one and move on",
          "Treat it as a conflict: ask the owner which is right, or apply an agreed rule such as 'latest wins', and record it",
          "Average the two amounts",
          "Delete both",
        ],
        answer: 1,
        why: "You cannot tell which is correct. Do not choose silently.",
      },
      {
        q: "Why is hashing phone numbers not enough to anonymise them?",
        options: [
          "Hashing is not allowed in SQL",
          "Anyone can hash every possible phone number and match the results, so the hash can be reversed by lookup",
          "Hashes are too long",
          "Phone numbers are not personal data",
        ],
        answer: 1,
        why: "Phone numbers come from a small space, so hashes can be matched. Use a secret key or a lookup table, and take advice.",
      },
      {
        q: "What should the raw extract's status be during your work?",
        options: [
          "Editable, so you can fix things fast",
          "Read-only and untouched, so everything is repeatable from it",
          "Deleted after the first step",
          "Shared with all colleagues",
        ],
        answer: 1,
        why: "Keeping raw untouched makes preparation repeatable and auditable.",
      },
      {
        q: "After a join, row count jumps from 60,000 to 95,000. What is the most likely cause?",
        options: [
          "The database added rows for free",
          "The key is not unique on one side, so rows were repeated: check the join key and row counts",
          "The query was too short",
          "The dates changed",
        ],
        answer: 1,
        why: "A jump in row count after a join usually means the key repeats on one side, which also risks double counting.",
      },
    ),

    takeaways(
      "Preparation should be repeatable: raw untouched, scripted steps, counts at each step and a log of every rule.",
      "Reduce first. Drop direct identifiers early, pseudonymise when you must link, generalise and watch small groups.",
      "Hashing is not anonymisation. Delete working copies when you finish.",
      "Fix formats yourself. Conflicts and unknown codes are the owner's decision.",
      "Investigate outliers before deciding, and write the decision down.",
      "Check key uniqueness, row counts and match rates for every join.",
    ),

    h2("references", "References and further reading"),
    refs(S.dama, S.postgresSql),
  ],
};
