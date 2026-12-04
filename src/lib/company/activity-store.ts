import type { Db } from "@/lib/db/client";
import { istDay } from "@/lib/company/journey";

/**
 * Writes for company activity (0119). Kept apart from the server-only wiring
 * so it can be tested against a real Postgres. Every function answers false
 * (or null) on a failed write and never throws: recording activity must never
 * stop someone signing in or an email going out.
 *
 * What is kept, on purpose, is small: that a person was on the workspace on a
 * day, the first and last time, and how many sign-ins. No pages, clicks or
 * time spent.
 */

/** Minutes between two writes of the same person's day, so a busy session isn't a write per page. */
export const SEEN_EVERY_MINUTES = 5;

/** The person was on this company's workspace now. */
export async function recordVisit(sql: Pick<Db, "run">, companyId: string, email: string, now = new Date()): Promise<boolean> {
  const { error } = await sql.run`
    insert into course.company_member_days as d (company_id, email, day, first_at, last_at)
    values (${companyId}::uuid, ${email}, ${istDay(now)}::date, ${now.toISOString()}, ${now.toISOString()})
    on conflict (company_id, email, day) do update
      set last_at = excluded.last_at
      where d.last_at < excluded.last_at - make_interval(mins => ${SEEN_EVERY_MINUTES})
  `;
  return !error;
}

/**
 * A sign-in by this email, counted for every company it is an active member
 * of. Anyone else (a learner signing in with Google) writes nothing.
 */
export async function recordSignin(sql: Pick<Db, "run">, email: string, now = new Date()): Promise<boolean> {
  const { error } = await sql.run`
    insert into course.company_member_days as d (company_id, email, day, first_at, last_at, signins)
    select m.company_id, m.email, ${istDay(now)}::date, ${now.toISOString()}, ${now.toISOString()}, 1
      from course.company_members m
     where m.email = ${email} and m.removed_at is null
    on conflict (company_id, email, day) do update
      set last_at = greatest(d.last_at, excluded.last_at), signins = d.signins + 1
  `;
  return !error;
}

export type InviteKind = "invite" | "resend" | "auto_reminder";
export type SendOutcome = "pending" | "sent" | "skipped" | "failed";

/** A welcome email that has just been handed to the mailer, and what the mailer said. */
export async function recordInviteSend(
  sql: Pick<Db, "run">,
  s: { companyId: string; email: string; kind: InviteKind; eventId: string; outcome: SendOutcome; reason?: string | null },
): Promise<boolean> {
  const { error } = await sql.run`
    insert into course.company_invite_sends (company_id, email, kind, event_id, outcome, reason)
    values (${s.companyId}::uuid, ${s.email}, ${s.kind}, ${s.eventId}::uuid, ${s.outcome}, ${s.reason?.slice(0, 300) ?? null})
    on conflict (event_id) do update set outcome = excluded.outcome, reason = excluded.reason
  `;
  return !error;
}

export type Delivery = "delivered" | "bounced" | "complained";

/**
 * The mailer's later report on one email, matched by its event id. A bounce
 * or complaint is never overwritten by a delivered that arrives after it.
 * True when a row was updated, false when none matched, null on error.
 */
export async function applyDeliveryReport(sql: Pick<Db, "run">, eventId: string, delivery: Delivery, at = new Date()): Promise<boolean | null> {
  const { data, error } = await sql.run`
    update course.company_invite_sends
       set delivery = ${delivery}, delivery_at = ${at.toISOString()}
     where event_id = ${eventId}::uuid
       and (delivery is null or delivery = 'delivered' or ${delivery}::text <> 'delivered')
  `;
  if (error) return null;
  return (data ?? 0) > 0;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DELIVERY_WORDS: Record<string, Delivery> = {
  delivered: "delivered", delivery: "delivered",
  bounced: "bounced", bounce: "bounced", hard_bounce: "bounced",
  complained: "complained", complaint: "complained", spam: "complained",
};

/**
 * The delivery reports in a mailer callback: `{ eventId, status }`, a list of
 * them, or `{ events: [...] }`. The event id is the one we sent (a "test:"
 * prefix from MAIL_REDIRECT_TO is dropped). Anything else is ignored, so an
 * "opened" or "clicked" report records nothing.
 */
export function parseDeliveryReports(json: unknown): { eventId: string; delivery: Delivery; at: Date | null }[] {
  const list: unknown[] = Array.isArray(json) ? json
    : json && typeof json === "object" && Array.isArray((json as { events?: unknown }).events) ? (json as { events: unknown[] }).events
    : [json];
  const out: { eventId: string; delivery: Delivery; at: Date | null }[] = [];
  for (const item of list.slice(0, 500)) {
    if (!item || typeof item !== "object") continue;
    const r = item as { eventId?: unknown; status?: unknown; at?: unknown };
    const id = typeof r.eventId === "string" ? r.eventId.replace(/^test:/, "") : "";
    const delivery = typeof r.status === "string" ? DELIVERY_WORDS[r.status.toLowerCase()] : undefined;
    if (!UUID.test(id) || !delivery) continue;
    const at = typeof r.at === "string" && !Number.isNaN(Date.parse(r.at)) ? new Date(r.at) : null;
    out.push({ eventId: id.toLowerCase(), delivery, at });
  }
  return out;
}
