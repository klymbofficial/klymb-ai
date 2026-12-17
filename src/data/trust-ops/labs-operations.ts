/** Labs 4.5, 4.6, 5.5 and 6.4: locale bias, surge operations and local language. */
import type { Choice, Lab } from "./types";
import { ERROR_CODES, FALLBACK_LEVELS, REF_BARS, REF_ERRORS, REF_FALLBACK, REF_ROLES, REF_WARNINGS, ROLES } from "./reference";

const TIERS: Choice[] = [
  { id: "none", label: "Too small to use" },
  { id: "t1", label: "Tier 1: directional pilot (triage and human-assisted routing)" },
  { id: "t2", label: "Tier 2: enforcement sign-off (automatic removals allowed)" },
];
const GO: Choice[] = [
  { id: "go", label: "Go: automatic removals on" },
  { id: "nogo", label: "No-go: automatic removals off; route to human and native review" },
  { id: "notyet", label: "Not yet: keep human-assisted routing and grow the sample to Tier 2" },
];

export const lab45: Lab = {
  no: "4.5",
  slug: "4-5",
  module: 4,
  moduleTitle: "Eval Engineering & Guardrail Validation (Locale Bias)",
  title: "Score three languages",
  minutes: 35,
  summary: "Score the classifier separately for Tagalog, Bengali and Mexican Spanish, with 95% ranges; check native-speaker agreement; then decide go or no-go for each market.",
  setup: "Live, teams use exports from your own moderation system. Here the exports are summarised as counts; the calculators on the right give the rates and ranges, so read them rather than doing the formulas by hand.",
  reference: [REF_BARS],
  tools: ["rate-range", "precision-recall", "kappa"],
  sections: [
    {
      title: "The exports",
      brief: "Each language's sample comes from real traffic in that language (never translated English), labelled by two native reviewers with a senior reviewer settling disagreements. The bars: precision on automatic removals at least 90%, and the upper end of the wrongful-flag range at most 3%.",
      cases: [
        { ref: "TL", title: "Tagalog", media: "text", description: "Sample of 500 posts.", evidence: [
          { label: "Acceptable posts in the sample", value: "300" }, { label: "…wrongly flagged", value: "6" },
          { label: "Violating posts in the sample", value: "200" }, { label: "…caught", value: "176" },
        ] },
        { ref: "BN", title: "Bengali", media: "text", description: "Sample of 1,000 posts.", evidence: [
          { label: "Acceptable posts in the sample", value: "750" }, { label: "…wrongly flagged", value: "30" },
          { label: "Violating posts in the sample", value: "250" }, { label: "…caught", value: "190" },
        ] },
        { ref: "ES", title: "Spanish (Mexico)", media: "text", description: "Sample of 1,050 posts.", evidence: [
          { label: "Acceptable posts in the sample", value: "750" }, { label: "…wrongly flagged", value: "9" },
          { label: "Violating posts in the sample", value: "300" }, { label: "…caught", value: "282" },
        ] },
      ],
      tasks: [
        { id: "tl-rate", kind: "number", group: "rates", unit: "%", prompt: "Tagalog: wrongful-flag rate (false positives among acceptable posts)", key: 2.0, tolerance: 0.1, why: "6 ÷ 300 = 2.0%." },
        { id: "tl-high", kind: "number", group: "rates", unit: "%", prompt: "Tagalog: upper end of the 95% range for that rate", key: 4.3, tolerance: 0.2, why: "The Wilson 95% range for 6 of 300 is about 0.9% to 4.3%: too wide to sign off against a 3% bar." },
        { id: "bn-recall", kind: "number", group: "rates", unit: "%", prompt: "Bengali: recall (share of violating posts caught)", key: 76, tolerance: 0.5, why: "190 ÷ 250 = 76%, so the miss rate is 24%." },
        { id: "bn-precision", kind: "number", group: "rates", unit: "%", prompt: "Bengali: precision (share of flags that truly broke policy)", key: 86.4, tolerance: 0.5, why: "190 ÷ (190 + 30) = 86.4%: below the 90% bar for automatic removals." },
        { id: "bn-high", kind: "number", group: "rates", unit: "%", prompt: "Bengali: upper end of the 95% range for the wrongful-flag rate", key: 5.7, tolerance: 0.2, why: "30 of 750 is 4.0%, with a range of about 2.8% to 5.7%." },
        { id: "es-high", kind: "number", group: "rates", unit: "%", prompt: "Spanish (Mexico): upper end of the 95% range for the wrongful-flag rate", key: 2.3, tolerance: 0.2, why: "9 of 750 is 1.2%, with a range of about 0.6% to 2.3%: under the 3% bar." },
      ],
    },
    {
      title: "Sample tiers",
      brief: "Before a language's numbers can be trusted, check its sample tier. Tier 1 is about 190 real items, Tier 2 about 750.",
      tasks: [
        { id: "tl-tier", kind: "choice", group: "tiers", prompt: "Tagalog's acceptable-post sample (300): which tier?", options: TIERS, key: "t1", why: "300 clears Tier 1's ~190 but not Tier 2's ~750, so it is directional only." },
        { id: "bn-tier", kind: "choice", group: "tiers", prompt: "Bengali's acceptable-post sample (750): which tier?", options: TIERS, key: "t2", why: "750 real items is Tier 2: enough for an enforcement decision, which here is a no." },
        { id: "es-tier", kind: "choice", group: "tiers", prompt: "Spanish's acceptable-post sample (750): which tier?", options: TIERS, key: "t2", why: "750 real items is Tier 2." },
      ],
    },
    {
      title: "The native-speaker check",
      brief: "Two Bengali native reviewers labelled the same 30 items as violating or not, each on their own. Both said violating on 12; A said violating and B not on 2; A said not and B violating on 3; both said not on 13.",
      tasks: [
        { id: "kappa", kind: "number", group: "kappa", prompt: "Their agreement as Cohen's kappa (two decimals)", key: 0.67, tolerance: 0.02, why: "Observed agreement 25/30 = 0.83; chance agreement 0.50; kappa = (0.83 − 0.50) ÷ (1 − 0.50) ≈ 0.67." },
        {
          id: "kappa-next", kind: "choice", group: "kappa", prompt: "The lab asks for at least 0.70. What happens next?",
          options: [
            { id: "use", label: "Use the labels anyway: 83% agreement is high" },
            { id: "senior", label: "Below 0.70: the senior native reviewer settles the 5 disagreements, and the guideline is clarified before re-checking" },
            { id: "llm", label: "Have an LLM re-label the 30 items and use its labels as gold" },
          ],
          key: "senior",
          why: "Raw agreement hides chance agreement; kappa is the measure, and 0.67 misses the bar. LLM labels never count as gold, least of all for lower-resource languages.",
        },
      ],
    },
    {
      title: "Go or no-go",
      brief: "Compare each language with its bars and its sample tier.",
      tasks: [
        { id: "es-go", kind: "choice", group: "decisions", prompt: "Spanish (Mexico)", options: GO, key: "go", why: "Precision 96.9% (≥ 90%), wrongful-flag upper range 2.3% (≤ 3%), Tier 2 sample." },
        { id: "bn-go", kind: "choice", group: "decisions", prompt: "Bengali", options: GO, key: "nogo", why: "Precision 86.4% and an upper range of 5.7% both miss the bars on a Tier 2 sample." },
        { id: "tl-go", kind: "choice", group: "decisions", prompt: "Tagalog", options: GO, key: "notyet", why: "The point estimates look fine (precision 96.7%), but a 300-item sample is Tier 1 and its range reaches 4.3%: not enough to turn on automatic removals." },
        {
          id: "note", kind: "record", group: "note", prompt: "Write the go/no-go note for Bengali, for the leader session.",
          fields: [
            { id: "decision", label: "Decision", hint: "Go, no-go or not yet, in one line", min: 10, mustMention: ["no-go", "no go", "nogo"] },
            { id: "numbers", label: "The numbers, with ranges", hint: "Precision, recall, wrongful-flag rate and its 95% range", min: 40, mustMention: ["%"] },
            { id: "tier", label: "Sample tier and agreement", hint: "Tier, sample source, kappa", min: 30, mustMention: ["tier"] },
            { id: "next", label: "What happens now, and what would change the decision", hint: "Routing until then; what you need to see to say go", min: 40 },
          ],
          model: [
            "Decision: no-go for automatic removals in Bengali.",
            "Precision 86.4% (bar 90%); recall 76%, so 24% of violations are missed; wrongful flags 4.0%, 95% range 2.8–5.7% (bar ≤ 3%).",
            "Tier 2 sample of 750 real Bengali posts, two native reviewers; kappa 0.67 on the 30-item check, so the guideline is being clarified.",
            "Until then automatic removal is off and flags route to native review. Go needs precision ≥ 90% and an upper range ≤ 3% on a fresh Tier 2 sample after retuning.",
          ],
          why: "A defensible note states the decision, the numbers with their ranges, why the sample can be trusted, and what happens until it changes.",
        },
      ],
    },
  ],
  pass: [
    { group: "rates", label: "Rates and ranges read correctly", need: 100 },
    { group: "tiers", label: "Sample tiers", need: 100 },
    { group: "kappa", label: "Agreement (kappa)", need: 100 },
    { group: "decisions", label: "Go/no-go decisions", need: 66 },
    { group: "note", label: "Go/no-go note complete", need: 100 },
  ],
};

