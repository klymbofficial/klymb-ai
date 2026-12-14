-- ─────────────────────────────────────────────────────────────
--  The workspace tour (user, 14 Dec 2026)
--
--  A company admin's first visit to their workspace opens an 8-step guided
--  tour. Skip or Finish sets tour_seen_at, and the tour never opens on its
--  own again (the account menu's "Take the tour" replays it any time).
--  Per membership, so it follows the person to any browser or device.
--
--  Admins who have already been in their workspace are marked as seen, so
--  only new admins get it. "Been in" is the same rule /admin/b2b-activity
--  uses for an admin's first sign-in: a visit day (0119), a used setup
--  link (0112), or something they did there in the audit log.
--
--  Additive only: one nullable column. The previous release ignores it.
--  Idempotent: the backfill only fills rows that are still empty.
-- ─────────────────────────────────────────────────────────────

alter table course.company_members
  add column if not exists tour_seen_at timestamptz;

update course.company_members m
   set tour_seen_at = now()
 where m.tour_seen_at is null
   and m.removed_at is null
   and exists (
     select 1 from course.company_member_roles r
      where r.company_id = m.company_id and r.email = m.email and r.role = 'admin'
   )
   and (
     exists (select 1 from course.company_member_days d where d.company_id = m.company_id and d.email = m.email)
     or exists (select 1 from course.company_setup_links l where l.company_id = m.company_id and l.email = m.email and l.used_at is not null)
     or exists (
       select 1 from course.admin_audit_log a
        where a.target = m.company_id::text and a.admin_email = m.email
          and a.action like 'company.%' and a.action not in ('company.create', 'company.update', 'company.hr_add')
     )
   );
