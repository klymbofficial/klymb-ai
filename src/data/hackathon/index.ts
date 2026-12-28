/**
 * The klymb.ai hackathons, set here.
 *
 * To run one, give it an `eventId` (never reused: every registration and entry
 * is filed under it) and its four dates. Until `kickoffUtc` is set the page
 * takes registrations if `registrationOpen` is true (NEXT_HACKATHON opened
 * that way, dates still to come), else "tell me when it opens" sign-ups.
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
  resultsLabel: "Winners announced Sunday, 27 Dec",
  /** Shown on the page and in the FAQ. Empty hides it. */
  prizePool: "₹1,00,000",
  /** The hackathon WhatsApp group, offered to people once they have registered. Empty hides it. */
  whatsappGroup: "https://chat.whatsapp.com/DiTBNBsd3YJEpjoIAvDEyw",
  /** Shown beside the prize pool at the top of the event page. Empty hides it. */
  credits: "",
  creditsEach: "",

  /** Empty shows "Prizes announced soon". */
  prizes: [] as { place: string; reward: string }[],

  /** The public page's timeline: one card per moment, in order. */
  timeline: [
    { title: "Kickoff", when: "Friday, 18 Dec · 8:00 PM IST", body: "The problem statements appear here and the clock starts." },
    { title: "Halfway", when: "Saturday, 19 Dec", body: "Keep your repo pushed and your deploy live as you go, so nothing is left for the last hour." },
    { title: "Deadline", when: "Sunday, 20 Dec · 8:45 PM IST", body: "Repo public, deploy live, PROMPTS.md (or chat exports) in place. Late entries don't count." },
    { title: "Results", when: "Sunday, 27 Dec", body: "Winners announced on this page, scored on test cases and on product judgment, prompting skill and polish." },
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
    { q: "Is it online or offline?", a: "Fully online. 48 hours, from Friday 18 Dec at 8:00 PM IST to Sunday 20 Dec at 8:45 PM IST. Build from anywhere." },
    { q: "Can we use AI tools?", a: "Yes, that's the point. Use any AI tool: Claude, ChatGPT, Gemini, Cursor, Windsurf, Bolt, Lovable, Replit, GitHub Copilot and more." },
    { q: "When are the test cases run?", a: "After the deadline, between Monday 21 and Saturday 26 Dec. For Context War, the cases are sent to POST /api/context-war on your live URL one at a time: up to 100 requests in all, each answered within 30 seconds, and a request that times out or fails scores zero. For the Deception Challenge and The Crisis Manager, judges run the cases through your deployed app, using the input and output format your README documents. Either way, keep your live URL working, on the commit you submitted, until results on Sunday 27 Dec." },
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
    { q: "Can we write code too?", a: "Yes, when it helps. Custom functions and API calls are welcome, but the workflow logic and orchestration must live in Xpectrum." },
    { q: "Are there Xpectrum credits?", a: "Yes. Every participant gets $20 of Xpectrum credit to build and test their workflow, from a pool of up to $200,000 in Xpectrum credits. How to claim it is emailed to enrolled teams before kickoff." },
    { q: "Where are the Opportunity Radar feed snapshots?", a: "Build and test with your own sample feeds. Judges run the official feed snapshots, audience profile and reference time through your published workflow, so keep those as inputs or variables that can be swapped, not hard-coded." },
    { q: "Is enrollment free?", a: "Yes. You can enter solo or with a team of up to three." },
    { q: "When does it start and end?", a: "Fully online, 48 hours: from Friday 18 Dec at 8:00 PM IST to Sunday 20 Dec at 8:00 PM IST. Enrollment closes Friday 18 Dec at 6:00 PM IST. Onboarding details are emailed to enrolled teams before kickoff." },
  ],
  briefs: xpectrumBriefs as HackathonBrief[],
};

/** The two events on /hackathons, with their results and certificates. */
export const HACKATHONS = [HACKATHON, XPECTRUM_HACKATHON] as const;

/**
 * The next event (user, 29 Dec): it has a page of its own and is not on
 * /hackathons, which stays the results page of the two above. People reach it
 * from klymb.ai/next, which every hackathon certificate and its email carry.
 *
 * Registration opened before the dates and prizes were decided. The format is
 * the first event's: what to submit, the rules and the judging come from it.
 * Once the dates are set, fill in the four UTC instants, the labels, the
 * timeline and the first question. Add its briefs before kickoff, and
 * `prizePool` when the prizes are decided.
 */
