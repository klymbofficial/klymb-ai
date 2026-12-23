/**
 * What each company-only course (data/company-courses) covers, for its outline
 * page in the workspace (user, 22 Dec: every card opens an outline, as
 * Forward Deployed Engineer's does). An outline only: none of these courses
 * has lessons yet, so nothing here gives a length unless one was decided.
 */
import { HEALTHCARE_OUTLINES } from "@/data/company-outlines-healthcare";

export interface CourseOutline {
  intro: string;
  /** "At a glance": value, then what it counts. */
  facts: [string, string][];
  who: string;
  prereq: string;
  tools: string;
  outcomes: string[];
  modules: { label: string; title: string; text: string; lessons: { title: string; text: string }[] }[];
  capstone: { title: string; text: string };
}

const OUTLINES: Record<string, CourseOutline> = {
  "ai-in-governance": {
    intro: "Set up clear rules, owners and checks for the AI your organisation uses, so it stays useful, fair and accountable.",
    facts: [["5", "modules"], ["20", "lessons"], ["1", "capstone"], ["None", "programming"]],
    who: "Leaders, policy, risk, compliance, legal and IT teams in companies and public services.",
    prereq: "None. Knowing how your organisation approves new tools helps.",
    tools: "A document editor, a spreadsheet and an AI chat tool your company allows.",
    outcomes: ["List and rank the AI your organisation uses", "Name who owns each AI decision", "Assess risk before a system goes live", "Write an AI policy people can follow", "Monitor AI and respond when it goes wrong"],
    modules: [
      { label: "1", title: "How organisations use AI", text: "See where AI already makes or shapes decisions, and why it needs oversight.", lessons: [
        { title: "AI in companies and public services", text: "Screening, service desks, fraud checks, forecasting and document work." },
        { title: "What can go wrong", text: "Errors, bias, privacy loss, poor explanations and over-reliance." },
        { title: "Governance in plain words", text: "Policies, roles, controls and evidence, and how they fit together." },
        { title: "Your AI inventory", text: "Record each system, its purpose, owner, data and the people it affects." },
      ] },
      { label: "2", title: "Principles, laws and standards", text: "Know the main frameworks and what they ask of you.", lessons: [
        { title: "Responsible AI principles", text: "Fairness, transparency, accountability, safety and human oversight." },
        { title: "Frameworks to build on", text: "NIST AI Risk Management Framework and ISO/IEC 42001." },
        { title: "Risk-based regulation", text: "How the EU AI Act sorts systems by risk, and who it can reach." },
        { title: "Data protection", text: "Consent, purpose and retention, with India's DPDP Act as the example." },
      ] },
      { label: "3", title: "Assessing risk", text: "Decide how much checking each AI system needs before it is used.", lessons: [
        { title: "Rating risk", text: "Likelihood, impact and who is affected." },
        { title: "Impact assessments", text: "The questions to answer before a system goes live." },
        { title: "Testing for fairness", text: "Comparing results across groups, and what the numbers can't tell you." },
        { title: "Buying AI from vendors", text: "Questions on data, testing, security and contract terms." },
      ] },
      { label: "4", title: "Roles, policy and controls", text: "Turn principles into rules that people follow day to day.", lessons: [
        { title: "Who decides", text: "Owners, reviewers and an AI oversight group." },
        { title: "An acceptable-use policy", text: "Approved tools, banned uses and what data may be shared." },
        { title: "Meaningful human oversight", text: "When a person must review, and what they need to do it well." },
        { title: "Records and transparency", text: "Decision logs, system documentation and telling people AI is used." },
      ] },
      { label: "5", title: "Monitoring and response", text: "Keep AI under control after launch.", lessons: [
        { title: "Watching performance", text: "Drift, error rates, complaints and review dates." },
        { title: "Handling incidents", text: "Report, contain, investigate and fix." },
        { title: "Appeals and redress", text: "Giving people a way to question an AI-assisted decision." },
        { title: "Reporting to leaders", text: "A short, regular view of systems, risks and actions." },
      ] },
    ],
    capstone: { title: "An AI governance pack", text: "Take one AI system from inventory to approval: risk rating, impact assessment, policy, named owners and a monitoring plan." },
  },
  "ai-in-healthcare": {
    intro: "Understand where AI helps in hospitals, clinics and health technology, and how to use it without risking patient safety or privacy.",
    facts: [["5", "modules"], ["20", "lessons"], ["1", "capstone"], ["None", "programming"]],
    who: "Clinical, operations, quality, IT and product teams in healthcare organisations.",
    prereq: "Familiarity with how a hospital, clinic or health product works. No AI background needed.",
    tools: "An AI chat tool your company allows, and made-up examples only: never patient data.",
    outcomes: ["Spot useful, realistic uses of AI in care", "Protect patient data when using AI", "Read claims about medical AI critically", "Keep clinicians in charge of decisions", "Plan a safe, measurable pilot"],
    modules: [
      { label: "1", title: "AI in healthcare today", text: "Learn the main kinds of AI and where each one is used.", lessons: [
        { title: "The kinds of AI", text: "Prediction, image analysis and generative AI, in plain words." },
        { title: "Across the patient journey", text: "Booking, triage, diagnosis, treatment, discharge and follow-up." },
        { title: "What AI can't do", text: "Made-up facts, missing context and false confidence." },
        { title: "Support, not replacement", text: "Where AI may assist, and where a clinician must decide." },
      ] },
      { label: "2", title: "Patient data and privacy", text: "Know what health data is, and how to keep it safe.", lessons: [
        { title: "Health data basics", text: "Records, images, lab results, claims and devices." },
        { title: "Privacy rules", text: "What HIPAA and India's DPDP Act mean for AI use." },
        { title: "De-identification", text: "Removing identifiers, and why people can still be re-identified." },
        { title: "Choosing safe tools", text: "Approved tools, vendor agreements and access controls." },
      ] },
      { label: "3", title: "AI in clinical work", text: "See how AI supports clinicians, and where it can mislead.", lessons: [
        { title: "Medical imaging", text: "Flagging and prioritising scans for a specialist to read." },
        { title: "Decision support", text: "Risk scores, alerts and alert fatigue." },
        { title: "Clinical notes", text: "Drafting and summarising, with the clinician checking every line." },
        { title: "Talking to patients", text: "Clear information, translation and safe hand-over to a person." },
      ] },
      { label: "4", title: "AI in hospital operations", text: "Use AI to ease the work around care.", lessons: [
        { title: "Scheduling and patient flow", text: "Missed appointments, bed use and waiting times." },
        { title: "Staffing and supplies", text: "Forecasting demand for people, medicines and stock." },
        { title: "Coding, billing and claims", text: "Suggestions and checks before a claim is sent." },
        { title: "Quality and safety reports", text: "Finding patterns in incidents and feedback." },
      ] },
      { label: "5", title: "Safe adoption", text: "Judge, introduce and monitor an AI tool.", lessons: [
        { title: "Reading the evidence", text: "Sensitivity, specificity, and whether it was tested on patients like yours." },
        { title: "Bias in health AI", text: "How gaps in data lead to unequal care." },
        { title: "Rules for medical AI", text: "When software counts as a medical device." },
        { title: "Pilot and monitor", text: "Baseline, success measure, stop rule and ongoing checks." },
      ] },
    ],
    capstone: { title: "A safe pilot plan", text: "Pick one problem in your organisation and plan an AI pilot: the need, the data, the risks, who stays in charge and how you'll measure it." },
  },
  "ai-in-supply-chain": {
    intro: "Use AI to forecast demand, set stock, plan deliveries and see supplier risk early, with people making the final call.",
    facts: [["5", "modules"], ["20", "lessons"], ["1", "capstone"], ["None", "programming"]],
    who: "Planning, procurement, inventory, warehouse and logistics teams, and their managers.",
    prereq: "Spreadsheet basics and a working knowledge of your supply chain.",
    tools: "Excel or Google Sheets, and an AI chat tool your company allows.",
    outcomes: ["Find the supply chain decisions AI can improve", "Build and check a demand forecast", "Set safety stock and reorder points", "Compare routes and delivery plans", "Track supplier risk and plan a response"],
    modules: [
      { label: "1", title: "AI across the supply chain", text: "Map where AI helps, and what data it needs.", lessons: [
        { title: "Plan, source, make, deliver", text: "The decisions in each step and where AI fits." },
        { title: "Prediction, optimisation, generation", text: "Three kinds of AI and the job each one does." },
        { title: "Data you can trust", text: "Orders, stock, lead times, and fixing gaps and duplicates." },
        { title: "Using AI safely", text: "Protecting supplier prices and checking every number." },
      ] },
      { label: "2", title: "Demand planning", text: "Forecast what customers will need, and know how wrong you may be.", lessons: [
        { title: "Reading demand", text: "Trend, season, promotions and one-off spikes." },
        { title: "Building a forecast", text: "A simple baseline first, then an AI-assisted one." },
        { title: "Measuring accuracy", text: "MAPE, bias and choosing the better forecast." },
        { title: "When people should override", text: "Recording the reason, and checking if it helped." },
      ] },
      { label: "3", title: "Inventory", text: "Hold enough stock to serve customers without tying up cash.", lessons: [
        { title: "Sorting stock by value and variability", text: "ABC and XYZ analysis." },
        { title: "Safety stock and reorder points", text: "Lead time, variation and service level." },
        { title: "Slow and excess stock", text: "Finding it early and choosing what to do." },
        { title: "What-if planning", text: "Testing a demand jump or a late delivery." },
      ] },
      { label: "4", title: "Warehousing and logistics", text: "Move goods faster, at lower cost.", lessons: [
        { title: "Warehouse work", text: "Slotting, picking and planning labour." },
        { title: "Route planning", text: "Distance, time windows, vehicle limits and cost." },
        { title: "Predicting arrival times", text: "Spotting delays and telling customers early." },
        { title: "Documents and exceptions", text: "Reading invoices and shipping papers, with a person checking." },
      ] },
      { label: "5", title: "Suppliers and risk", text: "See trouble coming, and be ready for it.", lessons: [
        { title: "Supplier scorecards", text: "Quality, delivery, cost and response." },
        { title: "Early warning signs", text: "News, late orders and dependence on one supplier." },
        { title: "Planning for disruption", text: "Scenarios, backup suppliers and trigger points." },
        { title: "Proving the value", text: "A pilot with a baseline, a target and an owner." },
      ] },
    ],
    capstone: { title: "A supply plan for one product line", text: "Forecast demand, set stock levels, flag the biggest supplier risk and present a plan with its costs and trade-offs." },
  },
  "ai-literacy": {
    intro: "Learn what AI can and can't do, and use it safely and well in everyday work.",
    facts: [["5", "modules"], ["20", "lessons"], ["1", "capstone"], ["None", "programming"]],
    who: "Everyone at work, in any role. Made for people new to AI.",
    prereq: "None. If you can use email and a browser, you're ready.",
    tools: "An AI chat tool your company allows.",
    outcomes: ["Explain how AI chat tools work, in plain words", "Write prompts that get useful answers", "Check AI's work before you use it", "Keep company and personal data safe", "Choose the right tasks for AI"],
    modules: [
      { label: "1", title: "What AI is", text: "Get the basics without the jargon.", lessons: [
        { title: "AI in plain words", text: "AI, machine learning and generative AI." },
        { title: "How chat tools answer", text: "They predict likely text; they don't look up the truth by default." },
        { title: "What AI does well", text: "Drafting, summarising, sorting, explaining and ideas." },
        { title: "Where AI fails", text: "Made-up facts, old information, sums and missing context." },
      ] },
      { label: "2", title: "Asking well", text: "Get better answers with clearer requests.", lessons: [
        { title: "A good prompt", text: "The task, the context, the format and an example." },
        { title: "Improving an answer", text: "Follow up, narrow down and ask for options." },
        { title: "Working with documents", text: "Summaries and questions that stay close to the source." },
        { title: "Prompts you can reuse", text: "Building a small library for your own work." },
      ] },
      { label: "3", title: "Checking AI's work", text: "Stay responsible for what you send.", lessons: [
        { title: "Spotting made-up answers", text: "Warning signs in facts, quotes, links and numbers." },
        { title: "Checking the source", text: "A quick routine before you rely on an answer." },
        { title: "Bias", text: "Where it comes from and how to notice it." },
        { title: "AI-made images, audio and video", text: "Deepfakes, scams and confirming through a second channel." },
      ] },
      { label: "4", title: "Safe use at work", text: "Know what to share, and what never to.", lessons: [
        { title: "What not to paste", text: "Customer data, passwords, contracts and unreleased plans." },
        { title: "Approved tools", text: "Why the company account and its settings matter." },
        { title: "Copyright and credit", text: "Using AI-made work fairly, and saying when you used it." },
        { title: "When a person must decide", text: "Hiring, health, money, legal and safety matters." },
      ] },
      { label: "5", title: "AI in your day", text: "Put it to work on real tasks.", lessons: [
        { title: "Email and writing", text: "Drafts, tone and shorter messages in your own voice." },
        { title: "Meetings and notes", text: "Agendas, summaries and action lists, with consent." },
        { title: "Research and spreadsheets", text: "Finding a starting point, and writing formulas you can test." },
        { title: "Choosing your tasks", text: "What to give AI, what to share and what to keep." },
      ] },
    ],
    capstone: { title: "Your AI working plan", text: "Take one weekly task, do it with AI, check the result and write down the steps, the prompt and the safety rules you'll follow." },
  },
  ...HEALTHCARE_OUTLINES,
};

export const outlineOf = (slug: string): CourseOutline | undefined => (Object.hasOwn(OUTLINES, slug) ? OUTLINES[slug] : undefined);
