-- ─────────────────────────────────────────────────────────────
--  System Design: feedback on the whole course (user, 28 Dec)
--
--  Learners reach it by a private link, /learn/system-design/feedback, signed
--  in with the email they enrolled with. It is separate from course.sd_feedback,
--  which is the short note after each day.
--
--  sd_course_feedback   one row per learner, so answering again changes their
--                       answers and never counts twice. `advanced` is only an
--                       interest in the Advanced course: it opens nothing.
--
--  Safe while the previous release is live: a new table it never reads.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.sd_course_feedback (
  email text primary key check (char_length(email) <= 320),
  name text check (char_length(name) <= 200),
  -- Lessons passed when they answered, of 21, read from the server.
  days_done smallint not null default 0 check (days_done between 0 and 21),
  rating smallint not null check (rating between 1 and 5),
  level text check (level in ('easy', 'right', 'hard')),
  skill_before smallint check (skill_before between 1 and 5),
  skill_now smallint check (skill_now between 1 and 5),
  helped text[] not null default '{}',
  improve text[] not null default '{}',
  improve_note text check (char_length(improve_note) <= 2000),
  words text check (char_length(words) <= 2000),
  -- They ticked that Klymb may show `words` with their first name.
  may_share boolean not null default false,
  advanced text not null check (advanced in ('yes', 'later', 'no')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sd_course_feedback_updated on course.sd_course_feedback (updated_at desc);
