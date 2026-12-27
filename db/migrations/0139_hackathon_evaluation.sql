-- ─────────────────────────────────────────────────────────────
--  Hackathons: evaluation (user, 22 Dec)
--
--  The hidden test cases live in the repo (src/data/hackathon/cases, server
--  only). These tables keep what each team scored on them, and an AI's draft
--  of the judge marks.
--
--  hackathon_case_results  one row per team per test case: the score out of
--                          100 for that case, the rubric parts or checks
--                          behind it, the team's reply when the case was
--                          sent to their API, and who scored it
--  hackathon_ai_reviews    one row per team: a free model's suggested marks
--                          on the three judge criteria, with its notes. A
--                          suggestion only; judges still save their own.
--
--  Safe while the previous release is live: two new tables it never reads.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.hackathon_case_results (
  team_id uuid not null references course.hackathon_teams (id) on delete cascade,
  case_id text not null check (char_length(case_id) <= 40),
  kind text not null check (kind in ('qualifying', 'live')),
  score numeric(5, 2) not null check (score between 0 and 100),
  parts jsonb not null default '{}'::jsonb,
  response jsonb,
  error text check (char_length(error) <= 300),
  source text not null check (source in ('auto', 'judge')),
  judge_email text,
  updated_at timestamptz not null default now(),
  primary key (team_id, case_id),
  constraint hackathon_case_results_judge check (source = 'auto' or judge_email is not null)
);

create table if not exists course.hackathon_ai_reviews (
  team_id uuid primary key references course.hackathon_teams (id) on delete cascade,
  model text not null check (char_length(model) <= 120),
  product smallint not null check (product between 0 and 10),
  prompting smallint not null check (prompting between 0 and 10),
  polish smallint not null check (polish between 0 and 10),
  notes text not null check (char_length(notes) <= 4000),
  checks jsonb not null default '{}'::jsonb,
  created_by text not null,
  created_at timestamptz not null default now()
);
