import "server-only";
import { getJoinVisits } from "@/lib/admin/analytics";
import { getKlymbAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/db/client";
import { courseName } from "@/lib/admin/people";
import { ALL_HACKATHONS } from "@/data/hackathon";
import { challengeSource, hackathonLink, notSaved, paymentLink, sourceReport, webinarLink, type OtherSignup, type SourceLead, type SourcePayment } from "@/lib/lead-sources";
import { istToday } from "@/lib/sales";

/** A registration as the database gives it: which form, and whatever that form keeps about its link. */
interface SignupRow extends Omit<OtherSignup, "what" | "link"> { form: string; ref: string | null; tag: string | null; label: string | null }

/** What each form is called, and the link it saved. */
function signup({ form, ref, tag, label, ...r }: SignupRow): OtherSignup {
  if (form === "webinar") return { ...r, what: `Webinar · ${ref}`, link: webinarLink(tag, label) };
  if (form === "hackathon") return { ...r, what: ALL_HACKATHONS.find((h) => h.eventId === ref)?.name ?? "Hackathon", link: hackathonLink(tag, label) };
  const what = form === "course" ? courseName(ref ?? "") : form;
  return { ...r, what, link: form === "course" && ref ? challengeSource(ref, what, tag) : notSaved(what) };
}

export type SourcesReport = ReturnType<typeof sourceReport> & { ok: boolean; visitsKnown: boolean };

/**
 * Every registration, and what each ad and link brought in, over the last `days` IST days, today included.
 * Holds names and numbers, and earnings, so it is for the Klymb account alone.
 * `ok` is false when the database didn't answer, so the page never shows a false zero.
 */
export async function getLeadSources(days: number): Promise<SourcesReport> {
  const none = { ok: false, visitsKnown: false, links: [], people: [] };
  if (!(await getKlymbAdmin())) return none;
  const sql = db();
  if (!sql) return none;
  const to = istToday();
  const from = istToday(new Date(Date.now() - (days - 1) * 864e5));

  const since = `${from}T00:00:00+05:30`;
  const [leads, payments, others, visits] = await Promise.all([
    // Every join form, whenever it was sent: a payment today may follow last month's form.
    sql.rows<SourceLead>`
      select l.id, l.created_at, l.name, l.phone, l.email, l.org, l.stage, l.source_detail, l.notes,
             array(
               select lower(l.email) where l.email is not null
               union select lower(r.email) from course.registrations r
                where l.phone is not null and right(regexp_replace(r.phone, '\\D', '', 'g'), 10) = right(l.phone, 10)
               union select lower(p.email) from course.sd_preregistrations p
                where l.phone is not null and right(regexp_replace(p.phone, '\\D', '', 'g'), 10) = right(l.phone, 10)
             ) as emails
        from course.sales_leads l
       where l.source_detail like 'Join form%' or l.notes ~* 'join form [0-9]{4}-[0-9]{2}-[0-9]{2}'
       order by l.created_at desc
       limit 5000`,
    sql.rows<SourcePayment & Parameters<typeof paymentLink>[0]>`
      select p.email, p.campaign, p.status, p.created_at, p.track, p.coupon_code as coupon,
             coalesce(p.amount_inr, case when p.currency = 'INR' then p.amount else 0 end) as amount,
             s.name, s.phone, pt.code as partner_code, pt.name as partner_name, p.intern_code, rep.name as intern_name,
             p.referrer_email is not null as referred, p.added_by is not null as by_hand
        from course.payments p
        left join course.sd_preregistrations s on lower(s.email) = lower(p.email)
        left join course.partners pt on pt.id = p.partner_id
        left join course.intern_codes ic on ic.code = p.intern_code
        left join course.sales_reps rep on rep.email = ic.email
       where p.hidden_at is null and p.created_at >= ${since}`,
    // Every other form. An unfinished course registration is left out once a payment for it exists: that is the same person.
    sql.rows<SignupRow>`
      select 'w' || r.id as id, r.created_at, r.name, r.email, r.phone, r.org, 'webinar' as form, r.webinar as ref, s.source as tag, s.campaign as label, null::text as "leadId", null::text as stage
        from course.webinar_registrations r left join course.webinar_seats s on s.registration_id = r.id where r.created_at >= ${since}
      union all
      select 'h' || m.id, m.created_at, m.name, m.email, m.phone, coalesce(m.college, m.company), 'hackathon', m.event_id, m.source_link, k.label, null, null
        from course.hackathon_members m left join course.hackathon_links k on k.slug = m.source_link where m.created_at >= ${since}
      union all
      select 'l' || l.id, l.created_at, l.name, l.email, l.phone, null, 'course', l.track, l.source_link, null, null, null
        from course.learners l where l.created_at >= ${since}
      union all
      select 'c' || c.id, c.created_at, c.name, c.email, c.phone, coalesce(c.college, c.company), 'course', c.course, null, null, null, null
        from course.course_registrations c where c.created_at >= ${since}
         and not exists (select 1 from course.payments p where p.track = c.course and lower(p.email) = lower(c.email))
      union all
      select 'a' || a.id, a.created_at, a.name, a.email, a.phone, a.org, 'Internship', null, null, null, null, null
        from course.internship_applications a where a.created_at >= ${since}
      union all
      select 's' || l.id, l.created_at, l.name, l.email, l.phone, l.org, case l.created_by when 'org-form' then 'For organisations' else 'Free counselling' end, null, null, null, l.id::text, l.stage
        from course.sales_leads l where l.created_by in ('counseling-form', 'org-form') and l.created_at >= ${since}`,
    getJoinVisits(from, to),
  ]);
  const error = leads.error ?? payments.error ?? others.error;
  if (error) {
    console.error("lead sources read failed:", error.code, error.message);
    return none;
  }
  return { ok: true, visitsKnown: visits !== null, ...sourceReport({ from, to, leads: leads.data ?? [], payments: (payments.data ?? []).map((p) => ({ ...p, course: courseName(p.track), link: paymentLink(p) })), others: (others.data ?? []).map(signup), visits }) };
}
