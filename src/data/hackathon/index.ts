/**
 * The klymb.ai hackathon: one event at a time, set here.
 *
 * To run one, give it an `eventId` (never reused: every registration and entry
 * is filed under it) and its four dates. Until `kickoffUtc` is set the page
 * says the next one is coming and takes "tell me when it opens" sign-ups.
 * Times are UTC instants; the labels are what the page shows, in IST.
 */
import briefs from "./briefs.json";
import xpectrumBriefs from "./briefs-xpectrum.json";

/** One link in a team's entry. The three stored columns are shared; each event names them its own way. */
export interface EntryField {
  key: "repoUrl" | "liveUrl" | "aiLogUrl";
  /** The form's label. */
  label: string;
  /** The label beside a saved link. */
  short: string;
  placeholder: string;
  /** Must be a github.com repository. */
  github: boolean;
}

export interface HackathonBrief {
  id: string;
  title: string;
  /** Markdown. Its first line is the one-line tagline on the closed card. */
  statement: string;
}

export const HACKATHON = {
  slug: "klymb-vibe-code",
  eventId: "klymb-hackathon-1",
  name: "Klymb Vibe Code Hackathon",
  shortName: "Vibe Code Hackathon",
  tagline: "48 hours. No boilerplate. Just you, your ideas, and AI.",
  brand: "klymb" as const,
  partner: null,
  registrationOpen: true,
  briefsVisibleDuringRegistration: false,
  maxTeamSize: 3,

  // ── Dates: all null while the event is "coming soon" ──────────────
  // Fri 18 Dec 2026 → Sun 20 Dec 2026. Each UTC instant is IST minus 5:30.
  /** Registration closes at this instant: Fri 18 Dec, 6:00 PM IST. */
  registrationClosesUtc: "2026-12-18T12:30:00Z" as string | null,
  /** Leaders may remove a teammate until this instant: the end of Tue 15 Dec IST. */
  rosterLockUtc: "2026-12-15T18:30:00Z" as string | null,
  /** The build starts and the briefs appear: Fri 18 Dec, 8:00 PM IST. */
  kickoffUtc: "2026-12-18T14:30:00Z" as string | null,
  /** Submissions close: Sun 20 Dec, 8:45 PM IST. */
  deadlineUtc: "2026-12-20T15:15:00Z" as string | null,
  kickoffLabel: "Friday, 18 Dec · 8:00 PM IST",
  deadlineLabel: "Sunday, 20 Dec · 8:45 PM IST",
  registrationClosesLabel: "Registration closes Friday, 18 Dec · 6:00 PM IST",
  resultsLabel: "Winners announced Friday, 25 Dec",
  /** Shown on the page and in the FAQ. Empty hides it. */
  prizePool: "₹1,00,000",
  /** The hackathon WhatsApp group, offered to people once they have registered. Empty hides it. */
  whatsappGroup: "https://chat.whatsapp.com/DiTBNBsd3YJEpjoIAvDEyw",
  /** Shown beside the prize pool at the top of the event page. Empty hides it. */
  credits: "",
  creditsEach: "",

  /** Empty shows "Prizes announced soon". */
  prizes: [] as { place: string; reward: string }[],

  steps: [
    { title: "Register", body: "Sign up solo or create a team of up to 3. It takes under two minutes." },
    { title: "Build for 48 hours", body: "From Friday kickoff to Sunday deadline: describe what you want, let AI write the code, ship something real." },
    { title: "Submit before the deadline", body: "Public GitHub repo, live deployed URL, and your AI-usage log. Late submissions don't count." },
    { title: "Results", body: "Winners announced on this page, scored on test cases and on product judgment, prompting skill and polish." },
  ],
  /** The public page's timeline: one card per moment, in order. */
  timeline: [
    { title: "Kickoff", when: "Friday, 18 Dec · 8:00 PM IST", body: "The problem statements appear here and the clock starts." },
    { title: "Halfway", when: "Saturday, 19 Dec", body: "Keep your repo pushed and your deploy live as you go, so nothing is left for the last hour." },
    { title: "Deadline", when: "Sunday, 20 Dec · 8:45 PM IST", body: "Repo public, deploy live, PROMPTS.md (or chat exports) in place. Late entries don't count." },
    { title: "Results", when: "Friday, 25 Dec", body: "Winners announced on this page, scored on test cases and on product judgment, prompting skill and polish." },
  ],

  deliverables: [
    { title: "Public GitHub repo", body: "Your full project source, public and cloneable. Name the deployed commit, document your inputs and outputs, and disclose anything pre-built. Private repos won't be judged." },
    { title: "Live deployed URL", body: "Something we can open: Vercel, Netlify or any reachable host. A README-only demo doesn't count." },
    { title: "AI-usage log", body: "A PROMPTS.md in the repo, or a redacted chat export, showing how you tested and revised the solution. This is how we see the build was genuinely vibe-coded." },
  ],
  /** The entry form's three links, in the order the form asks for them. */
  entryFields: [
    { key: "repoUrl", label: "Public GitHub repository", short: "Repository", placeholder: "https://github.com/you/project", github: true },
    { key: "liveUrl", label: "Live deployed URL", short: "Live", placeholder: "https://", github: false },
    { key: "aiLogUrl", label: "AI-usage log (PROMPTS.md or chat export)", short: "AI-usage log", placeholder: "https://github.com/you/project/blob/main/PROMPTS.md", github: false },
  ] as EntryField[],
  rules: [
    { title: "Solo or teams of up to 3", body: "Enter alone or create a team. One shareable 6-character code joins teammates, three people at most." },
    { title: "Open to students and professionals", body: "College students from first year onwards and working professionals. One entry per person, by email." },
    { title: "Build starts at kickoff", body: "No head starts. Anything pre-built must be disclosed in your submission notes." },
    { title: "Fair play", body: "Use any AI coding tool. Don't submit someone else's work as yours. Use fictional data, and keep API keys and personal details out of your repo and demo." },
  ],
  /** The lede above the three judging criteria. */
  scoring: "Your live product is run on the qualifying test cases (up to 50 points) and on fresh live cases (up to 20). Judges then award up to 10 points each for the three below. For example, 90% on qualifying cases, 80% live and 26 judge points give 45 + 16 + 26 = 87 out of 100.",
  criteria: [
    { key: "product", title: "Product judgment", body: "Did you pick a sharp problem and ship a coherent answer?" },
    { key: "prompting", title: "Prompting skill", body: "Does the AI-usage log show deliberate steering, not blind copy-paste?" },
    { key: "polish", title: "Polish and deploy", body: "Does it run live, look intentional, and explain itself clearly?" },
  ] as const,

  faqs: [
    { q: "Who can take part?", a: "College students from any branch and working professionals. Enter solo or as a team of up to three." },
    { q: "Is it online or offline?", a: "Fully online. 48 hours, from Friday 18 Dec at 8:00 PM IST to Sunday 20 Dec at 8:45 PM IST. Build from anywhere." },
    { q: "What can I win?", a: "A prize pool of up to ₹1,00,000. Winners are announced on this page on Friday, 25 Dec." },
    { q: "Can we use AI tools?", a: "Yes, that's the point. Use any AI tool: Claude, ChatGPT, Gemini, Cursor, Windsurf, Bolt, Lovable, Replit, GitHub Copilot and more." },
    { q: "What do we submit?", a: "Three links before the deadline: a public GitHub repo, a live deployed URL, and your AI-usage log (a PROMPTS.md in the repo, or exported chat transcripts)." },
    { q: "Where do we submit?", a: "On this page. Once the build starts, a \"Your entry\" form opens under your team. Any teammate can submit, and you can change it until the deadline." },
    { q: "How is it judged?", a: "Out of 100. Your live product is run on the qualifying test cases (50 points) and on fresh live cases (20 points); each problem statement says how a single case is scored. Judges then award up to 10 points each for product judgment, prompting skill and polish." },
    { q: "Is it free?", a: "Yes. Registration and entry are free." },
  ],

  briefs: briefs as HackathonBrief[],
};

