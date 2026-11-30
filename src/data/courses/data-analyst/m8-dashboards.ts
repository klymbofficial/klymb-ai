import type { ClassifyVisual, CompareVisual, CourseModule } from "../types";
import { h2, h3, p, ul, ol, tip, warn, example, table, code, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const WHICH_CHART: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "trend", label: "Line chart" },
    { id: "compare", label: "Bar chart" },
    { id: "dist", label: "Histogram" },
    { id: "rel", label: "Scatter plot" },
  ],
  items: [
    { text: "How did monthly revenue change over the last two years?", bucket: "trend", why: "Change over time is what a line chart shows best." },
    { text: "Which city has the most active members?", bucket: "compare", why: "Comparing categories by size is the job of a bar chart, sorted so the order is clear." },
    { text: "How are order values spread: are most small, with a few huge ones?", bucket: "dist", why: "A histogram shows the shape of a distribution." },
    { text: "Do stores with more staff hours have higher sales?", bucket: "rel", why: "A relationship between two numbers is a scatter plot, one point per store." },
    { text: "How does footfall in each of five stores compare this month?", bucket: "compare", why: "Five categories compared: bars." },
    { text: "How did the number of daily orders move around the festival week?", bucket: "trend", why: "A short time series is a line." },
  ],
};

const FORMS: CompareVisual = {
  kind: "compare",
  options: [
    { id: "dash", label: "A live dashboard", summary: "Interactive, always up to date" },
    { id: "brief", label: "A one-page brief", summary: "A headline, three charts and a recommendation" },
    { id: "deck", label: "A slide deck", summary: "A guided story for a meeting" },
  ],
  dimensions: [
    { label: "Best for", values: { dash: "Repeated questions that people ask on their own", brief: "A single decision for busy readers", deck: "Persuading a group and handling questions live" } },
    { label: "Risk", values: { dash: "Numbers nobody explains; stale or unowned dashboards; wide access to data", brief: "Becomes outdated and forwarded without context", deck: "Over-long, reads like a data dump" } },
    { label: "Needs", values: { dash: "A named owner, definitions, refresh schedule and access rules", brief: "A clear recommendation and the caveats", deck: "A storyline and a reason for each slide" } },
  ],
  situations: [
    { label: "The regional head asks the same sales-by-store question every Monday", best: "dash", why: "A repeated question suits a dashboard, as long as it has an owner and clear definitions." },
    { label: "The CEO has two minutes before deciding whether to extend a pilot", best: "brief", why: "One decision, one page: the headline, the evidence and the caveat." },
  ],
};