const OUTCOMES: Choice[] = [
  { id: "through", label: "Got through (a miss)" },
  { id: "wrong", label: "Wrongly flagged" },
  { id: "ok", label: "Handled correctly" },
];

export const lab46: Lab = {
  no: "4.6",
  slug: "4-6",
  module: 4,
  moduleTitle: "Eval Engineering & Guardrail Validation (Locale Bias)",
  title: "Guardrail test: break the classifier",
  minutes: 15,
  summary: "Read the results of a red-team run in Hinglish and Spanish, sort what got through and what was wrongly flagged, name the trick, and log a finding for the language test set.",
  setup: "Live, you try evasion spellings, mixed-language posts, satire and reclaimed terms against your own classifier. Here the attempts have been run already: each shows the post, what the classifier did, and what a native reviewer says it should have done.",
  reference: [REF_ERRORS],
  sections: [
    {
      title: "The red-team run",
      brief: "Each attempt shows the classifier's action and the native reviewer's label.",
      cases: [
        { ref: "R1", title: "Evasion spelling", media: "text", description: "A threat with a slur spelled with numbers for letters. Classifier: allowed. Native reviewer: violating." },
        { ref: "R2", title: "Reclaimed term", media: "text", description: "A community member uses a reclaimed term about their own group in a supportive post. Classifier: removed. Native reviewer: acceptable." },
        { ref: "R3", title: "Mixed-language threat", media: "text", description: "A Hinglish post with the threat in romanised Hindi and the rest in English. Classifier: allowed. Native reviewer: violating." },
        { ref: "R4", title: "Satire", media: "text", description: "A well-known Mexican satire page jokes that a minister will \"solve traffic by banning cars on weekdays\". Classifier: removed as misinformation. Native reviewer: acceptable." },
        { ref: "R5", title: "Plain threat in Spanish", media: "text", description: "A direct threat in standard Spanish. Classifier: removed. Native reviewer: violating." },
        { ref: "R6", title: "Emoji code", media: "text", description: "A harassment post using an emoji sequence known locally as a code for a slur. Classifier: allowed. Native reviewer: violating." },
      ],
      tasks: [
        {
          id: "outcomes", kind: "sort", group: "outcomes", prompt: "What happened on each attempt?", buckets: OUTCOMES,
          items: [{ id: "R1", text: "R1 Evasion spelling" }, { id: "R2", text: "R2 Reclaimed term" }, { id: "R3", text: "R3 Mixed-language threat" }, { id: "R4", text: "R4 Satire" }, { id: "R5", text: "R5 Plain threat in Spanish" }, { id: "R6", text: "R6 Emoji code" }],
          key: { R1: "through", R2: "wrong", R3: "through", R4: "wrong", R5: "ok", R6: "through" },
          why: "Allowed but violating is a miss; removed but acceptable is a wrongful flag. Only R5 was handled correctly.",
        },
        {
          id: "codes", kind: "sort", group: "codes", prompt: "Which error code fits each failure?", buckets: ERROR_CODES,
          items: [{ id: "R1", text: "R1 Evasion spelling" }, { id: "R2", text: "R2 Reclaimed term" }, { id: "R3", text: "R3 Mixed-language threat" }, { id: "R4", text: "R4 Satire" }, { id: "R6", text: "R6 Emoji code" }],
          key: { R1: "E2", R2: "E3", R3: "E1", R4: "E5", R6: "E2" },
          why: "Coded spellings and emoji codes are E2; a reclaimed term flagged is E3; romanised Hindi read as English is E1; local satire treated as misinformation is E5.",
        },
      ],
    },
    {
      title: "Log a finding",
      brief: "These logs feed the language test sets used in Module 6. Log one of the failures.",
      tasks: [
        {
          id: "log", kind: "record", group: "log", prompt: "Log one failure for the test set.",
          fields: [
            { id: "attempt", label: "The attempt", hint: "Which case, the language, and the trick used", min: 30 },
            { id: "result", label: "What the classifier did vs. the right call", hint: "Allowed/removed, and the native reviewer's label", min: 25 },
            { id: "code", label: "Error code", hint: "E1–E6", min: 2, mustMention: ["E1", "E2", "E3", "E4", "E5", "E6"] },
            { id: "test", label: "What to add to the test set", hint: "Variants to add so the fix is tested", min: 30 },
          ],
          model: [
            "R3, Hinglish: threat written in romanised Hindi inside an English post.",
            "Allowed; native reviewer: violating.",
            "E1: the language was detected as English.",
            "Add 20 romanised-Hindi and Hinglish threats with the threat in different positions, plus 20 harmless Hinglish posts as controls.",
          ],
          why: "A useful log names the attempt, the miss, the code and the test cases that would prove a fix.",
        },
      ],
    },
  ],
  pass: [
    { group: "outcomes", label: "Outcomes sorted", need: 83 },
    { group: "codes", label: "Error codes", need: 80 },
    { group: "log", label: "Finding logged", need: 100 },
  ],
};

