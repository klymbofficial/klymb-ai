-- ─────────────────────────────────────────────────────────────
--  Partners: creators and faculty who share the System Design course
--
--  course.partners: one row per creator or faculty member. Their link is
--  klymb.ai/p/<code>, a readable code an owner picks (PRATHAM). The link
--  carries their price, so buyers never type a coupon, and every sale through
--  it earns them commission_pct of what the buyer paid (0 is allowed, for a
--  faculty link that only gives students a lower price).
--
--  course.partner_code_aliases: a code a partner had before. Their old link
--  still opens the page and credits them.
--
--  course.partner_clicks: one row each time the link is opened, recorded on
--  the server, so it counts even when the visitor declines cookies.
--
--  course.payments.partner_id / partner_pct: the partner a purchase came
--  through, and their rate at that moment, so changing a rate later never
--  changes what past sales earned.
--
--  course.partner_payouts: what was paid to whom, for which month.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.partners (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{3,20}$'),
  name text not null check (length(name) between 1 and 120),
  kind text not null check (kind in ('creator', 'faculty')),
  -- What the buyer pays through this link, in rupees. Null: today's normal price.
  price integer check (price is null or price > 0),
  commission_pct integer not null default 20 check (commission_pct between 0 and 100),
  contact text check (contact is null or length(contact) <= 200),
  note text check (note is null or length(note) <= 500),
  active boolean not null default true,
  created_by text not null,
  created_at timestamptz not null default now()
);

create table if not exists course.partner_code_aliases (
  code text primary key check (code ~ '^[A-Z0-9]{3,20}$'),
  partner_id uuid not null references course.partners (id) on delete cascade,
  retired_at timestamptz not null default now()
);

create index if not exists partner_code_aliases_partner_idx on course.partner_code_aliases (partner_id);

create table if not exists course.partner_clicks (
  id bigserial primary key,
  partner_id uuid not null references course.partners (id) on delete cascade,
  at timestamptz not null default now()
);

create index if not exists partner_clicks_partner_idx on course.partner_clicks (partner_id, at);

alter table course.payments add column if not exists partner_id uuid references course.partners (id);
alter table course.payments add column if not exists partner_pct integer check (partner_pct is null or partner_pct between 0 and 100);

create index if not exists payments_partner_idx on course.payments (partner_id) where partner_id is not null;

create table if not exists course.partner_payouts (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references course.partners (id) on delete cascade,
  month date not null check (extract(day from month) = 1),
  amount integer not null check (amount > 0),
  method text not null check (method in ('upi', 'bank', 'other')),
  reference text check (reference is null or length(reference) <= 120),
  paid_at timestamptz not null default now(),
  created_by text not null
);

create index if not exists partner_payouts_partner_idx on course.partner_payouts (partner_id, month);
