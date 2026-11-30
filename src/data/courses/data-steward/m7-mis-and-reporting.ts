import type { ClassifyVisual, CompareVisual, CourseModule } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, example, table, code, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const WHICH_FORM: CompareVisual = {
  kind: "compare",
  options: [
    { id: "table", label: "A table", summary: "Rows and columns of figures" },
    { id: "chart", label: "A chart", summary: "A picture of a trend or comparison" },
    { id: "text", label: "A short written note", summary: "Three to five plain sentences" },
  ],
  dimensions: [
    { label: "Good for", values: { table: "Exact figures people will look up", chart: "Seeing change over time or differences at a glance", text: "Saying what it means and what is needed" } },
    { label: "Weak at", values: { table: "Showing a trend", chart: "Exact values and small differences", text: "Detail" } },
    { label: "Typical reader", values: { table: "Analyst, auditor", chart: "Senior officer glancing at a page", text: "Busy decision-maker" } },
  ],
  situations: [
    { label: "The CDM vertical lead has two minutes before a meeting and wants to know if the department is on track", best: "text", why: "She needs a verdict and the one thing to act on. A short note, with a table or chart behind it for questions." },
    { label: "Showing that open data-quality issues have fallen over six months", best: "chart", why: "A trend over time is exactly what a simple line or bar chart shows." },
  ],
};

const AUDIENCES: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "lead", label: "CDM vertical lead" },
    { id: "dept", label: "Department / DDO" },
    { id: "team", label: "Your own working file" },
  ],
  items: [
    { text: "Every open action with an owner, a date and status", bucket: "team", why: "The detailed tracker is your working tool. Others see a summary of it." },
    { text: "One page: progress against targets, three blockers, two requests for help", bucket: "lead", why: "Leaders need the verdict, the blockers and what they can do." },
    { text: "A list of the department's own datasets with what is confirmed and what is still missing", bucket: "dept", why: "The department needs to know what to fix and who owes what." },
    { text: "Raw counts from each quality check, with the formulas used", bucket: "team", why: "Your working evidence: you keep it to answer questions and repeat the check." },
    { text: "A before-and-after quality score for the department's three main datasets", bucket: "dept", why: "A department wants to see its own progress and its own issues." },
    { text: "A comparison of how far each assigned department has got", bucket: "lead", why: "Across-department comparison is for the CDM's management picture." },
  ],
};

