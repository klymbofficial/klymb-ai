-- ─────────────────────────────────────────────────────────────
--  Company setup links (decided by the user 2 Dec 2026)
--
--  The welcome email for a new company member carries a "Set up your
--  account" link. Opening it proves the person owns the mailbox, so no
--  emailed code is needed: they choose a password and are signed in.
--  See src/lib/company/setup-link.ts.
--
--    * Only the token's SHA-256 is stored, never the token itself.
--    * A link works for 7 days and once. Sending the welcome again (Resend
--      on the People page) voids that person's older unused links.
--    * Rows go with the company; a removed member's link is refused at use
--      because it checks for an active membership.
--
--  New table; the previous release reads nothing from it. Idempotent.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.company_setup_links (
  token_hash text primary key
    constraint company_setup_links_hash_shape check (token_hash ~ '^[0-9a-f]{64}$'),
  company_id uuid not null references course.companies (id) on delete cascade,
  email text not null
    constraint company_setup_links_email_lowercase check (email = lower(email)),
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists company_setup_links_email_idx on course.company_setup_links (email);