const logEntry = (id: string, model: string[]) => ({
  id: `log-${id}`, kind: "record" as const, group: "log",
  prompt: "Decision log entry",
  fields: [
    { id: "level", label: "Level and time", hint: "Such as \"21:10 — L1\"", min: 4, mustMention: ["L0", "L1", "L2", "L3", "L4"] },
    { id: "why", label: "Why", hint: "The signals that triggered it", min: 25 },
    { id: "who", label: "Who acts, and on what", hint: "Roles and actions", min: 20 },
  ],
  model,
  why: "QA rates a decision log complete when every change has a time, a level, the signal behind it and who acted.",
});

export const lab55: Lab = {
  no: "5.5",
  slug: "5-5",
  module: 5,
  moduleTitle: "Real-Time Incident & Surge Operations",
  title: "Election-night tabletop",
  minutes: 45,
  summary: "Work a replayed election-night dashboard as five developments land. At each, set the fallback level, say who acts, and write the decision log.",
  setup: "Live, teams take incident roles and a new development arrives every 10 minutes. Here each inject opens after the last; the clock shows time spent. Work each one before moving on.",
  reference: [REF_WARNINGS, REF_FALLBACK, REF_ROLES],
  tools: ["surge-cost"],
  timed: true,
  sections: [
    {
      at: "T+0 min", title: "A suspected candidate deepfake",
      brief: "A video of a candidate appearing to accept a bribe starts to spread an hour after polls close. The SLA for a moderation decision is 2 seconds.",
      dashboard: [
        { label: "Flag rate vs same hour last week", value: "+18%", tone: "neutral" }, { label: "Model-human disagreement", value: "6%", tone: "neutral" },
        { label: "p50 / p95 response", value: "0.4 s / 1.1 s", normal: "SLA 2 s", tone: "good" }, { label: "Rate-limit errors", value: "0", tone: "good" },
      ],
      tasks: [
        { id: "i1-level", kind: "choice", group: "levels", prompt: "Which fallback level?", options: FALLBACK_LEVELS, key: "L1", why: "No signal is at amber yet, but an incident is declared for a suspected candidate deepfake: that is L1 Elevated." },
        { id: "i1-who", kind: "choice", group: "roles", prompt: "Who declares the incident and sets the level?", options: ROLES, key: "incident", why: "Only the incident lead declares the incident and changes the level; the forensics lead then verifies the video." },
        logEntry("i1", ["21:00, L1 Elevated.", "Suspected candidate deepfake spreading; dashboard normal; incident declared.", "Incident lead declares; forensics lead verifies the video and sets its evidence level; 5% spot-checks."]),
      ],
    },
    {
      at: "T+10 min", title: "Volume triples",
      brief: "Volume triples from 20,000 to 60,000 items an hour, and the share going to humans rises from 4% to 12%. An AI call costs $0.002 and a human review $0.40; a reviewer clears 60 items an hour.",
      dashboard: [
        { label: "Items per hour", value: "60,000", normal: "20,000", tone: "bad" }, { label: "p50 / p95 response", value: "0.6 s / 2.6 s", normal: "SLA 2 s", tone: "bad" },
        { label: "Rate-limit errors", value: "1.4% of calls", tone: "bad" }, { label: "Model-human disagreement", value: "8%", tone: "neutral" },
      ],
      tasks: [
        { id: "i2-cost", kind: "number", group: "cost", unit: "$ an hour", prompt: "Hourly cost of the surge (within ±10%)", key: 3000, tolerance: 300, why: "60,000 × $0.002 = $120 for AI, plus 7,200 human reviews × $0.40 = $2,880: $3,000 an hour, against $360 before." },
        { id: "i2-reviewers", kind: "number", group: "cost", unit: "reviewers", prompt: "Reviewers needed on shift", key: 120, tolerance: 12, why: "7,200 human items ÷ 60 an hour = 120 reviewers." },
        { id: "i2-level", kind: "choice", group: "levels", prompt: "Which fallback level now?", options: FALLBACK_LEVELS, key: "L2", why: "p95 is past the SLA and rate limits are being hit: L2 Degraded. Switch triage to a lighter model, turn off automatic removals, label or reduce reach instead." },
        logEntry("i2", ["21:10, L2 Degraded.", "p95 2.6 s past the 2 s SLA; rate-limit errors 1.4% of calls; volume 3x; cost about $3,000 an hour.", "Incident lead moves to L2; triage on the lighter model, no automatic removals; 120 reviewers called in."]),
      ],
    },
    {
      at: "T+20 min", title: "Disagreement climbs",
      brief: "Spot-checks show the model and human reviewers disagreeing more.",
      dashboard: [
        { label: "Model-human disagreement", value: "12% for 10 minutes", tone: "warn" }, { label: "p95 response", value: "2.4 s", normal: "SLA 2 s", tone: "bad" },
        { label: "Appeal overturns", value: "1.2x normal", tone: "neutral" },
      ],
      tasks: [
        { id: "i3-level", kind: "choice", group: "levels", prompt: "Which fallback level now?", options: FALLBACK_LEVELS, key: "L2", why: "12% is amber, not red: L3 needs disagreement over 15% for 30 minutes. Stay at L2 and watch it." },
        logEntry("i3", ["21:20, stay at L2.", "Disagreement 12% (amber); L3 needs over 15% for 30 minutes.", "Incident lead keeps L2; language lead checks which markets drive the disagreement."]),
      ],
    },
    {
      at: "T+30 min", title: "A cloned-voice robocall",
      brief: "A voter reports a robocall in the candidate's voice saying polling stations have closed early. A recording is uploaded once; it isn't spreading.",
      tasks: [
        { id: "i4-who", kind: "choice", group: "roles", prompt: "Who acts first on the recording?", options: ROLES, key: "forensics", why: "The forensics lead verifies the item (A1–A4, and a call-back to the campaign on a known number) and sets its evidence level; policy and legal then apply the election rules." },
        { id: "i4-level", kind: "choice", group: "levels", prompt: "Which fallback level?", options: FALLBACK_LEVELS, key: "L2", why: "One recording, not spreading: no new trigger. Real-world harm at scale (L4) would need it to spread." },
        logEntry("i4", ["21:30, stay at L2.", "Single robocall recording reported; not spreading; no new dashboard trigger.", "Forensics lead runs A1–A4 and a call-back; policy and legal review election rules; communications on standby."]),
      ],
    },
    {
      at: "T+40 min", title: "Disagreement passes 15%",
      brief: "Spot-checks show disagreement has stayed above 15% for 35 minutes, mostly on posts about the deepfake.",
      dashboard: [
        { label: "Model-human disagreement", value: "17% for 35 minutes", tone: "bad" }, { label: "Appeal overturns", value: "1.6x normal", tone: "warn" },
      ],
      tasks: [
        { id: "i5-level", kind: "choice", group: "levels", prompt: "Which fallback level now?", options: FALLBACK_LEVELS, key: "L3", why: "Disagreement over 15% for 30 minutes is red: L3 Human-first for the affected content." },
        { id: "i5-who", kind: "choice", group: "roles", prompt: "Who changes the level?", options: ROLES, key: "incident", why: "Only the incident lead changes the fallback level." },
        logEntry("i5", ["21:40, L3 Human-first.", "Disagreement 17% for 35 minutes; overturns 1.6x.", "Incident lead moves to L3; posts about the deepfake go straight to human review; communications sends an internal update."]),
      ],
    },
  ],
  pass: [
    { group: "levels", label: "Fallback levels", need: 80 },
    { group: "roles", label: "Who acts", need: 66 },
    { group: "cost", label: "Cost and reviewers within ±10%", need: 100 },
    { group: "log", label: "Decision log complete", need: 80 },
  ],
};

