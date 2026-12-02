-- ─────────────────────────────────────────────────────────────
--  Course reminders (decided by the user 2 Dec 2026)
--
--  The library's "The climb" shows the nine upcoming AI Engineering
--  courses (Dec 2026 – Feb 2027). "Remind me" on one saves the person's
--  email against that course so we can write to them at kick-off.
--  See src/lib/upcoming/actions.ts and src/data/upcoming-courses.ts.
--
--    * One row per (email, course); asking twice is a no-op.
--    * `course_slug` is a slug from src/data/upcoming-courses.ts.
--    * `reminded_at` is set when the kick-off email has gone.
--
--  New table; the previous release reads nothing from it. Idempotent.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.course_reminders (
  email text not null
    constraint course_reminders_email_lowercase check (email = lower(email)),
  course_slug text not null
    constraint course_reminders_slug_shape check (course_slug ~ '^[a-z0-9-]{2,80}$'),
  source text not null default 'library',
  created_at timestamptz not null default now(),
  reminded_at timestamptz,
  primary key (email, course_slug)
);

create index if not exists course_reminders_slug_idx on course.course_reminders (course_slug);
