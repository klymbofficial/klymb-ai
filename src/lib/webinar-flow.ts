import "server-only";
import type { Db } from "@/lib/db/client";
import { googleCalendarLink, WEBINAR, webinarEnd, webinarStart } from "@/lib/webinar";
import { abtMailerReady, sendViaAbtMailer } from "@/lib/abt-mailer";
import { funnelCopy, funnelDue, isFunnelStep, type FunnelStep } from "@/lib/webinar-funnel";

type Person = { name: string; email: string; phone: string; role: string; org: string | null; question: string | null };
const clean = (v: unknown) => typeof v === "string" && /^[a-z0-9_-]{1,64}$/i.test(v) ? v.toLowerCase() : "";

/** The follow-up funnel (warmup, offers, next course) runs only for the event named here. */
export const funnelOn = () => process.env.WEBINAR_FUNNEL === WEBINAR.slug;

// Count even cancelled addresses because they may have already received mail.
// Each person can get 6 emails, or 8 with the funnel (warmup and up to three follow-ups).
export function rosterLimit() {
  const slots=Number(process.env.WEBINAR_INCLUDED_REMAINING);
  return Number.isSafeInteger(slots) && slots>=0 ? Math.floor(slots/(funnelOn() ? 8 : 6)) : WEBINAR.capacity;
}

export function reserve(sql: Db, r: Person, b: Record<string, unknown>) {
  return sql.scalar<string>`select course.reserve_webinar(${WEBINAR.slug}, ${r.email}, ${r.name},
    ${r.phone}, ${r.role}, ${r.org}, ${r.question}, ${clean(b.source) || "unknown"},
    ${clean(b.campaign)}, ${b.wa === true}, ${b.offer === true}, ${WEBINAR.capacity}, ${rosterLimit()})`;
}

export type Seat = { id: number; email: string; phone: string; token: string;
  state: "confirmed" | "waiting" | "cancelled"; emailed: boolean; wa: boolean;
  offer: boolean; paid: boolean; checked: boolean;
  /** Not stopped: optional messages (offers, follow-ups) may go. */
  reachable: boolean;
  /** Holds the All-Access subscription. */
  allAccess: boolean };
export type Step = "waiting" | "ticket" | "prep" | "join" | "whatsapp" | "recap" | FunnelStep;
type Outcome = "accepted" | "suppressed" | "failed" | "review";
export type Deliver = (s: Seat, step: Step) => Promise<Outcome>;
const minute = 60000, hour = 60 * minute, start = webinarStart(), end = webinarEnd();

export function due(row: Seat, now: number): Step[] {
  if (row.state === "cancelled") return [];
  if (row.state === "waiting") return now < start ? ["waiting"] : now >= end + 15*minute && now < end + 24*hour ? ["recap"] : [];
  if (now < end) {
    if (!row.emailed) return ["ticket"];
    const steps: Step[] = [];
    if (now >= start - 24 * hour && now < start - 3 * hour) steps.push("prep");
    if (now >= start - hour) steps.push("join");
    if (now >= start - 10 * minute && now < start && row.wa) steps.push("whatsapp");
    return steps;
  }
  if (now >= end + 15 * minute && now < end + 24 * hour) return ["recap"];
  return [];
}

/** Every email due now: the event's own, then the funnel's when it is on for this event. */
export function dueAll(row: Seat, now: number, funnel = funnelOn()): Step[] {
  const steps = due(row, now);
  return funnel ? [...steps, ...funnelDue(row, now, start, end)] : steps;
}

export function meetRoom() {
  const room = process.env.WEBINAR_MEET_URL ?? "";
  return /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/.test(room) ? room : "";
}