/**
 * The co-branded build track: the same weekend as the Vibe Code Hackathon,
 * with its own briefs, deliverables and judging, built on Xpectrum.
 */
export const XPECTRUM_HACKATHON = {
  slug: "xpectrum-workflows",
  eventId: "klymb-xpectrum-workflows-1",
  name: "Klymb × Xpectrum Workflow Hackathon",
  shortName: "Xpectrum Workflow Hackathon",
  tagline: "Turn a real process into a workflow that can run without you.",
  brand: "xpectrum" as const,
  partner: { name: "Xpectrum AI", url: "https://xpectrum.dev" },
  registrationOpen: true,
  briefsVisibleDuringRegistration: false,
  maxTeamSize: 3,

  // The same weekend as the Vibe Code Hackathon: Fri 18 Dec 2026 → Sun 20 Dec 2026.
  // Each UTC instant is IST minus 5:30.
  /** Enrollment closes at this instant: Fri 18 Dec, 6:00 PM IST. */
  registrationClosesUtc: "2026-12-18T12:30:00Z" as string | null,
  /** Leaders may remove a teammate until this instant: the end of Tue 15 Dec IST. */
  rosterLockUtc: "2026-12-15T18:30:00Z" as string | null,
  /** The build starts and the problem statements appear: Fri 18 Dec, 8:00 PM IST. */
  kickoffUtc: "2026-12-18T14:30:00Z" as string | null,
  /** Submissions close: Sun 20 Dec, 8:00 PM IST. */
  deadlineUtc: "2026-12-20T14:30:00Z" as string | null,
  kickoffLabel: "Friday, 18 Dec · 8:00 PM IST",
  deadlineLabel: "Sunday, 20 Dec · 8:00 PM IST",
  registrationClosesLabel: "Enrollment closes Friday, 18 Dec · 6:00 PM IST",
  /** No results date yet: the page says it is still to be announced. */
  resultsLabel: "Results date to be announced",
  prizePool: "₹1,00,000",
  /** The hackathon WhatsApp group, offered to people once they have registered. Empty hides it. */
  whatsappGroup: "https://chat.whatsapp.com/DiTBNBsd3YJEpjoIAvDEyw",
  /** Shown beside the prize pool at the top of the event page. Empty hides it. */
  credits: "$200,000",
  /** Each participant's own share of the credits. Empty hides it. */
  creditsEach: "$20",
  prizes: [] as { place: string; reward: string }[],

  steps: [
    { title: "Enroll", body: "Join solo or form a team of up to three. Enrollment is free and takes under two minutes." },
    { title: "Choose a workflow", body: "Pick one problem statement and map the trigger, decisions, human checks and final output." },
    { title: "Build on Xpectrum", body: "Create and test the workflow on Xpectrum's visual canvas using real branches, structured data and failure paths, with your own $20 of Xpectrum credit." },
    { title: "Share the run", body: "Submit the published workflow, a short walkthrough and evidence that your happy path and edge cases work." },
  ],
  timeline: [
    { title: "Kickoff", when: "Friday, 18 Dec · 8:00 PM IST", body: "The problem statements appear on this page and the 48-hour build starts. Enrollment closes at 6:00 PM that day." },
    { title: "Build window", when: "Saturday, 19 Dec", body: "Build, test and publish one production-minded workflow on Xpectrum. Save your entry early and update it as you go." },
    { title: "Deadline", when: "Sunday, 20 Dec · 8:00 PM IST", body: "Submit your workflow link, walkthrough video and build journal on this page. Late entries don't count." },
    { title: "Results", when: "To be announced", body: "Winners are announced on this page after judging. The strongest workflows are showcased by Klymb and Xpectrum." },
  ],
  deliverables: [
    { title: "Published Xpectrum workflow", body: "A working workflow built on Xpectrum that judges can run or inspect, with the trigger, decisions and output logic on the visual canvas." },
    { title: "Two-minute walkthrough", body: "Show a successful run, a failure or review branch, and the structured output for each." },
    { title: "Build journal", body: "A public README with your workflow map, sample inputs, expected and actual results, design decisions and anything pre-built." },
  ],
  entryFields: [
    { key: "liveUrl", label: "Published Xpectrum workflow link", short: "Workflow", placeholder: "https://", github: false },
    { key: "aiLogUrl", label: "Two-minute walkthrough video (YouTube, Loom or Google Drive)", short: "Walkthrough", placeholder: "https://", github: false },
    { key: "repoUrl", label: "Build journal (public GitHub repo with your README)", short: "Build journal", placeholder: "https://github.com/you/project", github: true },
  ] as EntryField[],
  rules: [
    { title: "Build on Xpectrum", body: "The core experience must be a Xpectrum Workflow, not a separate app with Xpectrum mentioned in the README." },
    { title: "Solo or teams of up to 3", body: "Enter alone or create a team. Each person may enroll in one team for this track." },
    { title: "Design for the messy path", body: "Show what happens when data is missing, confidence is low, an integration fails or a person needs to approve." },
    { title: "Use safe data", body: "Use synthetic or permissioned data only. Never put private customer, patient or student records into a demo." },
  ],
  scoring: "Your problem statement lists seven checks. Each earns up to 10 points, from the share of the applicable tests your workflow passes: passing four of five earns 8. Judges then award up to 10 points each for the three below, for 100 in all.",
  criteria: [
    { key: "product", title: "Workflow judgment", body: "Does the flow solve a real process with the right boundaries, checks and output?" },
    { key: "prompting", title: "Orchestration quality", body: "Are models, conditions, tools and human approvals used deliberately?" },
    { key: "polish", title: "Reliability and demo", body: "Can judges run it, understand it and see how it behaves off the happy path?" },
  ] as const,
  faqs: [
    { q: "What is Xpectrum?", a: "Xpectrum is a visual platform for building AI agents and workflows. A Workflow starts from a form, schedule, webhook or app event, runs connected steps and returns structured output." },
    { q: "Do I need to know Xpectrum already?", a: "No. The track is designed for first-time builders. Enrolled teams receive onboarding details before the build window." },
    { q: "What must I build?", a: "Choose one of the three problem statements, which appear on this page at kickoff, and build the core solution as a Xpectrum Workflow on the visual canvas." },
    { q: "Can we write code too?", a: "Yes, when it helps. Custom functions and API calls are welcome, but the workflow logic and orchestration must live in Xpectrum." },
    { q: "What can I win?", a: "A prize pool of up to ₹1,00,000." },
    { q: "Are there Xpectrum credits?", a: "Yes. Every participant gets $20 of Xpectrum credit to build and test their workflow, from a pool of up to $200,000 in Xpectrum credits. How to claim it is emailed to enrolled teams before kickoff." },
    { q: "When are results announced?", a: "On this page, after judging. The results date will be announced soon." },
    { q: "Is enrollment free?", a: "Yes. You can enter solo or with a team of up to three." },
    { q: "When does it start and end?", a: "Fully online, 48 hours: from Friday 18 Dec at 8:00 PM IST to Sunday 20 Dec at 8:00 PM IST. Enrollment closes Friday 18 Dec at 6:00 PM IST. Onboarding details are emailed to enrolled teams before kickoff." },
    { q: "Where do we submit?", a: "On this page. Once the build starts, a \"Your entry\" form opens under your team. Add your workflow link, walkthrough video and build journal. Any teammate can submit, and you can change it until the deadline." },
    { q: "What will judges look for?", a: "Out of 100. Your workflow is run against a test set covering the seven checks on your problem statement (up to 10 points each). Judges then award up to 10 points each for workflow judgment, orchestration quality and demo reliability." },
  ],
  briefs: xpectrumBriefs as HackathonBrief[],
};