export const NEXT_HACKATHON = {
  ...HACKATHON,
  slug: "klymb-vibe-code-2",
  eventId: "klymb-hackathon-2",
  name: "Klymb Vibe Code Hackathon 2.0",
  shortName: "Vibe Code Hackathon 2.0",

  registrationClosesUtc: null as string | null,
  rosterLockUtc: null as string | null,
  kickoffUtc: null as string | null,
  deadlineUtc: null as string | null,
  kickoffLabel: "",
  deadlineLabel: "",
  registrationClosesLabel: "Dates announced soon",
  resultsLabel: "Results date to be announced",
  /** Empty: the page says prizes are announced soon. */
  prizePool: "",

  timeline: [
    { title: "Kickoff", when: "Date announced soon", body: "The problem statements appear here and the clock starts." },
    { title: "Halfway", when: "24 hours in", body: "Keep your repo pushed and your deploy live as you go, so nothing is left for the last hour." },
    { title: "Deadline", when: "48 hours after kickoff", body: "Repo public, deploy live, PROMPTS.md (or chat exports) in place. Late entries don't count." },
    { title: "Results", when: "After judging", body: "Winners announced on this page, scored on test cases and on product judgment, prompting skill and polish." },
  ],

  faqs: [
    { q: "When is it?", a: "We're setting the dates now. Register, and we'll email you as soon as they're fixed. The build itself runs for 48 hours." },
    { q: "Is it online or offline?", a: "Fully online. Build from anywhere." },
    { q: "Can we use AI tools?", a: "Yes, that's the point. Use any AI tool: Claude, ChatGPT, Gemini, Cursor, Windsurf, Bolt, Lovable, Replit, GitHub Copilot and more." },
    { q: "What are the prizes?", a: "We'll announce them on this page soon." },
    { q: "Is it free?", a: "Yes. Registration and entry are free." },
  ],

  /** Revealed at kickoff. */
  briefs: [] as HackathonBrief[],
};

/** Where the next event's page is, whichever event that is. Printed on certificates, so it must keep working. */
export const NEXT_PATH = "/next";

/** Every event, listed on /hackathons or not: for finding one, someone's teams, and the admin. */
export const ALL_HACKATHONS = [...HACKATHONS, NEXT_HACKATHON] as const;
export type HackathonConfig = (typeof ALL_HACKATHONS)[number];

export function hackathonBySlug(slug: string): HackathonConfig | null {
  return ALL_HACKATHONS.find((hackathon) => hackathon.slug === slug) ?? null;
}

export type CriterionKey = (typeof HACKATHON.criteria)[number]["key"];

/** Where the event stands right now, from its dates. */
export type HackathonPhase = "coming-soon" | "registration" | "closed" | "live" | "judging" | "results";

const PREVIEW_PHASES: readonly HackathonPhase[] = ["coming-soon", "registration", "closed", "live", "judging"];

/**
 * Testing only: HACKATHON_PREVIEW_PHASE=live (or registration, closed,
 * judging, coming-soon) makes every hackathon act as if it were in that phase,
 * so the briefs and the submit form can be checked before kickoff. Ignored on
 * the production deploy, so the live site always goes by the real dates.
 */
function previewPhase(): HackathonPhase | null {
  if (typeof process === "undefined" || process.env.VERCEL_ENV === "production") return null;
  const wanted = process.env.HACKATHON_PREVIEW_PHASE as HackathonPhase | undefined;
  return wanted && PREVIEW_PHASES.includes(wanted) ? wanted : null;
}

/** `published` is whether an admin has published the winners (kept in the database, not here). */
export function hackathonPhase(
  published: boolean,
  now = Date.now(),
  h: Pick<HackathonConfig, "kickoffUtc" | "deadlineUtc" | "registrationClosesUtc"> & { registrationOpen?: boolean } = HACKATHON,
): HackathonPhase {
  if (published) return "results";
  const preview = previewPhase();
  if (preview) return preview;
  if (!h.kickoffUtc || !h.deadlineUtc) return h.registrationOpen ? "registration" : "coming-soon";
  const kickoff = Date.parse(h.kickoffUtc), deadline = Date.parse(h.deadlineUtc);
  const closes = h.registrationClosesUtc ? Date.parse(h.registrationClosesUtc) : kickoff;
  if (now < closes) return "registration";
  if (now < kickoff) return "closed";
  if (now < deadline) return "live";
  return "judging";
}

/** The next event while it is taking registrations, for the places that invite people to it; else null. */
export function openHackathon(now = Date.now()): HackathonConfig | null {
  return hackathonPhase(false, now, NEXT_HACKATHON) === "registration" ? NEXT_HACKATHON : null;
}

/** Leaders may still change the roster. */
export function rosterOpen(now = Date.now(), lock: string | null = HACKATHON.rosterLockUtc) {
  return !lock || now < Date.parse(lock);
}
