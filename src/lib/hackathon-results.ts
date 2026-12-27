/**
 * Helpers for the published results: the winners' reveal, the share images
 * and each team's own scorecard. Pure, so the tests can hold them.
 */

/**
 * A person's name for display. One typed all in lower or all in upper case
 * gets capitals: "tarun teja patro" → "Tarun Teja Patro". Any other name
 * stays exactly as typed, so "McKenzie" or "deSilva" are left alone.
 */
export function displayName(name: string): string {
  const t = name.trim().replace(/\s+/g, " ");
  if (!/\p{L}/u.test(t) || (t !== t.toLowerCase() && t !== t.toUpperCase())) return t;
  return t.toLowerCase().replace(/(^|[\s\-'\u2019.])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

/** 1st, 2nd, 3rd, 4th, 11th, 21st. */
export function ordinal(n: number): string {
  const suffix = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${suffix[(v - 20) % 10] ?? suffix[v] ?? suffix[0]}`;
}

/** A total's place among others: one more than the number strictly above it, so ties share a place. */
export function rankAmong(total: number, totals: readonly number[]): number {
  return 1 + totals.filter((t) => t > total).length;
}

/** A score for display: at most two decimals, without trailing zeros. */
export function points(n: number): string {
  return String(Math.round(n * 100) / 100);
}

/** A line written to the judges, as its heading says: "Check by hand: …", "To verify by hand: …". */
const JUDGE_LINE = /^(?:to\s+)?(?:check|verify)\b[^:]{0,24}:/i;

/**
 * A sentence or clause written to the judges: a check to make by hand, or a
 * doubt to settle. Every entry was then run on the hidden cases, so these
 * say nothing to the team.
 */
const FOR_JUDGES = /\b(?:verif(?:y|ied by hand)|confirm|hand-?check|check(?:ing)? (?:by hand|for|whether|that|the|it|against|how)|worth (?:spot-)?checking|spot-check(?:s|ing)?|may need checking|needs? (?:a )?(?:manual|human|hand) check|manual(?:ly)? (?:check|verify|prob(?:e|ing))|manually|by hand|must be inspected|not (?:been )?inspected|for inspection|(?:the )?(?:human )?judges? (?:should|may|might|must|could|can|need)|recommend(?:ed)? manually|(?:inspection|check|review|testing) recommended|ask to run|before accepting|(?:cannot|can't|could not) (?:be )?(?:independently )?(?:verif(?:y|ied)|confirm(?:ed)?|inspect(?:ed)?)|not independently (?:verified|confirmed)|team-reported|not confirmed|may not be (?:live|deployed|reachable|functional)|in the (?:provided|supplied|given) text|from the text(?: given| alone)?|unverifi(?:ed|able)|self-reported|(?:is|are) not visible|(?:should|must|needs? to|to) be (?:verified|checked|tested|confirmed)|unclear (?:whether|how|if)|\d\s*[–-]\s*\d+ range|no missing ai log)\b/i;

/**
 * A doubt from the draft's out-of-date knowledge: it took real, current
 * models, tools and versions (Claude Opus 5.5, Google Antigravity,
 * TypeScript 7) for made-up ones. A team never reads that its tools were
 * thought fake.
 */
const STALE_DOUBT = /\b(?:suspicious|hallucinat\w*|fabricat\w*|padded|do(?:es)? not (?:appear to )?(?:exist|be (?:a )?(?:real|public|known))|do(?:es)? not match (?:known|current)|not (?:a )?(?:known|real) (?:public )?(?:model|tool)s?|are not known|non-?existent|easter egg|implausible|fictional\/future|backfilled|uneasily)\b/i;

const said = (clause: string) => !FOR_JUDGES.test(clause) && !STALE_DOUBT.test(clause);

/** Capitalises a clause left at the head of a sentence, unless it starts with a file or a name in code. */
const head = (s: string) => (/^[a-z]+(?![\w./_-])/.test(s) ? s[0].toUpperCase() + s.slice(1) : s);

/**
 * The AI draft's notes as a team reads them: one point per line, keeping
 * only what the draft saw in the entry. Lines, sentences and clauses (split
 * at "; ") written to the judges, or doubting real tools, are left out.
 */
export function notesForTeam(notes: string): string[] {
  return notes
    .split("\n")
    .map((l) => l.trim().replace(/^[-•*]\s*/, ""))
    .filter((l) => l && !JUDGE_LINE.test(l))
    .map((l) =>
      l
        .split(/(?<=[.!?])\s+(?=[A-Z"“(\[])/)
        .map((sentence) => {
          const kept = sentence.split(/;\s+/).filter(said);
          if (kept.length === 0) return "";
          const text = head(kept.join("; ").trim());
          return /[.!?)"”]$/.test(text) ? text : `${text}.`;
        })
        .filter(Boolean)
        .join(" "),
    )
    .filter(Boolean);
}

/**
 * Why a call to a team's API failed, in plain words. An HTTP error never
 * repeats the reply's body: a body can quote the hidden case it was sent.
 */
export function plainError(error: string | null): string | null {
  if (!error) return null;
  const http = /^HTTP (\d{3})\b/.exec(error);
  if (http) {
    const code = Number(http[1]);
    const body = error.slice(http[0].length);
    if (/vercel_auth|vercel\.com\/sso|authorized Vercel/i.test(body)) return `Your API answered ${code}: the deployment is behind Vercel's login (Deployment Protection), so the case never reached your app.`;
    if (/api[ _-]?key|quota|credits?\b|billing|spending limit|model unavailable|providers? (?:are|is) unavailable/i.test(body)) return `Your API answered ${code}: the AI service it calls refused (an API key, quota or credits problem).`;
    const why =
      code === 404 ? "the endpoint was not found"
      : code === 405 ? "the endpoint does not accept POST"
      : code === 401 || code === 403 ? "the endpoint needs a login"
      : code === 400 || code === 422 ? "the endpoint rejected the request's format"
      : code === 429 ? "too many requests"
      : code >= 500 ? "the server hit an error"
      : "the request did not succeed";
    return `Your API answered ${code}: ${why}.`;
  }
  if (error.startsWith("The reply was not JSON")) return "The reply was not JSON.";
  return error.slice(0, 160);
}