export const m7: CourseModule = {
  slug: "mis-and-reporting",
  number: 7,
  title: "MIS, dashboards and reporting",
  summary: "How to collect information from departments, track progress with a few honest measures, and write status reports and briefs that people read and act on.",
  minutes: 28,
  blocks: [
    h2("why", "If it is not reported, it did not happen"),
    p("A steward spends weeks with departments. Unless that work becomes numbers, a short story and a request for help, nobody above can see it, and nobody can help you. Reporting is how the CDM leadership learns what is moving and what is stuck."),
    p("Your ToR names the outputs: *governance dashboards, presentations, action trackers, status reports, management briefs.* They share a skill: take a lot of detail and say the few things that matter, accurately."),
    note("**MIS** stands for Management Information System: the routine collection of information from the field, checked, summarised and sent upward so that managers can decide. In your job it means the trackers and reports you build and keep, usually in a spreadsheet at first."),

    h2("collect", "Collecting information from departments"),
    p("Reports are only as good as what comes in. Three habits protect you."),
    ol(
      "**Use a template and send it with an example.** Departments fill in what they are asked in the shape they are asked. A blank email gets a bundle of attachments.",
      "**Fix the date and the format.** *By Friday 5 pm, in this Excel sheet, one row per dataset.*",
      "**Check before you accept.** Count the rows. Check required fields. Look for obvious errors such as a date in the wrong year. Reply with corrections, not complaints.",
    ),
    p("Keep a **single master file** per department. Name versions clearly and never overwrite last month's file. When two versions exist, the report will not match either."),
    code("text", "A reply that gets the right data back", `Dear Mr Bora,

Thank you for the sheet. I have checked it, and three things need your eye:
1. Rows 4 and 9 have no owner named.
2. Row 12 gives the update frequency as 'when needed'. Could you pick monthly,
   quarterly, yearly or one-off?
3. The pension payment file (mentioned in your note) is not on the list. Please add it.

If you can send it back by Thursday I will include it in Friday's report.

Regards,`),

    h2("measures", "A few measures that matter"),
    p("A dashboard with thirty numbers tells nobody anything. Choose a handful that show whether the department is moving along the path from Module 2 onwards. These are examples. Your CDM lead will set the ones that count."),
    table(
      ["Question", "Measure", "How you get it"],
      [
        ["Do we know what exists?", "Datasets in the inventory; share confirmed by owners", "Your inventory"],
        ["Can people find it?", "Datasets with a catalogue entry live; entries reviewed in last 6 months", "Catalogue and review dates"],
        ["Can we trust it?", "Quality scores for priority datasets; open issues, with how many are old", "Profiling and issues log"],
        ["Is it labelled?", "Datasets classified; personal-data datasets flagged", "Inventory"],
        ["Is sharing under control?", "Requests received, decided, average days taken; rejections with reasons", "Sharing register"],
        ["Are people on board?", "Meetings, workshops and attendance; actions overdue", "Engagement log and tracker"],
      ],
    ),
    h3("Measures that mislead"),
    ul(
      "**Counting activity, not results.** *Fifteen meetings held* says little. *Eight datasets now live in the catalogue* says more.",
      "**Averages that hide the bad ones.** An average of three days may hide one request waiting for forty.",
      "**Percentages of small numbers.** *Up from 1 to 3 is a 200% rise.* Say the numbers.",
      "**False precision.** 92.37% from a sample of 50 is not that precise. Say *about 90%, from a sample of 50*.",
    ),
    warn("Do not tidy a number to please someone. If a department is behind, the report says so, calmly and with the reason. A steward who is caught softening figures loses the trust that the whole job depends on.", "Report what is true"),

    h2("tracker", "Dashboards and trackers"),
    p("A **tracker** is a working list: one row per item, with owner, date and status. A **dashboard** is the summary of trackers on one page. You will build both in a spreadsheet unless the CDM gives you a tool."),
    table(
      ["Department", "Datasets listed", "Confirmed by owner", "Catalogue live", "Issues open (high)", "Requests pending", "Status"],
      [
        ["Rural Services", "14", "9", "3", "6 (2)", "2", "Amber"],
        ["Education", "22", "20", "11", "9 (1)", "0", "Green"],
        ["Public Works", "7", "2", "0", "1 (0)", "1", "Red"],
      ],
      "A made-up dashboard row set. A coloured status tells you where to look, but always explain the colour in a line.",
    ),
    h3("Colour status: use it, with rules"),
    p("Red, amber and green are quick, but they invite argument unless you define them in advance. Write the rule once and apply it to everyone."),
    table(
      ["Status", "Rule (example)"],
      [
        ["Green", "On or ahead of plan; no overdue high-priority action"],
        ["Amber", "Behind plan by less than two weeks, or one overdue high-priority action"],
        ["Red", "Behind plan by two weeks or more, or blocked and needs a decision"],
      ],
    ),

    h2("write", "Writing reports people read"),
    h3("The status report"),
    p("One page, same shape every time, so a reader knows where to look."),
    ol(
      "**One-line verdict:** *Rural Services is on track for the review; Public Works is blocked.*",
      "**Numbers:** the few measures, with last period's alongside.",
      "**Done this period:** three to five items, in outcomes.",
      "**Blockers:** each with who can unblock it and by when.",
      "**Asks:** what you need from the reader.",
      "**Next period:** three things you will do.",
    ),
    code("text", "A status note, as it could be written", `Status, Rural Services, week ending 24 Jan: AMBER

Verdict: On track for the 20 Feb review if the IT system list arrives by 1 Feb.

Numbers (last week in brackets):
- Datasets listed 14 (11); confirmed by owners 9 (6); catalogue live 3 (1)
- Open quality issues 6 (4), of which 2 high

Done: pension payment file added; workshop held for 7 staff; first three catalogue entries live.

Blocker: IT system list, owed by Mr Bora since 20 Jan. Nodal Officer reminded on 27 Jan.

Ask: please raise the IT list at Thursday's review meeting.

Next: confirm owners for 5 datasets; start quality profiling of scholarship data.`),
    h3("The management brief"),
    p("A brief answers one question for a decision-maker. Put the answer first and the reasons after. A good brief fits on one page."),
    ul(
      "**Question and recommendation** in the first two lines.",
      "**Three reasons**, each with one figure.",
      "**Risks** and what you need decided, by when.",
      "Detail goes in an annexure the reader can skip.",
    ),
    visual(
      "Table, chart or note?",
      "Compare the three forms, then pick the situation to see which fits.",
      WHICH_FORM,
      "Most good reports use all three: a verdict in words, a chart for the trend and a table for the figures.",
    ),
    visual(
      "Who gets what?",
      "Place each item in the report where it belongs.",
      AUDIENCES,
      "Detail stays in your working files. Departments see their own. Leaders see the summary and the asks.",
    ),
    tip("Read your report once as if you were the person receiving it, with ninety seconds. If you cannot find the verdict and the ask, rewrite the first three lines."),

    h2("tools", "Practical habits in a spreadsheet"),
    ul(
      "**One row per item, one fact per column.** No merged cells, no colours as data.",
      "**Drop-down lists** for status, classification and owner, so entries are consistent.",
      "**A 'last updated' date** on every sheet.",
      "**Keep original data on one tab and calculations on another.** Never type over a figure that others rely on.",
      "**Pivot tables** to count datasets by department or issues by dimension, without retyping.",
      "**Save versions** with a date. Never overwrite.",
    ),
    example("Two stewards report the same department's datasets. One counts 14, the other 17. The difference is three datasets that exist both on paper and in Excel. The fix is not an argument: it is a one-line rule in the inventory, *the same data in two formats is one dataset with two locations.*", "Agree the counting rule"),

    exercise({
      title: "Write a status note",
      brief: "You have this week's raw numbers for the (fictional) Public Works Department. Datasets listed: 7 (last week 7). Confirmed by owners: 2 (2). Catalogue live: 0 (0). Open quality issues: 1, low (1, low). Requests pending: 1, received 20 days ago. Meetings: you asked the Nodal Officer for a meeting three times; one meeting, on the 12th, ended with the Chief Engineer's PA saying the engineers were on site duty. The CDM review is in three weeks.",
      tasks: [
        "Give the status colour with your reason, using the example rules in this module.",
        "Write the one-line verdict.",
        "State the blocker and the ask.",
        "Say what you would not write in the report.",
      ],
      hints: [
        "Numbers have not moved for a week. What does that tell the reader?",
        "Keep the facts and leave out the guesses about people's motives.",
      ],
      model: [
        "Red: nothing has moved in a week, the department is blocked on access to the owners and a request is 20 days old. The review is in three weeks.",
        "Verdict: *Public Works is blocked and will not be ready for the review without access to its Data Owners.*",
        "Blocker: no meeting with Data Owners since the 12th, because staff are on site duty. Ask: please speak to the department's Nodal Officer or DDO about a one-hour slot with the Chief Engineer's office this week, and I will bring the filled entries to review.",
        "Do not write that the department is uncooperative, or guess at why. Do not leave out the 20-day-old request, and do not call it amber to avoid a conversation.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Which is a better measure of progress?",
        options: [
          "Fifteen meetings held",
          "Eight datasets now live in the catalogue, up from three",
          "A busy calendar",
          "Sixty emails sent",
        ],
        answer: 1,
        why: "Count results, not activity. A reader learns more from outputs that exist than from effort expended.",
      },
      {
        q: "You checked 50 records and 46 were valid. How should you write it?",
        options: [
          "'92.00% valid'",
          "'About 90% valid, from a sample of 50 records checked on 20 January'",
          "'The data is excellent'",
          "Omit it",
        ],
        answer: 1,
        why: "Say what you did and how big the sample was. False precision misleads.",
      },
      {
        q: "A department is behind, and a senior officer asks you to show it as amber. What do you do?",
        options: [
          "Show amber to keep the peace",
          "Apply the agreed rule, report the status the rule gives and explain it calmly",
          "Leave the department out",
          "Show green, since improvement is expected",
        ],
        answer: 1,
        why: "A status follows the rule you agreed, not a request. Credibility is the basis of your role.",
      },
      {
        q: "Where should the verdict of a status report appear?",
        options: ["At the end", "In the first line", "In an annexure", "Only if asked"],
        answer: 1,
        why: "The busy reader needs the answer first. Put the verdict and the ask at the top.",
      },
      {
        q: "Why keep one master file per department and never overwrite old versions?",
        options: [
          "To save disk space",
          "So reports match, changes can be traced and nothing is lost",
          "Because Excel requires it",
          "It is not important",
        ],
        answer: 1,
        why: "Multiple versions cause conflicting numbers. A single, dated, versioned master keeps your reports reliable.",
      },
    ),

    takeaways(
      "Collect with a template, a date and an example. Check before you accept, and reply with corrections, not complaints.",
      "Choose a handful of measures that follow the path from inventory to sharing. Count results, not activity.",
      "Define status colours by rule, then apply the rule to everyone.",
      "Status reports are one page: verdict, numbers, done, blockers, asks, next. Put the verdict first.",
      "Report what is true. Never tidy a number. Say when you checked a sample.",
      "Keep detail in your working files, a department's own picture with the department, and the summary with leaders.",
    ),

    h2("references", "References and further reading"),
    refs(S.dama, S.ndap),
  ],
};
