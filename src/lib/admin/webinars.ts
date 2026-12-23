import "server-only";
import { getAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/db/client";

export interface WebinarRegistration {
  state: string;
  source: string;
  campaign: string;
  checked: boolean;
  clicked: boolean;
  converted: boolean;
  review: string | null;
  /** The emails that went to this person, comma separated: ticket, prep, offer, offer2... */
  sent: string | null;
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string;
  role: "student" | "working";
  org: string | null;
  question: string | null;
  confirmation_sent_at: string | null;
  /** Set once a paid webinar's seat is paid for; null for a free webinar and for an unfinished checkout. */
  paid_at: string | null;
  /** What the seat costs, in the smallest unit; null for a free webinar. */
  amount: number | null;
}

/** Everyone registered for one webinar, newest first. Null when the table isn't there yet (migration 0042 not run). */
export async function getWebinarRegistrations(webinar: string): Promise<WebinarRegistration[] | null> {
  // The connection can read the whole course schema, so authorisation is checked here.
  if (!(await getAdmin())) return [];
  const sql = db();
  if (!sql) return [];
  const { data, error } = await sql.rows<WebinarRegistration>`
    select r.id, r.created_at, r.name, r.email, r.phone, r.role, r.org, r.question, r.confirmation_sent_at, r.paid_at, r.amount,
       coalesce(s.state,'confirmed') as state, coalesce(s.source,'unknown') as source, coalesce(s.campaign,'') as campaign,
       s.checked_at is not null as checked, s.offer_clicked_at is not null as clicked,
       exists(select 1 from course.payments p where p.email=r.email and p.status='paid' and p.track='subscription'
        and p.updated_at >= r.created_at and p.updated_at < r.created_at + interval '30 days') as converted,
       (select string_agg(d.step || ' ' || d.status, ', ') from course.webinar_dispatch d where d.registration_id=r.id
         and (d.status in ('failed','review','suppressed') or (d.status='running' and d.touched_at<now()-interval '5 minutes'))) as review,
       (select string_agg(d.step, ',' order by d.step) from course.webinar_dispatch d where d.registration_id=r.id and d.status='accepted') as sent
      from course.webinar_registrations r left join course.webinar_seats s on r.id=s.registration_id
     where webinar = ${webinar}
     order by created_at desc
     limit 5000
  `;
  if (error) {
    console.error("webinar registrations read failed:", error.message);
    return null;
  }
  return data ?? [];
}

/** Names for webinars that have ended, which lib/webinar.ts no longer describes. Unknown ones show their slug. */
const PAST_WEBINARS: Record<string, string> = {
  "ai-tools-claude-2026-11": "System Design, live · Sat 21 Nov 2026 (India)",
};

export interface WebinarSummary {
  slug: string;
  label: string;
  registered: number;
  firstAt: string;
}

/** Every webinar that has sign-ups, newest first, so the admin can open a past one. Empty when the table isn't readable. */
export async function getWebinarList(current: { slug: string; label: string }): Promise<WebinarSummary[]> {
  if (!(await getAdmin())) return [];
  const sql = db();
  if (!sql) return [];
  const { data, error } = await sql.rows<{ slug: string; registered: number; first_at: string }>`
    select webinar as slug,
           -- Seats only: a paid webinar's unfinished checkouts aren't registrations.
           count(*) filter (where amount is null or paid_at is not null)::int as registered,
           min(created_at) as first_at
      from course.webinar_registrations
     group by webinar
     order by min(created_at) desc
  `;
  if (error) {
    console.error("webinar list read failed:", error.message);
    return [];
  }
  const list = (data ?? []).map((w) => ({
    slug: w.slug, registered: w.registered, firstAt: w.first_at,
    label: w.slug === current.slug ? current.label : (PAST_WEBINARS[w.slug] ?? w.slug),
  }));
  // The current webinar is always pickable, even before anyone signs up.
  if (!list.some((w) => w.slug === current.slug)) list.unshift({ slug: current.slug, label: current.label, registered: 0, firstAt: "" });
  return list;
}
