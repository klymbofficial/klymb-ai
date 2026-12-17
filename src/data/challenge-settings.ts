/** Shared product facts: pages, emails and the curriculum must agree. */
export const CHALLENGE_DAYS = {
  claude: 30,
  "artificial-intelligence": 60,
  "software-engineering": 60,
  "data-science": 60,
} as const;

export const CLAUDE_TOTAL_DAYS = CHALLENGE_DAYS.claude;
export const CLAUDE_READY_DAYS = 10;

/** Reject unknown challenges instead of silently advertising the wrong length. */
export function challengeDuration(slug: string): number {
  if (!Object.hasOwn(CHALLENGE_DAYS, slug)) throw new Error(`Unknown challenge: ${slug}`);
  return CHALLENGE_DAYS[slug as keyof typeof CHALLENGE_DAYS];
}
