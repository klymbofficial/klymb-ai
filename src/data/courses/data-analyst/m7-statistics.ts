import type { ClassifyVisual, CourseModule, DecisionVisual } from "../types";
import { h2, h3, p, ul, ol, tip, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const CAN_I_SAY_CAUSES: DecisionVisual = {
  kind: "decision",
  start: "random",
  nodes: {
    random: {
      question: "Were people assigned at random to the groups you are comparing (an experiment)?",
      options: [
        { label: "Yes", next: "size" },
        { label: "No, they chose or were selected", next: "confound" },
      ],
    },
    size: {
      question: "Was the sample size and the main measure set before the test, and did it run its planned length?",
      options: [
        { label: "Yes", next: "causal" },
        { label: "No", next: "weak" },
      ],
    },
    causal: {
      outcome: "You can say the change caused the difference, within the uncertainty",
      text: "Random assignment balances other factors on average. Report the size of the effect and the range it could plausibly lie in, not only 'significant'.",
      tone: "success",
    },
    weak: {
      outcome: "Treat the result as a lead, not a proof",
      text: "Stopping a test when it looks good, or switching the measure, makes false wins common. Repeat it properly.",
      tone: "danger",
    },
    confound: {
      question: "Could something else explain the gap, such as who chose to join, the time period or the store?",
      options: [
        { label: "Yes, or I can't rule it out", next: "assoc" },
        { label: "I have controlled for the main ones and still see it", next: "careful" },
      ],
    },
    assoc: {
      outcome: "Say 'is associated with', not 'causes'",
      text: "Report the pattern and name the alternative explanations. Suggest a test that could separate them.",
      tone: "primary",
    },
    careful: {
      outcome: "Say 'is associated with, after allowing for …', and be modest",
      text: "Adjusting for known factors helps but cannot remove unknown ones. State what you adjusted for and what you could not.",
      tone: "primary",
    },
  },
};

const CLAIMS: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "ok", label: "Supported" },
    { id: "over", label: "Overreach" },
  ],
  items: [
    { text: "\"Members spend 18% more than non-members, so the loyalty programme raises spending.\"", bucket: "over", why: "People who already shop a lot may be the ones who join. The gap may exist without the programme." },
    { text: "\"In a randomised email test, version B had a higher purchase rate (3.1% vs 2.6%), difference outside the margin of error.\"", bucket: "ok", why: "Random assignment, a stated measure and a stated margin: a supported claim." },
    { text: "\"Sales in the stores with new signage rose, so signage works.\"", bucket: "over", why: "Other things changed too: season, promotions, which stores got signage. Compare with similar stores and the same period last year." },
    { text: "\"2 of 4 customers in the pilot came back, a 50% repeat rate.\"", bucket: "over", why: "Four people is far too few. Report the counts and the uncertainty, or collect more." },
    { text: "\"Median basket value was ₹820 (n = 12,400 baskets), up from ₹790 last year.\"", bucket: "ok", why: "A clear measure, a sample size and a like-for-like comparison. It makes no causal claim." },
    { text: "\"Customers who complained were more likely to churn, so complaints cause churn.\"", bucket: "over", why: "Unhappy customers both complain and leave. A shared cause explains both, so complaints may be a symptom." },
  ],
};