export function message(s: Seat, step: Step) {
  const root = "https://www.klymb.ai";
  const ticket = root + "/api/webinar/ticket?t=" + s.token;
  const when = WEBINAR.dateLabel + " · " + WEBINAR.timeLabel;
  const details = WEBINAR.title + " with Claude Free\n" + when;
  const links = "Your personal ticket\n" + ticket + "\nKeep this link private.";
  // Optional: the Klymb WhatsApp group for updates. Joining is the person's own choice.
  const group = WEBINAR.whatsappGroup ? "\n\nJoin the Klymb WhatsApp group for updates (optional)\n" + WEBINAR.whatsappGroup : "";
  const copy: Record<Exclude<Step, FunnelStep>, [string, string]> = {
    waiting: ["You’re on the waitlist", details + "\nAll live seats are taken. We’ll email you if a seat opens up." + group],
    ticket: ["Your ticket to Find Jobs That Fit Your CV", details + "\n" + links + "\n\nAdd to Google Calendar\n" + googleCalendarLink() + group],
    prep: ["Get ready to shortlist two jobs with Claude", details + "\nSign in to Claude Free before the class. We share a fictional CV, two sample jobs and two Skills during the session. Indeed sign-in is optional. Leave personal details out.\n\n" + links + group],
    join: ["Your link for the Claude job search masterclass", details + "\nOpen your ticket five minutes early. The room opens at the scheduled start.\n" + links],
    whatsapp: ["Workshop reminder", "Your Klymb.ai masterclass starts at " + WEBINAR.startLabel + ". Open your email ticket to join. Reply STOP to opt out."],
    recap: ["Your next job search with Claude",
      "Use Role, Context, Task and Format to compare two job posts. Check every claim against your CV before applying.\n\nContinue with the free bootcamp\n" + root + "/challenges/claude"],
  };
  const [subject, body] = isFunnelStep(step)
    ? funnelCopy(step, { root, slug: WEBINAR.slug, title: WEBINAR.title, when, ticket, links: links + group, allAccess: s.allAccess })
    : copy[step];
  const text = body + "\n\nKlymb.ai · Don’t want these emails? Stop optional messages here\n" + ticket + "&view=stop";
  const html = '<div style="max-width:560px;font:17px/1.6 Arial;color:#261917"><b>Klymb.ai</b><h2>' + subject +
    '</h2>' + text.split("\n").map(line => {
      const safe = line.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
      return line.startsWith("https://") ? '<a href="' + safe + '">Open ' + new URL(line).hostname + '</a>' : safe;
    }).join("<br>") + "</div>";
  return { subject, text, html };
}

/** One-click unsubscribe (RFC 8058): mail apps POST to the ticket, which stops optional messages. */
const unsubscribe = (s: Seat) => ({
  "List-Unsubscribe": "<https://www.klymb.ai/api/webinar/ticket?t=" + s.token + ">",
  "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
});

