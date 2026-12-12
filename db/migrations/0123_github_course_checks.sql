-- ─────────────────────────────────────────────────────────────
--  GitHub course checks: a day is done when the learner's repo shows it
--
--  AI Engineering for Beginners is verified from each employee's own GitHub
--  repository (user, 12 Dec). The employee installs our GitHub App on one
--  repo; every push to its default branch sends a webhook, we read the files
--  at that commit and run the day's rules (src/lib/github/day-rules.ts).
--
--  course.github_links: which repo a company member linked for a course.
--  One live link per (company, email, course); unlinking stamps unlinked_at
--  rather than deleting, so past checks keep their link.
--
--  course.course_day_checks: one row per check of one day at one commit,
--  from a push or a manual re-check. A day is complete from its first passed
--  check. Unique on (link, day, commit) so a redelivered webhook writes
--  nothing twice (inserts use on conflict do nothing).
--
--  Additive only. The application role gets these tables through the
--  default privileges set in 0002_grants.sql, so no grants here.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.github_links (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references course.companies (id) on delete cascade,
  email text not null,
  course text not null,
  installation_id bigint not null,
  repo_id bigint not null,
  repo_full_name text not null,
  linked_at timestamptz not null default now(),
  unlinked_at timestamptz
);

create unique index if not exists github_links_live_idx
  on course.github_links (company_id, email, course)
  where unlinked_at is null;

create index if not exists github_links_repo_idx
  on course.github_links (repo_id)
  where unlinked_at is null;

create table if not exists course.course_day_checks (
  id uuid primary key default gen_random_uuid(),
  link_id uuid references course.github_links (id) on delete cascade,
  company_id uuid not null,
  email text not null,
  course text not null,
  day int not null,
  commit_sha text not null,
  trigger text not null
    constraint course_day_checks_trigger_check check (trigger in ('push', 'manual')),
  passed boolean not null,
  results jsonb not null,
  checked_at timestamptz not null default now(),
  constraint course_day_checks_once unique (link_id, day, commit_sha)
);

create index if not exists course_day_checks_person_idx
  on course.course_day_checks (company_id, email, course, day);