export const m7: CourseModule = {
  slug: "statistics",
  number: 7,
  title: "Statistics and finding the signal",
  summary: "The core ideas an analyst needs to say something true: summaries, samples, comparisons, uncertainty, and the difference between 'associated with' and 'causes'.",
  minutes: 30,
  blocks: [
    h2("why", "The data does not speak for itself"),
    p("Numbers invite stories. A rise looks like success, a gap looks like a cause, a small sample looks like a trend. Statistics is the discipline of not fooling yourself. You do not need advanced mathematics for most business questions, but you do need a handful of ideas used carefully."),
    p("This module covers those ideas, using made-up retail examples."),

    h2("summaries", "Summaries: the middle and the spread"),
    p("A single number rarely describes a column. The **mean** adds everything up and divides. The **median** is the middle value when sorted. When a few values are very large, they disagree."),
    table(
      ["Ten orders", "Values (₹)", "Mean", "Median"],
      [
        ["Nine small and one bulk", "500 × 9, then 50,000", "5,450", "500"],
        ["All similar", "500 × 10", "500", "500"],
      ],
      "The bulk order drags the mean to ₹5,450. The median stays at ₹500 and describes the typical order.",
    ),
    ul(
      "**Report both** when the data is skewed, which is common for money, time and counts.",
      "**Describe spread**: the range, the percentiles (for example the 10th and 90th) or the standard deviation, which measures how far values typically sit from the mean.",
      "**Look at the shape** with a histogram before you trust a summary.",
    ),

    h2("sampling", "Samples and bias"),
    p("You rarely see everyone. A **sample** is the part you see, and the **population** is the whole you care about. A sample is useful if it is **representative**, and misleading if how it was chosen is related to the answer."),
    table(
      ["Bias", "What happens", "Example"],
      [
        ["Selection bias", "The people in your data chose, or were chosen, in a way that matters", "A survey sent only to app users says customers love the app"],
        ["Survivorship bias", "You see only those who survived a filter", "Studying only members who are still active hides why others left"],
        ["Non-response bias", "Those who answer differ from those who do not", "A satisfaction survey answered mainly by very happy and very angry customers"],
      ],
    ),
    p("Before you analyse, ask: **who is missing from this data, and why?**"),

    h2("compare", "Comparing groups"),
    p("Most business questions are comparisons: members against non-members, before against after, one store against another. A gap is the start of a question, not the answer."),
    example("Loyalty members spend 18% more than non-members. Does the programme cause it? Not necessarily. People who already shop often are the ones who sign up. The gap may have existed before the programme. A cleaner test compares members' spending **before and after joining**, against similar non-members over the same period.", "Self-selection"),
    h3("Simpson's paradox: when the total misleads"),
    p("Sometimes a group looks better overall and worse in every part. This happens when the groups are mixed in different proportions."),
    table(
      ["Email version", "Active customers", "Lapsed customers", "Overall"],
      [
        ["A", "81 of 87 (93%)", "192 of 263 (73%)", "273 of 350 (78%)"],
        ["B", "234 of 270 (87%)", "55 of 80 (69%)", "289 of 350 (83%)"],
      ],
      "Purchase rate for two email versions (made-up numbers). A wins in both groups, B wins overall.",
    ),
    p("Version A was sent mostly to lapsed customers, who are harder to win back. B went mostly to active customers, who are easy. The overall figure rewards B for getting an easier audience. **Compare like with like** by splitting the data by the factor that differs."),

    h2("cause", "Association and causation"),
    p("Two things moving together is **association**. **Causation** means a change in one produces a change in the other. The usual reasons an association is not causal are a **confounder** (a third factor drives both), **reverse causation** (the effect is really the cause) and **chance**."),
    visual(
      "Can I say it causes?",
      "Answer each question to reach what you may claim.",
      CAN_I_SAY_CAUSES,
      "Randomised experiments are the strongest tool, which is why A/B tests are so valued. Without one, be honest about what you cannot rule out.",
    ),
    visual(
      "Supported or overreach?",
      "Place each claim. After each answer you see why.",
      CLAIMS,
      "Notice that the supported claims state a measure, a size and a comparison, and make no claim they cannot back.",
    ),

    h2("uncertainty", "Uncertainty: how sure are we?"),
    p("Every measure from a sample has a margin of error. Report it, in plain words."),
    ul(
      "**A confidence interval** gives a range the true value plausibly lies in. *The repeat rate is about 31%, plausibly between 28% and 34%.*",
      "**A p-value** answers: *if there were really no difference, how often would chance alone produce a gap at least this large?* A small p-value (often below 0.05) says that would be rare. It does **not** say how big or important the difference is, and it is not the probability that the result is true.",
      "**Statistical and practical significance differ.** With a huge sample, a 0.1% difference can be 'significant' and worthless. Always ask whether the size matters to the decision.",
    ),
    warn("Test twenty things and one will look 'significant' by luck. If you check many segments, metrics or time periods, say so, and treat the best one as a lead to confirm, not a finding.", "The multiple-comparisons trap"),
    h3("A/B tests in six rules"),
    ol(
      "**Assign at random**, by a rule you do not control.",
      "**Choose one main measure in advance**.",
      "**Decide the sample size or duration in advance.** Do not stop when it looks good.",
      "**Run for whole cycles**, such as full weeks, to cover weekday patterns.",
      "**Check the groups were alike** at the start.",
      "**Report the effect size with its range**, and the cost of being wrong.",
    ),
    p("In A/B tests on people, remember that the data is personal data. Use the minimum, aggregate when you report, and make sure the use is covered by the notice people saw."),

    h2("small", "Small numbers, base rates and seasons"),
    ul(
      "**Small numbers swing wildly.** 2 of 4 is 50%, and so is 5,000 of 10,000, but only one deserves trust. Show the counts beside the percentage.",
      "**Base rates matter.** A 'doubling' from 0.1% to 0.2% is a tiny change in absolute terms.",
      "**Compare like with like in time.** December against November tells you about Diwali. Compare December with last December.",
      "**Beware of regression to the mean.** A store that had an unusually bad month will probably look better next month with or without your intervention.",
    ),
    tip("Write each finding as: **what we measured, how many, compared with what, how big the difference is, and what we cannot say.**"),

    exercise({
      title: "Review an analysis",
      brief: "A colleague reports: \"Customers who use our app spend ₹2,100 a month on average, against ₹1,400 for those who do not. So pushing the app will raise spending by 50%.\" The data covers 30,000 customers over six months. App users tend to be younger and live in cities.",
      tasks: [
        "Say what the data shows and what it does not.",
        "List three alternative explanations.",
        "Propose a better analysis or a test, and rewrite the claim more carefully.",
      ],
      hints: [
        "Who chooses to use the app?",
        "Use words such as 'associated with' unless you have an experiment.",
      ],
      model: [
        "It shows app users spend more on average. It does not show the app causes it: users chose the app, and they differ from non-users.",
        "(1) Heavy shoppers adopt the app, so spending came first. (2) App users are younger and urban, and those groups spend more anyway. (3) A promotion or season affected users and non-users differently. Also: the mean may be pulled up by a few very large spenders, so check the median.",
        "Compare similar customers (same city, age band and previous spending), or compare each user's spending before and after first using the app against similar non-users. Best: a randomised test of an in-store prompt to download the app. Revised claim: *App users spend about ₹700 a month more than non-users. Part of this is likely because heavier shoppers adopt the app. A test is needed to know how much the app itself adds.*",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Nine orders are ₹500 and one is ₹50,000. Which summary best describes a typical order?",
        options: ["The mean, ₹5,450", "The median, ₹500", "The maximum", "The sum"],
        answer: 1,
        why: "The bulk order drags the mean far above anything typical. The median is robust to it.",
      },
      {
        q: "Version A beats B in every customer group but B wins overall. What explains this?",
        options: [
          "A calculation error",
          "The groups are mixed in different proportions (Simpson's paradox), so compare within groups",
          "Random chance only",
          "The sample is too large",
        ],
        answer: 1,
        why: "B went mostly to an easier audience. Splitting by the factor that differs compares like with like.",
      },
      {
        q: "What does a p-value of 0.03 tell you?",
        options: [
          "There is a 97% chance the result is true",
          "If there were really no difference, a gap this large would arise by chance about 3% of the time; it says nothing about how big or important the gap is",
          "The effect is large",
          "The test was run correctly",
        ],
        answer: 1,
        why: "A p-value is about how surprising the data would be if there were no difference. It is not the probability that your finding is true, and it says nothing about size.",
      },
      {
        q: "You test 20 customer segments and one shows a 'significant' result at the 0.05 level. What should you conclude?",
        options: [
          "That segment is definitely different",
          "It may be a chance result from many tests: treat it as a lead and confirm it separately",
          "The other 19 are wrong",
          "The test is invalid in principle",
        ],
        answer: 1,
        why: "With many comparisons, some will look significant by luck. Say how many you tried and confirm the interesting one.",
      },
      {
        q: "Members spend more than non-members. Which statement is best?",
        options: [
          "The programme raises spending",
          "Members spend more than non-members; this may be partly because heavier shoppers join, so we need a before-and-after or experimental comparison",
          "Non-members are worse customers",
          "Nothing can be said",
        ],
        answer: 1,
        why: "State the association and the alternative explanation, and suggest a way to separate them.",
      },
    ),

    takeaways(
      "Report the median as well as the mean when data is skewed, and describe spread and shape.",
      "Ask who is missing from the data, and why. Selection and survivorship bias are everywhere.",
      "A gap between groups starts a question. Compare like with like, and watch for mixed proportions.",
      "Association is not causation. Without random assignment, say 'is associated with' and name the alternatives.",
      "Report the size of an effect and its range. A p-value is not the chance you are right.",
      "Beware of many comparisons, small numbers and seasonal effects. State what you cannot say.",
    ),

    h2("references", "References and further reading"),
    refs(S.openIntro, S.dama),
  ],
};
