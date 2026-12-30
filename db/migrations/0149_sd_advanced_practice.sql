-- ─────────────────────────────────────────────────────────────
--  Advanced System Design: practice saved to the account (user, 30 Dec)
--
--  The Advanced practice is self-paced: a learner opens any part of any lesson
--  in any order, and repeats it. This keeps what they finished, their best
--  score, and the drawing or written answer they were working on, so it is
--  there on their next visit and on any device.
--
--  sd_advanced_practice   one row per learner, lesson ("1.3") and part. `work`
--                         holds the board of "draw" or the text and ticks of
--                         "design", and is null for the other parts.
--
--  Separate from course.lesson_checks, which paces the 21-day course and its
--  refund: nothing here counts toward either.
--
--  Safe while the previous release is live: a new table it never reads.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.sd_advanced_practice (
  email text not null check (email = lower(email) and char_length(email) <= 320),
  lesson text not null check (lesson ~ '^[0-9]{1,2}\.[0-9]{1,2}$'),
  part text not null check (part in ('warm', 'quiz', 'build', 'estimate', 'draw', 'design', 'follow', 'notes')),
  -- When they first finished the part. Null while it is only started.
  done_at timestamptz,
  -- Their best try. Null for a part that has no score.
  score smallint check (score >= 0),
  total smallint check (total > 0),
  work jsonb check (octet_length(work::text) <= 60000),
  updated_at timestamptz not null default now(),
  primary key (email, lesson, part),
  check ((score is null) = (total is null)),
  check (score is null or score <= total)
);
