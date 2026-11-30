-- ─────────────────────────────────────────────────────────────
--  The Data Analyst course is sold
--
--  The course (src/data/courses/data-analyst) is paid: one fee, then all 16
--  modules open. It is sold like System Design, not like a 30-day track, so
--  a payment is a course.payments row whose track is 'data-analyst' and the
--  seat is a course.enrollments row with that course.
--
--  1. course.payments and course.enrollments now allow 'data-analyst'.
--  2. course.course_registrations holds what the buyer tells us when they
--     join: name, phone, city and experience, with the date they agreed to be
--     contacted about the course and its interview. It also records when
--     they asked for the interview the course promises to those who finish.
--
--  Safe while the previous release is live: it only widens two constraints
--  and adds a table the previous release never reads.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.payments drop constraint if exists payments_track_check;
alter table course.payments add constraint payments_track_check
  check (track in ('qa-engineer','l1-l2-support','project-manager','junior-developer','reporting-analyst','ai-product-manager','system-design','data-analyst'));

alter table course.enrollments drop constraint if exists enrollments_course_check;
alter table course.enrollments add constraint enrollments_course_check
  check (course in ('system-design','data-analyst'));

create table if not exists course.course_registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  email text not null
    constraint course_registrations_email_lowercase check (email = lower(email)),
  course text not null check (course in ('data-analyst')),
  name text not null check (char_length(name) between 1 and 120),
  -- +<country code><number>, as the payment window and WhatsApp want it.
  phone text not null check (char_length(phone) between 8 and 20),
  city text not null check (char_length(city) between 1 and 80),
  experience text not null check (char_length(experience) between 1 and 40),
  -- When they ticked "contact me about this course and my interview".
  consent_at timestamptz not null,
  -- Null until a finisher asks for the interview the course promises.
  interview_requested_at timestamptz,
  -- Ours: what happened to the request.
  interview_note text,
  unique (email, course)
);

create index if not exists course_registrations_interview_idx
  on course.course_registrations (interview_requested_at)
  where interview_requested_at is not null;
