-- ─────────────────────────────────────────────────────────────
--  Hackathons: the hidden test cases (user, 22 Dec)
--
--  This repo is public, so the cases and their answers are never committed.
--  They are generated into a git-ignored folder and uploaded as one file on
--  /admin/hackathon, which stores one row per brief here.
--
--  hackathon_cases   one row per event and brief: how it is scored (an API
--                    run, judge rubric or pass/fail checks) and its cases,
--                    each with its input and expected answer
--
--  Safe while the previous release is live: a new table it never reads.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.hackathon_cases (
  event_id text not null,
  brief_id text not null check (char_length(brief_id) <= 64),
  data jsonb not null,
  uploaded_by text not null,
  uploaded_at timestamptz not null default now(),
  primary key (event_id, brief_id)
);