export const HACKATHONS = [HACKATHON, XPECTRUM_HACKATHON] as const;
export type HackathonConfig = (typeof HACKATHONS)[number];

export function hackathonBySlug(slug: string): HackathonConfig | null {
  return HACKATHONS.find((hackathon) => hackathon.slug === slug) ?? null;
}

export type CriterionKey = (typeof HACKATHON.criteria)[number]["key"];

/** Where the event stands right now, from its dates. */
export type HackathonPhase = "coming-soon" | "registration" | "closed" | "live" | "judging" | "results";

/** `published` is whether an admin has published the winners (kept in the database, not here). */
export function hackathonPhase(
  published: boolean,
  now = Date.now(),
  h: Pick<HackathonConfig, "kickoffUtc" | "deadlineUtc" | "registrationClosesUtc"> & { registrationOpen?: boolean } = HACKATHON,
): HackathonPhase {
  if (published) return "results";
  if (!h.kickoffUtc || !h.deadlineUtc) return h.registrationOpen ? "registration" : "coming-soon";
  const kickoff = Date.parse(h.kickoffUtc), deadline = Date.parse(h.deadlineUtc);
  const closes = h.registrationClosesUtc ? Date.parse(h.registrationClosesUtc) : kickoff;
  if (now < closes) return "registration";
  if (now < kickoff) return "closed";
  if (now < deadline) return "live";
  return "judging";
}

/** Leaders may still change the roster. */
export function rosterOpen(now = Date.now(), lock: string | null = HACKATHON.rosterLockUtc) {
  return !lock || now < Date.parse(lock);
}
