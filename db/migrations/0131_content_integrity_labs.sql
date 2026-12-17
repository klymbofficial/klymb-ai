-- ─────────────────────────────────────────────────────────────
--  AI Content Integrity & Trust Operations: the labs
--
--  A company Upskill course (user, 15 Dec) made of the ten hands-on labs in
--  the training outline, simulated on made-up case files. Two changes:
--
--    1. Companies may assign 'content-integrity', so the two course checks
--       on assignments (0075, 0124) widen to allow it.
--    2. course.lab_attempts: one row per submitted lab attempt. Every try is
--       kept; the scoring happens on the server against the answer key in
--       src/data/trust-ops, and the row records what was sent, the score and
--       whether it reached the lab's pass mark.
--
--  Additive and widening only: every existing row and all older code stay
--  valid. Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.company_assignments drop constraint if exists company_assignments_course;
alter table course.company_assignments
  add constraint company_assignments_course check (course in ('system-design', 'ai-engineering-beginners', 'content-integrity'));

alter table course.company_course_assignments drop constraint if exists company_course_assignments_course;
alter table course.company_course_assignments
  add constraint company_course_assignments_course check (course in ('system-design', 'ai-engineering-beginners', 'content-integrity'));

create table if not exists course.lab_attempts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references course.companies (id) on delete cascade,
  email text not null
    constraint lab_attempts_email_lowercase check (email = lower(email)),
  course text not null
    constraint lab_attempts_course check (course in ('content-integrity')),
  -- The lab's number in the outline, such as '1.6' or '8.2'.
  lab text not null
    constraint lab_attempts_lab_shape check (lab ~ '^[0-9]{1,2}\.[0-9]{1,2}$'),
  answers jsonb not null,
  score integer not null constraint lab_attempts_score check (score >= 0),
  max_score integer not null constraint lab_attempts_max check (max_score > 0 and score <= max_score),
  passed boolean not null,
  submitted_at timestamptz not null default now()
);

create index if not exists lab_attempts_person_idx
  on course.lab_attempts (company_id, course, email, lab, submitted_at desc);
