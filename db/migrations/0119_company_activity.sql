-- ─────────────────────────────────────────────────────────────
--  Company activity: who set up, signed in and came back (user, 4 Dec 2026)
--
--  What HR sees on Insights and the Team page: each person's journey from
--  the welcome email to finishing a course, like HackerEarth's invite
--  statuses. See src/lib/company/activity*.ts.
--
--  company_member_days
--    One row per person, company and India-time day they were on the
--    workspace or signed in. Holds no pages, clicks or time spent: only
--    that they were there that day, the first and last time, and how many
--    sign-ins. Rows go with the company.
--
--  company_invite_sends
--    Every welcome email (first, Resend, automatic reminder) and what the
--    mailer said at once: sent, skipped (the address bounced or complained
--    before) or failed. `event_id` is the mailer's idempotency key, so a
--    later delivery report (delivered / bounced / complained) finds its row.
--    `reason` is the mailer's words, for Klymb staff only.
--
--  company_weekly_summaries
--    One row per company and week once the Monday email to its admins is
--    claimed, so a second run sends nothing.
--
--  companies.auto_invite_reminders / weekly_summary
--    The two automatic emails, each on by default, switched off on Insights.
--
--  Safe while the previous release is live: new tables and two columns with
--  defaults that it never reads. Idempotent.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.company_member_days (
  company_id uuid not null references course.companies (id) on delete cascade,
  email text not null
    constraint company_member_days_email_lowercase check (email = lower(email)),
  -- The day in India time (Asia/Kolkata).
  day date not null,
  first_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  signins int not null default 0
    constraint company_member_days_signins check (signins >= 0),
  primary key (company_id, email, day)
);

create index if not exists company_member_days_company_day_idx on course.company_member_days (company_id, day);

create table if not exists course.company_invite_sends (
  id bigint generated always as identity primary key,
  company_id uuid not null references course.companies (id) on delete cascade,
  email text not null
    constraint company_invite_sends_email_lowercase check (email = lower(email)),
  kind text not null
    constraint company_invite_sends_kind check (kind in ('invite', 'resend', 'auto_reminder')),
  event_id uuid not null unique,
  sent_at timestamptz not null default now(),
  outcome text not null
    constraint company_invite_sends_outcome check (outcome in ('pending', 'sent', 'skipped', 'failed')),
  reason text
    constraint company_invite_sends_reason_length check (reason is null or char_length(reason) <= 300),
  delivery text
    constraint company_invite_sends_delivery check (delivery is null or delivery in ('delivered', 'bounced', 'complained')),
  delivery_at timestamptz
);

create index if not exists company_invite_sends_person_idx on course.company_invite_sends (company_id, email, sent_at desc);

alter table course.companies
  add column if not exists auto_invite_reminders boolean not null default true,
  add column if not exists weekly_summary boolean not null default true;

create table if not exists course.company_weekly_summaries (
  company_id uuid not null references course.companies (id) on delete cascade,
  -- The Monday the summary is for, India time.
  week date not null,
  claimed_at timestamptz not null default now(),
  sent int not null default 0,
  primary key (company_id, week)
);