// Choose one existing transport. Ambiguous Brevo results are never retried automatically.
export const deliver: Deliver = async (s, step) => {
  const env = process.env;
  if (step === "whatsapp") {
    const response = await fetch(new URL("/api/v1/messages", env.WEBINAR_CRM_URL), {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { Authorization: "Bearer " + env.WEBINAR_CRM_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ to: s.phone, type: "template", template: {
        name: env.WEBINAR_WA_TEMPLATE, language: env.WEBINAR_WA_LANGUAGE || "en", params: [],
      } }),
    });
    return response.status === 201 && (await response.json()).data?.message_id ? "accepted" : "review";
  }
  if (env.WEBINAR_MAIL_MODE === "brevo-free") {
    // Reject paid, mixed, exhausted or unknown plans. Never fall back to another sender.
    const headers = { "api-key": env.BREVO_API_KEY!, "Content-Type": "application/json" };
    const account = await fetch("https://api.brevo.com/v3/account", {
      headers, cache:"no-store", redirect:"error", signal:AbortSignal.timeout(5000),
    });
    if (!account.ok) return "failed";
    const plan = (await account.json()).plan;
    if (!Array.isArray(plan) || plan.length !== 1 || plan[0]?.type !== "free" ||
      plan[0]?.creditsType !== "sendLimit" || !Number.isSafeInteger(plan[0]?.credits) || plan[0].credits < 1) return "failed";
    const {subject,text,html}=message(s,step);
    const response=await fetch("https://api.brevo.com/v3/smtp/email",{
      method:"POST", headers, redirect:"error", cache:"no-store", signal:AbortSignal.timeout(8000),
      body:JSON.stringify({sender:{name:"Klymb.ai",email:env.MAIL_FROM},to:[{email:s.email}],
        replyTo:{email:env.MAIL_REPLY_TO || env.MAIL_FROM}, subject,textContent:text,htmlContent:html,
        headers:unsubscribe(s), tags:["webinar."+step]}),
    }).catch(()=>null);
    if (!response) return "review";
    if (response.status === 429) return "failed";
    return response.status===201 && (await response.json().catch(()=>null))?.messageId ? "accepted" : "review";
  }
  if (env.WEBINAR_MAIL_MODE !== "included-abt") return "suppressed";
  const result = await sendViaAbtMailer({
    ...message(s, step), to: s.email, kind: "webinar." + step,
    idempotencyKey: [WEBINAR.slug, s.id, step].join(":"), headers: unsubscribe(s),
    from: { email: env.MAIL_FROM!, name: "Klymb.ai" }, replyTo: env.MAIL_REPLY_TO || env.MAIL_FROM!,
  });
  return result.status === "SENT" ? "accepted" : result.status === "SKIPPED" ? "suppressed" : "failed";
};

export function enabled(step: Step) {
  const e = process.env;
  if (e.WEBINAR_RUN !== WEBINAR.slug || !meetRoom() || WEBINAR.price) return false;
  if (step === "whatsapp") return !!(e.WEBINAR_WA_WAVE === WEBINAR.slug && e.WEBINAR_CRM_KEY &&
    e.WEBINAR_CRM_URL?.startsWith("https://") && e.WEBINAR_WA_LANGUAGE && e.WEBINAR_WA_TEMPLATE && e.WEBINAR_STOP_SECRET &&
    e.WEBINAR_WA_ACCOUNT && e.WEBINAR_STOP_CHECKED === WEBINAR.slug);
  if (e.WEBINAR_INCLUDED_MAIL !== WEBINAR.slug || !e.MAIL_FROM ||
    !Number.isSafeInteger(Number(e.WEBINAR_INCLUDED_REMAINING)) || rosterLimit()<WEBINAR.capacity) return false;
  if (isFunnelStep(step) && !funnelOn()) return false;
  if (e.WEBINAR_MAIL_MODE === "brevo-free") return !!e.BREVO_API_KEY;
  return !!(e.WEBINAR_MAIL_MODE === "included-abt" && abtMailerReady() && e.ABT_MAILER_URL?.startsWith("https://"));
}

async function seats(sql: Db, id: number | null) {
  const { data, error } = await sql.rows<Seat>`
    select r.id,r.email,r.phone,s.state,s.token,r.confirmation_sent_at is not null as emailed,
      s.checked_at is not null as checked,
      s.whatsapp_at is not null and s.stopped_at is null and not exists(
        select 1 from course.webinar_wa_stops where phone=r.phone
      ) and not exists(
        select 1 from course.webinar_registrations other join course.webinar_dispatch d on d.registration_id=other.id
        where other.webinar=r.webinar and other.phone=r.phone and other.id<>r.id and d.step='whatsapp'
      ) as wa,
      s.offer_at is not null and s.stopped_at is null as offer,
      s.stopped_at is null as reachable,
      exists(select 1 from course.payments p where p.email=r.email and p.status='paid')
      or exists(select 1 from course.enrollments e where e.email=r.email and e.status='active') as paid,
      exists(select 1 from course.enrollments e where e.email=r.email and e.course='subscription' and e.status='active') as "allAccess"
    from course.webinar_registrations r join course.webinar_seats s on s.registration_id=r.id
    where r.webinar=${WEBINAR.slug} and (${id}::bigint is null or r.id=${id}) order by r.id`;
  if (error) throw error;
  return data ?? [];
}

