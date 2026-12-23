/**
 * The webinar follow-up funnel: when each extra email is due and what it says.
 * Pure (no database, no server-only), so the schedule and the wording can be
 * tested on their own. lib/webinar-flow sends them through the same scheduler
 * as the ticket, prep, join and recap emails.
 *
 * The funnel, for registrants who have not cancelled or stopped optional
 * messages. Everything after the class sells something, so it goes only to
 * people who agreed to course emails when they signed up (offer_at):
 *   warmup  2 days before   what to bring, for confirmed seats
 *   offer   the day after   All-Access, for people who have bought nothing
 *   offer2  2 days after    what is inside, for people who still have not
 *   offer3  3 days after    the last email about it (no countdown, no fake deadline)
 *   next    the day after   instead of the offers, for people who already bought:
 *                           where to continue, or the course they do not have yet
 *
 * A purchase, a cancellation or "Stop optional messages" removes a person from
 * every step still to come, because each send re-reads their row first.
 */
import { SUBSCRIPTION_NAME, SUBSCRIPTION_PATH, SUBSCRIPTION_PRICE, subscriptionRefund } from "./subscription";

export const FUNNEL_STEPS = ["warmup", "offer", "offer2", "offer3", "next"] as const;
export type FunnelStep = (typeof FUNNEL_STEPS)[number];
export const isFunnelStep = (step: string): step is FunnelStep => (FUNNEL_STEPS as readonly string[]).includes(step);

const minute = 60000, hour = 60 * minute;

/**
 * Each step's window, from the class's start or end. The scheduler runs in the
 * evening (IST), so every window holds at least one evening run, and the last
 * one closes 72 hours after the class, when the event's follow-ups end.
 */
export const FUNNEL_WINDOWS: Record<FunnelStep, { from: "start" | "end"; open: number; close: number }> = {
  warmup: { from: "start", open: -48 * hour, close: -26 * hour },
  offer: { from: "end", open: 20 * hour, close: 44 * hour },
  next: { from: "end", open: 20 * hour, close: 44 * hour },
  offer2: { from: "end", open: 44 * hour, close: 68 * hour },
  offer3: { from: "end", open: 68 * hour, close: 72 * hour },
};
/** The scheduler has nothing to send outside these times. */
export const FUNNEL_FIRST = -48 * hour;
export const FUNNEL_LAST = 72 * hour;

export interface FunnelSeat {
  state: "confirmed" | "waiting" | "cancelled";
  /** The ticket email has gone. */
  emailed: boolean;
  /** Not cancelled and has not stopped optional messages. */
  reachable: boolean;
  /** Agreed to course emails when signing up, and has not stopped them since. */
  offer: boolean;
  /** Has paid for any Klymb course or holds an active enrolment. */
  paid: boolean;
}

const inside = (step: FunnelStep, now: number, start: number, end: number) => {
  const w = FUNNEL_WINDOWS[step], at = w.from === "start" ? start : end;
  return now >= at + w.open && now < at + w.close;
};

/** The funnel steps due for this person now, before the dispatch log removes ones already sent. */
export function funnelDue(row: FunnelSeat, now: number, start: number, end: number): FunnelStep[] {
  if (row.state === "cancelled" || !row.reachable) return [];
  if (now < end) return row.state === "confirmed" && row.emailed && inside("warmup", now, start, end) ? ["warmup"] : [];
  if (!row.offer) return [];
  if (row.paid) return inside("next", now, start, end) ? ["next"] : [];
  return (["offer", "offer2", "offer3"] as const).filter((s) => inside(s, now, start, end));
}

export interface FunnelContext {
  root: string;
  slug: string;
  title: string;
  when: string;
  /** The person's ticket page. */
  ticket: string;
  /** Lines appended under the warmup: the ticket and the optional group. */
  links: string;
  /** Holds the All-Access subscription already. */
  allAccess: boolean;
}

const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");

/** The subject and plain-text body of a funnel email. Links stand on their own lines. */
export function funnelCopy(step: FunnelStep, c: FunnelContext): [string, string] {
  // Clicks through the ticket are counted (offer_clicked_at) before it opens the subscription page.
  const offer = c.ticket + "&view=offer";
  const terms = c.root + SUBSCRIPTION_PATH + "?utm_source=webinar&utm_campaign=" + c.slug;
  const price = rupees(SUBSCRIPTION_PRICE) + ", paid once";
  const includes = [
    "· Every Klymb.ai course, including the ones still to come",
    "· Mentorship and career guidance",
    "· " + subscriptionRefund.short,
  ].join("\n");
  switch (step) {
    case "warmup":
      return ["Saturday: bring one job post you like",
        c.title + "\n" + c.when +
        "\n\nIn one hour you will compare a CV with two real job posts using Claude Free, and build two Claude Skills you can keep." +
        "\nBefore Saturday: sign in to Claude Free, and save one job post you would like to apply for. Leave personal details out of anything you paste." +
        "\n\n" + c.links];
    case "offer":
      return ["After the class: keep going with " + SUBSCRIPTION_NAME,
        "Thank you for joining " + c.title + ". The two Skills from the class are yours to keep, free." +
        "\n\nIf you want structured courses and someone to guide you, " + SUBSCRIPTION_NAME + " opens everything on Klymb.ai for " + price + ":\n" + includes +
        "\n\nSee what is included and the refund conditions\n" + offer];
    case "offer2":
      return ["What is inside " + SUBSCRIPTION_NAME,
        "A quick look at what " + price + " opens:\n" + includes +
        "\n\nThe refund is simple: " + subscriptionRefund.headline + " " + subscriptionRefund.notAJob +
        "\n\nRead the full terms before you decide\n" + terms +
        "\n\nJoin " + SUBSCRIPTION_NAME + "\n" + offer];
    case "offer3":
      return ["Our last email about " + SUBSCRIPTION_NAME,
        "This is the last email we will send you about " + SUBSCRIPTION_NAME + " from this class. The price is the same for everyone: " + price + "." +
        "\n\nIf it is not for you right now, that is fine. The free bootcamp stays open\n" + c.root + "/challenges/claude?utm_source=webinar&utm_campaign=" + c.slug +
        "\n\nIf you would like to join\n" + offer];
    case "next":
      return c.allAccess
        ? ["Your next step on Klymb.ai",
          "Thank you for joining " + c.title + ". You already have " + SUBSCRIPTION_NAME + ", so every course is open for you." +
          "\n\nPick up where you left off\n" + c.root + "/dashboard?utm_source=webinar&utm_campaign=" + c.slug]
        : ["The next course for you on Klymb.ai",
          "Thank you for joining " + c.title + ". You already have a Klymb.ai course." +
          "\n\n" + SUBSCRIPTION_NAME + " adds every other course, including the ones still to come, with mentorship, for " + price + "." +
          "\n\nSee what is included\n" + offer];
  }
}
