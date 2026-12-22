/**
 * The outlines of the three healthcare courses, shown on the Upskill page's
 * "Preview course" (components/company/learn/CourseOutlinePage). The text is
 * that of their 30-day outline PDFs (16 Dec), without the parts about lesson
 * quizzes and dashboards: the lessons aren't built, so nothing here promises them.
 */
import type { CourseOutline } from "@/data/company-outlines";

export const HEALTHCARE_OUTLINES: Record<string, CourseOutline> = {
  "ai-medical-coding-billing": {
    intro: "In 30 days, use AI to suggest codes with the evidence behind each one, catch documentation gaps and billing errors before claims go out, and audit the results, without exposing patient data.",
    facts: [["30", "days"], ["6", "modules"], ["1 hour", "a day"], ["None", "programming"]],
    who: "Medical coders, CDI and coding QA staff, charge-entry and billing specialists, and team leads.",
    prereq: "Medical terminology, anatomy, and working ICD-10-CM and CPT knowledge. CPC or CCS helps.",
    tools: "An AI chat tool your company allows, and the code books or encoder your team already uses.",
    outcomes: [
      "Use AI safely, with every code linked to the note",
      "Assign accurate ICD-10-CM, CPT and HCPCS codes",
      "Level E/M visits and find the HCCs the note supports",
      "Write compliant queries for documentation gaps",
      "Catch billing errors before claims go out",
      "Audit AI-assisted coding and plan a safe rollout",
    ],
    modules: [
      {
        label: "D1–5", title: "AI and medical coding: working safely",
        text: "Learn what AI coding tools can and cannot do, why the coder stays accountable for every code, and how to use AI without exposing patient data.",
        lessons: [
          { title: "Where AI fits in coding", text: "Computer-assisted coding, AI code suggestions and autonomous coding. What each does well, where each fails, and why the coder of record stays accountable." },
          { title: "How AI gets codes wrong", text: "Invented or deleted codes, outdated code sets, codes the note does not support and missed specificity. Why the yearly code updates matter." },
          { title: "HIPAA, PHI and coding tools", text: "The 18 identifiers in a chart, minimum necessary, BAAs, and approved versus public tools. De-identifying a chart before it reaches AI." },
          { title: "Prompting with clinical notes", text: "Asking AI to quote the sentence behind every code, list what the note is missing, and say “not documented” instead of guessing." },
          { title: "Evidence before codes", text: "Linking each code to the exact words in the note, and a review routine that stops unsupported codes before they reach a claim." },
        ],
      },
      {
        label: "D6–10", title: "Diagnosis coding with ICD-10-CM",
        text: "Code diagnoses to the full specificity the note supports, follow the official guidelines, and use AI to catch what a busy coder misses.",
        lessons: [
          { title: "ICD-10-CM structure and conventions", text: "Code structure, 7th characters and the placeholder X, Excludes1 and Excludes2, and “code first” and “use additional code” notes." },
          { title: "Specificity, laterality and combination codes", text: "What the note must say for a specific code, when payers reject unspecified codes, and how AI spots the missing detail." },
          { title: "Outpatient diagnosis rules", text: "The first-listed diagnosis, coding symptoms instead of “probable” or “rule out” diagnoses, Z codes and chronic conditions." },
          { title: "Inpatient diagnoses and MS-DRGs", text: "Principal and secondary diagnoses, CCs and MCCs, the inpatient rule for uncertain diagnoses, and ICD-10-PCS in brief." },
          { title: "Risk adjustment and HCCs", text: "How HCCs shape Medicare Advantage payment, the V28 model, MEAT evidence for each condition, and RADV audit risk." },
        ],
      },
      {
        label: "D11–15", title: "Procedure coding: CPT, HCPCS and modifiers",
        text: "Code procedures and visits correctly, apply the modifiers payers check first, and catch bundling and unit errors before the claim goes out.",
        lessons: [
          { title: "CPT and HCPCS basics", text: "CPT Categories I, II and III, HCPCS Level II for drugs and supplies, units, and when an unlisted code is right." },
          { title: "E/M levelling", text: "Office visits by medical decision making or total time. Problems, data and risk, and why two of the three elements set the level." },
          { title: "Modifiers that payers check", text: "25, 59 and the X modifiers, 26 and TC, RT and LT, 50, 51, 76 and 77. When each is right, and when it is misuse." },
          { title: "NCCI edits and MUEs", text: "Procedure-to-procedure bundling edits, modifier indicators 0 and 1, and MUE limits on units per day." },
          { title: "Surgery and the global period", text: "0, 10 and 90-day global packages, and modifiers 24, 57, 58, 78 and 79 for work inside the global period." },
        ],
      },
      {
        label: "D16–20", title: "Documentation and CDI with AI",
        text: "Spot documentation gaps before coding, ask providers compliant questions, and help them document what they actually did.",
        lessons: [
          { title: "What good documentation looks like", text: "What a note needs for an accurate code: acuity, specificity, cause, linkage and status. Common gaps by specialty." },
          { title: "Compliant provider queries", text: "When to query, non-leading questions, multiple-choice options that include “clinically undetermined”, and the AHIMA and ACDIS query guidelines." },
          { title: "AI-drafted queries and summaries", text: "AI-drafted queries and chart summaries, and the line between helping a provider document and putting words in their mouth." },
          { title: "Medical necessity", text: "Matching diagnoses to procedures, LCDs and NCDs, frequency limits, and Advance Beneficiary Notices (ABNs)." },
          { title: "Provider feedback and education", text: "Turning coding findings into short, specific feedback, and tracking whether documentation improves." },
        ],
      },
      {
        label: "D21–25", title: "Billing accuracy and charge integrity",
        text: "Get every documented service onto a clean claim: capture the charges, scrub errors before submission, and fix coding-related denials at the source.",
        lessons: [
          { title: "Charge capture and reconciliation", text: "Superbills, charge entry, the chargemaster for facilities, charge lag, and finding charges that never made it to a claim." },
          { title: "From codes to a clean claim", text: "CMS-1500 and UB-04, place of service, revenue codes, type of bill, NPIs, units and diagnosis pointers." },
          { title: "Claim scrubbing with AI", text: "Rule-based edits and AI checks: invalid codes, age and sex edits, diagnosis-procedure mismatches and frequency limits." },
          { title: "Coding-related denials", text: "Denials for bundling, modifiers, medical necessity and invalid codes. Reading the CARC, then choosing a corrected claim or an appeal." },
          { title: "Billing compliance", text: "Duplicate billing, upcoding, unbundling, split or shared and incident-to visits, and returning overpayments within 60 days." },
        ],
      },
      {
        label: "D26–28", title: "Quality, audit and rollout",
        text: "Measure coding accuracy, choose AI tools on evidence, and roll out AI-assisted coding in a way auditors and compliance will accept.",
        lessons: [
          { title: "Coding audits and accuracy", text: "Sampling charts, accuracy by code and by claim, the common 95% target, and productivity measured without losing quality." },
          { title: "Choosing and governing AI coding tools", text: "Testing a tool on your own charts, evidence links, code-set updates, BAAs, audit trails, and who signs off on each code." },
          { title: "Rolling out AI-assisted coding", text: "A pilot with baseline accuracy and speed, a target, weekly QA samples, a stop rule, and bringing coders along." },
        ],
      },
    ],
    capstone: { title: "Run a coding quality review", text: "Bring all six modules together on one made-up specialty batch, and show that AI-assisted coding can be accurate and compliant." },
  },
  "ai-rcm-claims": {
    intro: "In 30 days, use AI to read claims data, sort and prevent denials, draft appeals that cite the chart and the policy, and find underpayments, without exposing patient data.",
    facts: [["30", "days"], ["6", "modules"], ["1 hour", "a day"], ["None", "programming"]],
    who: "Billing, A/R and denial specialists, RCM analysts and team leads.",
    prereq: "US medical billing basics (claims, CPT, ICD-10, EOBs) and everyday Excel.",
    tools: "An AI chat tool your company allows, such as ChatGPT, Claude or Gemini, and Excel or Sheets.",
    outcomes: [
      "Use AI with patient data safely: approved tools and the minimum data needed",
      "Read claims, remits and adjustment codes, and turn exports into clean KPIs",
      "Classify and prioritise denials, and trace each one to its root cause",
      "Draft appeals that cite the chart and the payer policy, with nothing invented",
      "Find underpayments against contracts and plan A/R follow-up",
      "Plan and measure an AI pilot compliance will approve",
    ],
    modules: [
      {
        label: "D1–5", title: "AI and the revenue cycle: working safely",
        text: "See where money leaks in the revenue cycle, what AI can and cannot do about it, and how to use it without exposing patient data.",
        lessons: [
          { title: "The revenue cycle, end to end", text: "Registration, eligibility and prior authorisation; coding and charge capture; claims, payments, denials and A/R. Where money leaks at each stage." },
          { title: "What AI can and cannot do in RCM", text: "Generative AI, prediction models and rule-based automation, and where each fits. Why AI can be confidently wrong about codes and payer rules." },
          { title: "HIPAA, PHI and AI tools", text: "The 18 identifiers, minimum necessary, BAAs, and approved versus public tools. De-identifying data before it reaches AI." },
          { title: "Prompting for RCM work", text: "Role, context, task and format. Giving AI the claim and the policy, asking for sources, and allowing “I don't know”." },
          { title: "Checking AI output", text: "Verification habits: match every line to its source, recheck codes and amounts, and sign off before anything is used." },
        ],
      },
      {
        label: "D6–10", title: "Reading and analysing claims data",
        text: "Read claims and remittances like a payer does, clean messy exports, and turn them into the numbers leaders ask for.",
        lessons: [
          { title: "Anatomy of a claim", text: "CMS-1500 and UB-04 fields, the 837 file, ICD-10, CPT and HCPCS, modifiers and place of service. What payers check first." },
          { title: "Remits and adjustment codes", text: "The 835 file and EOBs. CARC and RARC codes, and group codes CO, PR, OA and PI. What each one means for the next step." },
          { title: "Cleaning claims data with AI", text: "Using AI to write spreadsheet formulas and pivot tables. Duplicates, dates and payer names that are spelled five ways." },
          { title: "RCM metrics that matter", text: "Clean claim rate, denial rate, first-pass resolution, days in A/R, A/R over 90 days, net collection rate and cost to collect." },
          { title: "Asking questions of your data", text: "Using AI to describe, compare and trend a table, read a chart, and explain a change. Always checking its maths." },
        ],
      },
      {
        label: "D11–15", title: "Denial management with AI",
        text: "Sort denials quickly, work the ones that matter first, and fix the causes so the same denials stop coming back.",
        lessons: [
          { title: "Denial categories and root causes", text: "Eligibility, authorisation, coding, medical necessity, duplicates, bundling and timely filing. Preventable versus not." },
          { title: "Triage and work queues", text: "Ranking by dollar value, appeal deadline, chance of success and payer. Building a worklist the team trusts." },
          { title: "Finding patterns", text: "Trends by payer, CPT code, provider and location. Pareto analysis, and telling a real spike from noise." },
          { title: "Fixing problems at the source", text: "Feeding findings back to front desk, coding and charge entry. Writing claim-scrubber rules that stop repeat denials." },
          { title: "Predicting denials before submission", text: "How denial-risk scores work, what drives them, false alarms, and how to judge a vendor's model." },
        ],
      },
      {
        label: "D16–20", title: "Appeals and payer communication",
        text: "Find the policy that decides a claim, write appeals that win on facts, and learn from every outcome.",
        lessons: [
          { title: "Reading payer policies with AI", text: "Medical policies, LCDs and NCDs, and provider manuals. Asking AI to find the exact clause, with the page number." },
          { title: "Drafting appeal letters", text: "Structure, evidence from the chart and the policy, tone, appeal levels and deadlines." },
          { title: "Corrected claim, appeal or write-off?", text: "Choosing the right next action, reconsideration versus appeal, and knowing when to stop." },
          { title: "Payer calls and portals", text: "Call scripts for claim status, and turning call transcripts into clear, structured A/R notes." },
          { title: "Learning from appeal outcomes", text: "An appeal log, overturn rates by payer and reason, and updating templates with what wins." },
        ],
      },
      {
        label: "D21–25", title: "Underpayments, A/R and forecasting",
        text: "Check every payment against the contract, work A/R where the money is, and give leaders a forecast they can plan with.",
        lessons: [
          { title: "Contracts and expected payment", text: "Fee schedules, percent of Medicare, case rates and carve-outs. Calculating what each claim should have paid." },
          { title: "Finding underpayments", text: "Comparing paid with expected, setting a variance threshold, and spotting patterns by payer and code." },
          { title: "Working A/R where the money is", text: "Aging buckets, priority by value and timely-filing risk, follow-up cadence, and AI summaries of account history." },
          { title: "Patient balances", text: "Patient responsibility, cost estimates and the No Surprises Act, payment plans, and clear, respectful messages." },
          { title: "Forecasting and reporting to leaders", text: "Simple cash forecasts, explaining a variance, and a one-page update a client will read." },
        ],
      },
      {
        label: "D26–28", title: "Automation, compliance and rollout",
        text: "Decide what to automate, keep every AI-assisted step compliant and auditable, and prove the impact with a pilot.",
        lessons: [
          { title: "Automating repeat RCM work", text: "Eligibility checks, claim status, payment posting and worklists. Where AI, automation and people each fit." },
          { title: "Compliance, audit and quality", text: "HIPAA logging, BAAs, False Claims Act risk, never upcoding, audit trails and weekly QA sampling." },
          { title: "Measuring impact and rolling out", text: "Baselines, pilots, KPIs such as denial rate and hours saved, SOPs, and bringing the team along." },
        ],
      },
    ],
    capstone: { title: "Build a denial and underpayment recovery plan", text: "Bring all six modules together on one made-up clinic, and show how much money can be recovered and prevented, safely." },
  },
  "ai-healthcare-analytics": {
    intro: "In 30 days, use AI to read A/R and productivity reports, spot real trends from noise, plan staff for the work ahead, and write reports leaders act on, without exposing patient data.",
    facts: [["30", "days"], ["6", "modules"], ["1 hour", "a day"], ["None", "programming"]],
    who: "Operations managers, team leads, MIS and reporting analysts, and workforce planners in billing, RCM and coding teams.",
    prereq: "Excel basics (sort, filter, simple formulas) and how a claim moves from charge to payment.",
    tools: "An AI chat tool your company allows, and Excel or Google Sheets.",
    outcomes: [
      "Use AI on reports safely, and check every number it gives",
      "Track the revenue cycle KPIs that leaders watch",
      "Measure productivity and quality fairly, by role",
      "Tell a real trend from normal ups and downs",
      "Forecast work volume and plan staff to meet it",
      "Build reports and dashboards that lead to action",
    ],
    modules: [
      {
        label: "D1–5", title: "AI and healthcare data: working safely",
        text: "Learn where AI helps with operational reports, how to keep patient data out of the wrong tools, and how to check every number AI gives you.",
        lessons: [
          { title: "Where AI fits in operations", text: "Summarising reports, explaining numbers, writing formulas and drafting commentary. Where AI helps, and where a person must decide." },
          { title: "HIPAA and report data", text: "Which reports hold PHI, minimum necessary, BAAs, and how to strip a report to totals before it reaches a public AI tool." },
          { title: "Prompting with reports", text: "Giving AI the definitions, date range and question. Asking it to show its working and to say when the data cannot answer." },
          { title: "How AI gets numbers wrong", text: "Wrong sums, invented figures, mixed-up columns and averages of averages. Checking AI's numbers against the sheet in two minutes." },
          { title: "Clean data before analysis", text: "Duplicates, blank rows, text dates, mixed payer names and totals hidden in the data. Fixing them in Excel, with AI writing the formulas." },
        ],
      },
      {
        label: "D6–10", title: "Revenue cycle KPIs that leaders watch",
        text: "Calculate the measures that show whether the revenue cycle is healthy, and explain what moved them.",
        lessons: [
          { title: "The KPIs that matter", text: "Days in A/R, clean claim rate, first-pass yield, denial rate, net collection rate and cost to collect. HFMA definitions, and why one definition matters." },
          { title: "A/R aging", text: "Aging buckets, A/R over 90 days, credit balances, and aging by payer. What a healthy aging curve looks like." },
          { title: "Pivot tables with AI help", text: "Pivot tables, filters and calculated fields. Asking AI how to build the view you need, step by step." },
          { title: "Payer and denial trends", text: "Denial rate by payer, reason and team. Payer mix and how it changes the KPIs." },
          { title: "Explaining what moved a KPI", text: "Breaking a change into volume, mix and rate. Writing a short, true explanation with AI's help." },
        ],
      },
      {
        label: "D11–15", title: "Productivity and staffing",
        text: "Measure work fairly across roles, balance speed with quality, and work out how many people the work needs.",
        lessons: [
          { title: "Measuring productivity", text: "Units per hour by role: claims worked, charts coded, calls made, payments posted. Productive hours and why they differ from hours paid." },
          { title: "Quality alongside speed", text: "Accuracy and error rates per person, rework, and why a target on speed alone backfires." },
          { title: "Setting fair standards", text: "Baselines from your own data, ranges instead of single numbers, and adjusting for work mix and difficulty." },
          { title: "Capacity planning", text: "Volume, productivity and productive hours give the staff you need. Planning for leave, training and backlog." },
          { title: "Backlog and work queues", text: "Inflow against outflow, backlog age, and when to move people between queues." },
        ],
      },
      {
        label: "D16–20", title: "Trends, causes and forecasting",
        text: "Tell a real change from normal ups and downs, find the cause, and forecast the work ahead.",
        lessons: [
          { title: "Reading trends", text: "Trend, seasonality and one-off spikes. Week-on-week against the same week last year, and moving averages." },
          { title: "Signal or noise?", text: "Control charts, normal variation and the rules that show a real shift. Why one bad week is not a trend." },
          { title: "Finding the cause", text: "Pareto charts, the 5 whys and drilling down by payer, team and reason. Using AI to suggest causes you then test." },
          { title: "Forecasting volume", text: "Forecasting with Excel's Forecast Sheet or a simple trend, range rather than one number, and checking the forecast later." },
          { title: "Spotting unusual numbers", text: "Outliers and sudden changes by payer, provider or person. Using AI to flag them and a person to judge them." },
        ],
      },
      {
        label: "D21–25", title: "Reports and dashboards that lead to action",
        text: "Turn analysis into short reports and dashboards that leaders read, trust and act on.",
        lessons: [
          { title: "One-page dashboards", text: "Choosing 6 to 8 measures, targets and red-amber-green status, and the order a reader looks." },
          { title: "Charts that tell the truth", text: "Line, bar and table, zero baselines, scales and labels. Charts that mislead and how to fix them." },
          { title: "Weekly reports with AI", text: "A fixed structure: what changed, why, and what we will do. AI drafts it, you check every number." },
          { title: "Client and leadership reviews", text: "Service levels, monthly business reviews, and bringing bad news with a plan." },
          { title: "Repeatable reports", text: "Templates, named ranges and Power Query in Excel to refresh a report each month without rebuilding it." },
        ],
      },
      {
        label: "D26–28", title: "Improving operations with AI",
        text: "Decide what to work first, find where AI can save time, and prove that a change worked.",
        lessons: [
          { title: "Working the right accounts first", text: "Prioritising work by value, age, filing limits and the chance of payment. Simple scoring in Excel." },
          { title: "Where AI and automation fit", text: "Finding repetitive, rule-based steps in a process. Time studies, and the time AI could save." },
          { title: "Proving a change worked", text: "A pilot with a baseline, a target, a comparison group and a stop rule. Reporting the result honestly." },
        ],
      },
    ],
    capstone: { title: "Run a monthly operations review", text: "Bring all six modules together on one made-up billing team, and show what is working, what is not and what to do next." },
  },
};
