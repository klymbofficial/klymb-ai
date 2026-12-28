import type { HackathonConfig } from "@/data/hackathon";
import { rankAmong } from "@/lib/hackathon-results";

/**
 * Who gets which hackathon certificate, and what each one says. Pure;
 * unit-tested in tests/hackathon-certificate.test.ts.
 */

/** The black version or the white one. */
export type Look = "night" | "paper";

/**
 * Each event's version (user, 28 Dec): black for Vibe Code, white for
 * Xpectrum. Its three places are counted within each problem statement, or
 * are the event's three published ones.
 */
export const CERTIFICATE_EVENTS: Record<string, { look: Look; placesIn: "problem" | "event" }> = {
  "klymb-hackathon-1": { look: "night", placesIn: "problem" },
  "klymb-xpectrum-workflows-1": { look: "paper", placesIn: "event" },
};

/** First, second or third; null for everyone else who submitted. `problem` is set when the place is within one problem statement. */
export interface Award { place: 1 | 2 | 3 | null; problem: string | null }

const PLACES = { 1: "first", 2: "second", 3: "third" } as const;
export const placeOf = (n: number | null | undefined): Award["place"] => (n === 1 || n === 2 || n === 3 ? n : null);

/** One submitted entry with its marks. `marked` is false for one nothing has scored yet, which can't hold a place. */
export interface MarkedEntry { teamId: string; code: string; briefId: string; total: number; marked: boolean; place: number | null }

/** Every submitted team's award. The Klymb team's own test entries (`notCounted`) get no certificate and take no one's place. */
export function awardsFor(entries: MarkedEntry[], placesIn: "problem" | "event", problemTitle: (briefId: string) => string, notCounted: readonly string[] = []): Map<string, Award> {
  const counted = entries.filter((e) => !notCounted.includes(e.code));
  return new Map(counted.map((e) => {
    if (placesIn === "event") return [e.teamId, { place: placeOf(e.place), problem: null }];
    const place = e.marked ? placeOf(rankAmong(e.total, counted.filter((o) => o.briefId === e.briefId).map((o) => o.total))) : null;
    return [e.teamId, { place, problem: place && problemTitle(e.briefId) }];
  }));
}

/** What the certificate says besides the name and its number. */
export interface CertificateWords {
  /** The orange line under CERTIFICATE. */
  banner: string;
  /** Under the name, leading into the event's own name. */
  reason: string;
  event: string;
  dates: string;
  /** Two digits, on the stub. */
  year: string;
}

/** "18–20 Dec 2026", on India time. */
export function eventDates(kickoffUtc: string, deadlineUtc: string): string {
  const [from, to] = [kickoffUtc, deadlineUtc].map((iso) => {
    const [day, month, year] = new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).split(" ");
    return { day, month: month.slice(0, 3), year };
  });
  if (from.year !== to.year) return `${from.day} ${from.month} ${from.year} – ${to.day} ${to.month} ${to.year}`;
  return from.month === to.month ? `${from.day}–${to.day} ${to.month} ${to.year}` : `${from.day} ${from.month} – ${to.day} ${to.month} ${to.year}`;
}

export function certificateWords(h: Pick<HackathonConfig, "name" | "kickoffUtc" | "deadlineUtc">, award: Award): CertificateWords {
  const dates = h.kickoffUtc && h.deadlineUtc ? eventDates(h.kickoffUtc, h.deadlineUtc) : "";
  const place = award.place && PLACES[award.place];
  return {
    banner: place ? `${place.toUpperCase()} PLACE` : "OF PARTICIPATION",
    reason: !place ? "for taking part in the" : award.problem ? `for taking ${place} place in ${award.problem} at the` : `for taking ${place} place in the`,
    event: h.name,
    dates,
    year: dates.slice(-2),
  };
}

/** The award on its own, for pages and lists: "First place, Context War", "Second place", "Participation". */
export function awardLabel(award: Award): string {
  if (!award.place) return "Participation";
  const place = PLACES[award.place];
  return `${place[0].toUpperCase()}${place.slice(1)} place${award.problem ? `, ${award.problem}` : ""}`;
}

/**
 * Printed on every certificate (user, 29 Dec), so it must keep working: the
 * weekend as one gesture, with the winners at the top and the next
 * hackathon's registration after them (public/hold-on, served by
 * next.config.ts).
 */
export const HOLD_ON_ADDRESS = "klymb.ai/hold-on";
/** Where to join the next hackathon, whichever that is, in the words beside a shared certificate. src/app/next sends it there. */
export const NEXT_ADDRESS = "klymb.ai/next";

/** One certificate, ready to draw. */
export interface HackathonCertificate { look: Look; name: string; id: string; words: CertificateWords; /** The page its QR code opens: the certificate's own. */ link: string }

/** All a certificate says, for anyone who can't see the picture. */
export const certificateAlt = ({ name, words }: Pick<HackathonCertificate, "name" | "words">) =>
  `Certificate presented to ${name} ${words.reason} ${words.event}, ${words.dates}. Sponsored by Xpectrum AI, issued by Klymb.ai. Relive the 48 hours: ${HOLD_ON_ADDRESS}`;

/** A registered name without the handle or roll number typed into it: "Asha Rao (asha99)" and "[07] Asha Rao" are both Asha Rao. A suggestion for an owner to check, never printed unseen. */
export const nameOnly = (name: string) =>
  name.replace(/[([{][^)\]}]*[)\]}]/g, " ").split(/\s+/).filter((w) => /\p{L}/u.test(w) && !/[^\p{L}\p{M}.'’-]/u.test(w)).join(" ");
