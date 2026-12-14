-- ─────────────────────────────────────────────────────────────
--  Which courses a company's Upskill page shows (user, 14 Dec 2026)
--
--  A Klymb admin sets, per company at /admin/companies, each course to
--  Show, Coming soon or Hide. Only the courses set to Coming soon or Hide
--  are stored, as { "<course slug>": "soon" | "hide" }; a course not in
--  the object shows as it does today. So every existing company, and any
--  course added later, keeps showing until an admin changes it.
--
--  Additive only: one column with an empty default. The previous release
--  ignores it. Idempotent.
-- ─────────────────────────────────────────────────────────────

alter table course.companies
  add column if not exists course_display jsonb not null default '{}'::jsonb;
