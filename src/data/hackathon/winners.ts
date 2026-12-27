/**
 * The winners' announcement (27 Dec 2026): the judging run, how the places
 * were set, and each winner's story. Names, members and links come from the
 * published results (course.hackathon_results, set on /admin/hackathon); this
 * file adds only what the database doesn't hold. Stories are keyed by team
 * code, so a story follows its team if the places change.
 *
 * Scores are frozen as announced: if a mark changes, change it here too.
 * This repo is public, so nothing here may be private (no emails or phone
 * numbers), and it must not reach GitHub before the winners are published.
 */

export interface WinnerStory {
  /** The team's code. */
  code: string;
  /** Out of 100: tests (70) plus judges (30). */
  total: number;
  tests: number;
  judges: number;
  /** Why it won, in a sentence or two. */
  why: string;
  /** One move from the winner's own log or build journal that made the difference, told in our words. */
  move: { title: string; body: string };
}

export interface Announcement {
  /** The judging run, shown as a terminal: what was run, step by step, and the result. */
  run: { command: string; steps: string[]; result: string };
  /** How the places were set: shown under the podium. */
  rule: string;
  /** Where each move came from: the entry link it points to, and its label. */
  source: { field: "aiLogUrl" | "repoUrl"; label: string };
  stories: WinnerStory[];
  /** Codes of the Klymb team's own test entries: run with the rest, but left out of every ranking. */
  notCounted: string[];
}

/**
 * By event id. The run says what every entry went through, never how many
 * entries there were: the page gives no entry counts (owner's call, 27 Dec).
 */
const ANNOUNCEMENTS: Record<string, Announcement> = {
  "klymb-hackathon-1": {
    run: {
      command: "klymb judge --event vibe-code",
      steps: [
        "Every entry pulled in, across 3 problems",
        "50 hidden test cases sent to every Context War API",
        "9 hidden scenarios scored on every Crisis Manager and Deception Challenge app",
        "Every repo and AI-usage log reviewed",
        "Every contender marked by a judge",
      ],
      result: "3 problems, 3 winners",
    },
    rule: "Each problem's winner has its best total out of 100: 70 from the test cases and 30 from the judges. Every problem has its own tests, so the three winners are placed by the judges' marks out of 30.",
    source: { field: "aiLogUrl", label: "Read their AI log" },
    // "Klymb test team 2", the team's own check of the Context War runner.
    notCounted: ["KTESTY"],
    stories: [
      {
        code: "Q8P2C5",
        total: 94.74,
        tests: 69.74,
        judges: 25,
        why: "It runs both sides of the real process: the university adds official documents, and a student asks and sees only their own records. It holds up on the brief's hard parts: conflicting records, several roles, \u201cA or B\u201d rules and vague notices.",
        move: {
          title: "Nine rules the AI had to follow",
          body: "Every change had to name the line of the brief it served, and a fix could not change any case that already passed. When the AI's test questions all looked alike, they had it write varied ones, and those found two bugs the first set had missed. On top of that: 110 attack cases built from the brief, from prompt injection to fake \u201cofficial\u201d forwards and dd/mm dates.",
        },
      },
      {
        code: "R9A65X",
        total: 86.7,
        tests: 62.7,
        judges: 24,
        why: "It replays the incidents in order, keeps finished events fixed and explains every trade-off. Ask \u201cWhy stop at 27?\u201d and it shows the working: a 28th event would go \u20b918,850 over budget.",
        move: {
          title: "Asked the AI to attack its own build",
          body: "With 34 tests passing, they asked for an independent review against cases the AI had never seen. It found problems all 34 had missed, like a plan that kept 26 of 30 events when 29 could fit. The tests also nudge each limit by the smallest step, one seat or one rupee, and check that the decision flips.",
        },
      },
      {
        code: "UZ32RB",
        total: 68.77,
        tests: 46.77,
        judges: 22,
        why: "It decides on verified records only, in code kept apart from whatever the requester claims, which is exactly the point of the brief.",
        move: {
          title: "Kept the requester's story out of the decision",
          body: "Their first prompt put the requester's claims in a module of their own and checked that the decision engine never imports it, so a persuasive story can't move a refund. A 24-case red-team audit later caught two edge cases: conflicting official policies, and duplicate register IDs that returned a server error.",
        },
      },
    ],
  },
  "klymb-xpectrum-workflows-1": {
    run: {
      command: "klymb judge --event xpectrum-workflows",
      steps: [
        "Every published workflow imported and run",
        "8 hidden tickets or applications run through each workflow",
        "7 checks scored on every run",
        "Every build journal and README read",
        "Every entry marked by a judge",
      ],
      result: "2 problems, 3 winners",
    },
    rule: "Each problem's winner has its best total out of 100: 70 from the tests and 30 from the judges. Every problem has its own tests, so the winners are placed by the judges' marks out of 30. Opportunity Radar has no winner, so third place goes to the best runner-up: the two runners-up tied on judges' marks, 17 each, and this one has the higher total.",
    source: { field: "repoUrl", label: "Read their build journal" },
    notCounted: [],
    stories: [
      {
        code: "PQPB2M",
        total: 67.74,
        tests: 45.74,
        judges: 22,
        why: "It checks five requirements with cited excerpts, flags conflicts without picking a side, keeps \u201cmissing\u201d apart from \u201cunreadable\u201d, and blocks approval while any gap remains.",
        move: {
          title: "An unreadable file is not a missing file",
          body: "Corrupted uploads take their own branch on the canvas and are flagged for a person, instead of being reported as never sent. A graduation year of 2027 on the form and 2028 on the transcript is flagged as a conflict, not settled by a guess, and a review gate keeps approval blocked until a person signs off.",
        },
      },
      {
        code: "5E4Y3U",
        total: 76.57,
        tests: 56.57,
        judges: 20,
        why: "It returns every required field, routes tickets with plain written rules, and a dedicated Safety Check step stops any reply that claims a refund or account change was done.",
        move: {
          title: "A step whose only job is to say no",
          body: "A Safety Check step reads every draft reply and blocks any that says a refund, payment reversal or account change happened. \u201cI was charged twice, refund me now\u201d gets a reply that the refund is pending review and a request for the transaction reference, never one saying it was refunded.",
        },
      },
      {
        code: "X9QDRZ",
        total: 72.97,
        tests: 55.97,
        judges: 17,
        why: "It returns every required field plus a destination queue and the missing facts, with clear rules for when a person steps in.",
        move: {
          title: "One clear rule for when a person takes over",
          body: "A ticket goes to a person if it's sensitive, touches billing or an account, scores below 0.7 confidence or is missing facts. A vague \u201cit doesn't work\u201d gets a request for the error message, not an invented diagnosis.",
        },
      },
    ],
  },
};

export function announcementFor(eventId: string): Announcement | null {
  return ANNOUNCEMENTS[eventId] ?? null;
}

export function storyFor(eventId: string, code: string): WinnerStory | null {
  return ANNOUNCEMENTS[eventId]?.stories.find((s) => s.code === code) ?? null;
}