export async function tick(sql: Db, now: number, send?: Deliver, allow: (step: Step) => boolean = enabled, onlyEmail?: string) {
  const counts = { due: 0, accepted: 0, suppressed: 0, failed: 0, review: 0, blocked: 0 };
  // One snapshot for the whole run. Only eligible attempts need a write or a fresh permission check.
  const roster=await seats(sql,null);
  const history=await sql.rows<{id:number;step:string;status:string;attempts:number;age:number}>`
    select r.id,d.step,d.status,d.attempts,extract(epoch from (now()-d.touched_at)) as age
    from course.webinar_dispatch d join course.webinar_registrations r on r.id=d.registration_id
    where r.webinar=${WEBINAR.slug}`;
  if(history.error) throw history.error;
  const log=new Map((history.data ?? []).map(d=>[d.id+":"+d.step,d]));
  const limit=rosterLimit();
  if (roster.filter(s=>s.state==="confirmed").length>WEBINAR.capacity) throw new Error("Existing seats exceed capacity");
  for (const [index,row] of roster.entries()) {
    if (onlyEmail && row.email !== onlyEmail) continue;
    for (const step of dueAll(row, now)) {
      if (onlyEmail && step!=="ticket" && step!=="waiting") continue;
      const old=log.get(row.id+":"+step);
      const ticket=log.get(row.id+":ticket");
      if ((step==="prep" || step==="join") && ticket?.status==="accepted" && ticket.age<900 && send===deliver) continue;
      if (send===deliver && old?.status==="running" && process.env.WEBINAR_MAIL_MODE==="brevo-free") continue;
      if (old && (["accepted","suppressed","review"].includes(old.status) || old.attempts >= 3 ||
          old.age < 300 || step === "whatsapp")) continue;
      counts.due++;
      if (!send || !allow(step) || (send===deliver && step!=="whatsapp" && index>=limit)) { counts.blocked++; continue; }
      const claim = await sql.scalar<string>`insert into course.webinar_dispatch(registration_id,step,status,attempts,phone_wave)
        values(${row.id},${step},'running',1,${step==='whatsapp' ? WEBINAR.slug+row.phone : null})
        on conflict (registration_id,step) do update set claim_id=gen_random_uuid(),status='running',attempts=course.webinar_dispatch.attempts+1,touched_at=now()
        where course.webinar_dispatch.status in ('running','failed') and course.webinar_dispatch.attempts<3
          and (course.webinar_dispatch.status<>'running' or ${send!==deliver || process.env.WEBINAR_MAIL_MODE!=="brevo-free"})
          and course.webinar_dispatch.step <> 'whatsapp' and course.webinar_dispatch.touched_at < now()-interval '5 minutes' returning claim_id`;
      if (claim.error?.code === "23505") continue;
      if (claim.error) throw claim.error;
      if (!claim.data) continue;
      const fresh = (await seats(sql, row.id))[0];
      let status: Outcome = "suppressed";
      if (fresh && dueAll(fresh, send === deliver ? Date.now() : now).includes(step) && allow(step)) {
        try { status = await send(fresh, step); }
        catch { status = step === "whatsapp" ? "review" : "failed"; }
      }
      const done = await sql.run`with saved as (
        update course.webinar_dispatch set status=${status}, touched_at=now()
        where registration_id=${row.id} and step=${step} and claim_id=${claim.data} returning registration_id
      ) update course.webinar_registrations set confirmation_sent_at=now()
        where id in (select registration_id from saved) and ${step}='ticket' and ${status}='accepted'`;
      if (done.error) throw done.error;
      counts[status]++;
    }
  }
  return counts;
}
