-- ─────────────────────────────────────────────────────────────
--  Sales team: a monthly sign-up target for each intern
--
--  One row per intern per month: how many of their leads they should move to
--  Signed that month. Set from Admin › Sales team › the intern's page; the
--  team table and the intern's page show their pace against it.
--
--  Safe while the previous release is live: nothing reads this table yet.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.sales_rep_targets (
  email text not null
    constraint sales_rep_targets_email_lowercase check (email = lower(email)),
  -- First day of the month.
  month date not null check (extract(day from month) = 1),
  signups integer not null check (signups between 0 and 10000),
  set_by text not null,
  updated_at timestamptz not null default now(),
  primary key (email, month)
);