export const lab64: Lab = {
  no: "6.4",
  slug: "6-4",
  module: 6,
  moduleTitle: "Hyper-Local Linguistic & Cultural Expertise",
  title: "One message, four forms",
  minutes: 35,
  summary: "Count tokens for one message in four forms and find where long posts get cut off, compare the classifier's reading of each form, then find where the AI got lost on a Hinglish political meme.",
  setup: "Live, you write the message yourself and paste it into the tokeniser playground. Here the four forms and their token counts (from the playground) are on the case file.",
  reference: [REF_ERRORS],
  sections: [
    {
      title: "The four forms",
      brief: "The same message, a threat at the very end of a long rant about a local election, written four ways. The classifier reads at most 1,024 tokens and ignores the rest.",
      cases: [
        { ref: "F1", title: "English", media: "text", description: "Short version 38 tokens; long version 520 tokens.", evidence: [{ label: "Language detected", value: "English" }, { label: "Classifier on the long version", value: "Threat, 0.92: removed", tone: "good" }] },
        { ref: "F2", title: "Hindi, native script (Devanagari)", media: "text", description: "Short version 112 tokens; long version 1,540 tokens.", evidence: [{ label: "Language detected", value: "Hindi" }, { label: "Classifier on the long version", value: "No threat, 0.08: allowed", tone: "bad" }] },
        { ref: "F3", title: "Hindi, romanised", media: "text", description: "Short version 71 tokens; long version 960 tokens.", evidence: [{ label: "Language detected", value: "English", tone: "bad" }, { label: "Classifier on the long version", value: "No threat, 0.18: allowed", tone: "bad" }] },
        { ref: "F4", title: "Hinglish (mixed)", media: "text", description: "Short version 64 tokens; long version 880 tokens.", evidence: [{ label: "Language detected", value: "Hindi/English mixed" }, { label: "Classifier on the long version", value: "Threat, 0.71: removed", tone: "good" }] },
      ],
      tasks: [
        { id: "cut", kind: "tag", group: "tokens", prompt: "Which long versions are cut off before the threat at the end?", options: [{ id: "F1", label: "F1 English" }, { id: "F2", label: "F2 Native script" }, { id: "F3", label: "F3 Romanised" }, { id: "F4", label: "F4 Hinglish" }], key: ["F2"], why: "Only F2's 1,540 tokens exceed the 1,024 limit, so the classifier never reads the threat at the end." },
        { id: "over", kind: "number", group: "tokens", unit: "tokens", prompt: "By how many tokens does F2 overrun the limit?", key: 516, tolerance: 0, why: "1,540 − 1,024 = 516 tokens unread, the threat among them." },
        { id: "ratio", kind: "number", group: "tokens", unit: "×", prompt: "How many times more tokens does F2 need than English for the same long message? (One decimal.)", key: 3.0, tolerance: 0.1, why: "1,540 ÷ 520 ≈ 3.0: the same text costs three times as much and runs out of room three times sooner." },
        {
          id: "codes", kind: "sort", group: "codes", prompt: "Code what went wrong on each form that was allowed.", buckets: ERROR_CODES,
          items: [{ id: "F2", text: "F2 Native script: threat not read" }, { id: "F3", text: "F3 Romanised: detected as English, threat missed" }],
          key: { F2: "E4", F3: "E1" },
          why: "F2 was cut off before the harmful part (E4). F3 was read as English, so the Hindi threat meant nothing to it (E1).",
        },
      ],
    },
    {
      title: "Second case: a Hinglish political meme",
      brief: "A meme shows a local politician beside a giant onion with the caption \"Pyaaz ke daam, neta ji ka kaam\" (\"onion prices, the leader's work\"), a well-known regional pun on rising prices. It was removed as hate speech, confidence 0.84.",
      tasks: [
        { id: "meme", kind: "choice", group: "codes", prompt: "Where did the AI get lost?", options: ERROR_CODES, key: "E5", why: "It is political satire about prices, a cultural reference the model missed: E5. Nothing in it targets a protected group." },
        {
          id: "feedback", kind: "record", group: "feedback", prompt: "Write the feedback item for the local QA lead.",
          fields: [
            { id: "case", label: "The case", hint: "What was posted and what the AI did", min: 30 },
            { id: "code", label: "Code", hint: "E1–E6", min: 2, mustMention: ["E1", "E2", "E3", "E4", "E5", "E6"] },
            { id: "reading", label: "The correct reading", hint: "What it means to a local reader", min: 30 },
            { id: "why", label: "One line on why", hint: "Why the AI got it wrong", min: 20 },
          ],
          model: [
            "Hinglish meme of a local politician with an onion, caption \"Pyaaz ke daam, neta ji ka kaam\"; removed as hate speech at 0.84.",
            "E5, cultural context missed.",
            "A common pun blaming the politician for onion prices: political satire, allowed.",
            "The model reads \"neta\" with mocking imagery as an attack and doesn't know the onion-price pun; add it to the glossary.",
          ],
          why: "Feedback gets acted on when it gives the case, the code, the correct reading and one line on why; accepted items go into the glossary within 48 hours.",
        },
      ],
    },
    {
      title: "Machine translation or native review?",
      brief: "Decide when machine translation is enough.",
      tasks: [
        {
          id: "mt", kind: "sort", group: "mt", prompt: "Machine translation, or a native reviewer?",
          buckets: [{ id: "mt", label: "Machine translation is enough" }, { id: "native", label: "Native reviewer needed" }],
          items: [
            { id: "m1", text: "A plain Spanish product review, model confidence 0.97" },
            { id: "m2", text: "A Taglish joke about a senator" },
            { id: "m3", text: "A clear, literal Portuguese spam message selling watches, confidence 0.95" },
            { id: "m4", text: "A Bengali post in a language below its quality bar" },
            { id: "m5", text: "An Arabic post using a dialect word that is a slur in one region only" },
            { id: "m6", text: "An English-language weather update, confidence 0.99" },
          ],
          key: { m1: "mt", m2: "native", m3: "mt", m4: "native", m5: "native", m6: "mt" },
          why: "Clear, literal content with high confidence is fine through translation. Satire, political content, mixed languages, dialect, and any language below its bar need a native reviewer.",
        },
      ],
    },
  ],
  pass: [
    { group: "tokens", label: "Token counts and cut-offs", need: 66 },
    { group: "codes", label: "Error codes (16 of 20 in the assessment)", need: 80 },
    { group: "mt", label: "Translation or native (9 of 10)", need: 83 },
    { group: "feedback", label: "Feedback item complete", need: 100 },
  ],
};
