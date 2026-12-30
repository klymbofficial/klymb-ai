import { socials } from "@/data/config";

/**
 * The LinkedIn post contest (/hackathons/post-and-win), for anyone who built
 * a project for the December hackathons. Separate from their judging: winning
 * or not makes no difference (user, 31 Dec). Times are UTC instants; the
 * labels are what the page shows, in IST.
 */
export const POST_CONTEST = {
  /** Every saved post is filed under this. Never reuse it. */
  id: "dec-2026-linkedin",
  slug: "post-and-win",
  /** Links close at the end of Sat 2 Jan 2027, IST. */
  closesUtc: "2027-01-02T18:30:00Z",
  closesLabel: "Saturday, 2 January · 11:59 PM IST",
  /** Engagement is counted: Mon 4 Jan 2027, 8:00 PM IST. */
  countUtc: "2027-01-04T14:30:00Z",
  countLabel: "Monday, 4 January · 8:00 PM IST",
  tags: [
    { name: "Klymb.ai", url: socials.find((s) => s.label === "LinkedIn")!.href },
    // The address on Xpectrum's own site (xpectrum.dev).
    { name: "Xpectrum", url: "https://www.linkedin.com/company/helloxpectrum/" },
  ],
} as const;

export type PostContestStage = "open" | "counting" | "ended";

export function postContestStage(now = Date.now()): PostContestStage {
  if (now < Date.parse(POST_CONTEST.closesUtc)) return "open";
  return now < Date.parse(POST_CONTEST.countUtc) ? "counting" : "ended";
}