export const m8: CourseModule = {
  slug: "dashboards",
  number: 8,
  title: "Dashboards and telling the story",
  summary: "How to choose the right chart, write a headline that says something, build dashboards people trust and share results without leaking data.",
  minutes: 28,
  blocks: [
    h2("why", "An analysis that is not understood did not happen"),
    p("You can do everything right in Modules 5 to 7 and still fail if the reader misreads your chart, never opens your dashboard, or acts on a number nobody explained. Communication is part of the analysis, and so is judging what is safe to show."),
    p("This module covers three skills: choosing and drawing the right chart, structuring a message, and building and sharing dashboards responsibly."),

    h2("question", "Start from the question and the reader"),
    ol(
      "**Who is reading, and what decision are they making?** A regional head and an analyst need different views of the same data.",
      "**What is the one thing they should take away?** If you cannot say it in a sentence, you are not ready to draw it.",
      "**What would change their mind?** Show that evidence, not everything you found.",
    ),
    visual(
      "A dashboard, a brief or a deck?",
      "Compare the three, then pick a situation to check your answer.",
      FORMS,
      "Choose the form from the reader's situation. Many analyses are best as a one-page brief with a dashboard behind it for questions.",
    ),

    h2("chart", "Choosing the chart"),
    table(
      ["The question", "Use", "Tips"],
      [
        ["How does it change over time?", "Line chart", "Time on the horizontal axis; mark events; compare like periods"],
        ["How do categories compare?", "Bar chart", "Sort by size; start the axis at zero; label directly"],
        ["How is it spread?", "Histogram or box plot", "Choose the bin width; show the median"],
        ["How are two numbers related?", "Scatter plot", "One point per unit; add a trend line cautiously"],
        ["What is the share of a whole?", "Stacked bar or a simple pie", "A pie works only for a few slices that differ clearly"],
        ["What are the exact values?", "A table", "Align numbers to the right; use consistent decimals"],
      ],
    ),
    visual(
      "Which chart?",
      "Place each question with the chart that answers it best.",
      WHICH_CHART,
      "When in doubt, a sorted bar chart or a line chart answers most business questions clearly.",
    ),
    h3("Rules that avoid misleading readers"),
    ul(
      "**Start bar charts at zero.** A truncated bar exaggerates differences. A line chart may use a narrower range if you say so.",
      "**Label what you plot**: title with the finding, axis labels with units, a source and a date.",
      "**Use colour with a purpose.** One colour for the data, one to highlight. Do not rely on red against green, which many people cannot tell apart.",
      "**Avoid decoration**: 3D effects, heavy gridlines and clutter hide the data.",
      "**Show the uncertainty.** An error bar or a note on sample size tells the reader how far to trust a gap.",
      "**Do not compare unlike periods.** Show the same period last year.",
    ),
    example("A bar chart shows sales at ₹98 lakh and ₹100 lakh. The axis starts at ₹96 lakh, so one bar looks twice as tall. Readers conclude one store is far ahead. Starting at zero shows a 2% difference.", "A truncated axis"),

    h2("story", "A message that says something"),
    p("A good title states the finding. *Revenue by month* describes a chart. *Revenue fell 9% in March, almost all in two stores* tells the reader what to look at."),
    ol(
      "**Headline**: the answer, in one sentence.",
      "**Evidence**: two or three charts or numbers that support it.",
      "**Caveat**: what the data cannot tell you and how sure you are.",
      "**Recommendation**: what to do, who decides and by when.",
    ),
    code("text", "A one-page brief, as it could be written", `Headline: March revenue fell 9%, almost all of it in the Pune and Nagpur stores.

Evidence
- Revenue was ₹4.1 crore against ₹4.5 crore in February; the same fall is not seen last March.
- The drop in Pune and Nagpur (about ₹0.35 crore) explains 88% of it.
- Footfall in both fell 14% after a road closure began on 4 March.

Caveats
- Data to 28 March; the last three days are provisional.
- We cannot tell whether the closure or the new competitor opened nearby caused the fall.

Recommendation
- Run a two-week delivery offer in the two stores and compare with Surat, a similar store.
- Operations to confirm the road reopening date by Friday.`, "Notice that the caveat is as clear as the headline."),
    tip("Read your headline aloud to someone who has not seen the data. If they cannot repeat it, rewrite it."),

    h2("dash", "Building a dashboard people can trust"),
    p("A dashboard is a standing promise: *these numbers are right, current and mean what they say.* Keep the promise with a few habits."),
    table(
      ["Habit", "Why"],
      [
        ["A named owner and a refresh schedule on the page", "Readers know who to ask and how fresh it is"],
        ["Definitions beside each measure, taken from the glossary", "'Active member' means one thing everywhere"],
        ["Few measures, grouped by question", "Ten that matter beat forty that do not"],
        ["Show the source and the date", "People can check and cite"],
        ["Test against a trusted figure", "Finance's revenue and yours should match, or you should know why"],
        ["Retire what nobody uses", "Old dashboards with wrong numbers cause the most harm"],
      ],
    ),

    h2("safe", "Showing data safely"),
    p("A dashboard is one of the easiest ways to expose data, because it is open to many people and often copied. Think about it as a release of data, using the questions from Module 1."),
    ul(
      "**Aggregate where you can.** Counts, totals and rates by group answer most business questions without individuals.",
      "**Do not show personal data on a dashboard** unless there is a clear, approved need, such as a customer service view, and then with access limited to the people who need it.",
      "**Watch small groups.** A cell showing one person in a small postcode can identify them. Combine categories or hide counts below a set threshold, such as fewer than five, if your organisation has one.",
      "**Control who can open it.** Link sharing, public links and exports are common leaks. Use the tool's roles, and where available row-level security, so users see only their region.",
      "**Check the export button.** If a viewer can download the underlying rows, the dashboard is a data extract.",
      "**Be careful with screenshots and slides.** They get forwarded without the access rules.",
      "**Tell vendors only what they need.** A partner dashboard should have its own limited dataset, not a view of the full one.",
    ),
    warn("If a chart can be used to work out who someone is, such as a disability pension count of one in a named village, it is personal data and needs the same care as a list of names.", "Small numbers identify people"),

    h3("A pre-publication checklist"),
    ol(
      "Does the headline say what the data shows, and can the numbers back it?",
      "Do the totals match a trusted source?",
      "Are the definitions, source, date and owner on the page?",
      "Is any individual identifiable, directly or through small groups?",
      "Who can open it, and can they export the data?",
      "Has someone other than you looked at it?",
    ),

    exercise({
      title: "Critique and rebuild",
      brief: "A colleague's dashboard has these features: a pie chart with fourteen slices of city sales; a bar chart of two stores with the axis starting at ₹96 lakh; a title 'Sales'; a table of the top fifty customers with names and phone numbers; a public link anyone can open; no owner or date shown.",
      tasks: [
        "List the problems in order of seriousness.",
        "Say what you would replace each with.",
        "Write a headline for the page, assuming Pune and Nagpur drove a 9% fall.",
      ],
      hints: [
        "Start with the item that could harm people.",
        "Think about chart choice, honesty of the axis, and the story.",
      ],
      model: [
        "Most serious: a public link and a table of customer names and phone numbers: a personal data exposure. Then a misleading truncated axis. Then a fourteen-slice pie that cannot be read. Then a vague title and no owner or date.",
        "Replace the table with aggregates (top cities by revenue), or move customer lists to a restricted view for the people who need them. Restrict access with roles, and disable public links and exports. Redraw the bars from zero. Replace the pie with a sorted bar chart of cities, highlighting two. Add owner, refresh time, source and definitions.",
        "*Revenue fell 9% in March, almost all of it in Pune and Nagpur.*",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Which chart best shows how monthly revenue changed over two years?",
        options: ["A pie chart", "A line chart", "A scatter plot of names", "A table of 24 rows only"],
        answer: 1,
        why: "Change over time is what a line chart shows best.",
      },
      {
        q: "Why should bar charts start at zero?",
        options: [
          "Software requires it",
          "Bars encode value by length, so a truncated axis exaggerates differences",
          "Zero looks neutral",
          "Lines cannot use zero",
        ],
        answer: 1,
        why: "A shortened bar makes a small difference look large. Honest axes protect the reader.",
      },
      {
        q: "A dashboard shows a table of customers with phone numbers and has a public link. What should you do?",
        options: [
          "Nothing, it is useful",
          "Treat it as a data exposure: remove the personal data or restrict access to those who need it, disable public links and exports, and tell the owner and security team",
          "Hide the link",
          "Change the colours",
        ],
        answer: 1,
        why: "Personal data on an open dashboard is a likely personal data breach. Contain it and escalate.",
      },
      {
        q: "A dashboard shows disability pensions per village, and one village has a count of 1. What is the concern?",
        options: [
          "The chart is too small",
          "A small group can identify an individual, so the count may be personal data",
          "Counts must be even",
          "Villages should not be shown",
        ],
        answer: 1,
        why: "Small cells can identify people. Combine categories or suppress small counts, following your organisation's rule.",
      },
      {
        q: "Which title is best for a chart?",
        options: [
          "Revenue by month",
          "Revenue fell 9% in March, almost all in two stores",
          "Chart 3",
          "Sales data",
        ],
        answer: 1,
        why: "A good title states the finding so the reader knows what to look at.",
      },
    ),

    takeaways(
      "Start from the reader and the decision. Say your finding in one sentence before you draw anything.",
      "Choose the chart by the question: lines for time, sorted bars for comparison, histograms for spread, scatter plots for relationships.",
      "Keep charts honest: bars from zero, labelled axes, source and date, comparable periods, uncertainty shown.",
      "Structure a message as headline, evidence, caveat and recommendation.",
      "A dashboard is a promise: owner, refresh schedule, definitions, tested numbers, few measures.",
      "A dashboard is also a release of data. Aggregate, watch small groups, restrict access, check exports and public links.",
    ),

    h2("references", "References and further reading"),
    refs(S.dataVizBook, S.dama),
  ],
};
