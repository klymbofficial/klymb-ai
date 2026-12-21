-- ─────────────────────────────────────────────────────────────
--  ChatGPT Ads: who came, who registered, who paid, what it cost
--
--  course.ad_touches: one row per browser, per ad, per day in India, when a
--    page is opened from a ChatGPT Ads link (utm_source=chatgpt,
--    utm_medium=paid). Holds a random browser id and the tags, never an
--    email, IP address or full URL. offer or ad_id is null when the tag was
--    missing or not one of ours: that traffic shows as "unassigned".
--  course.ad_registrations: the first time a person completed an offer's
--    form after such a visit, paid or not.
--  course.payments.ad_touch_id: the ad visit an order came from.
--  course.payments.paid_at: when the payment was first verified. Older rows
--    stay null and are read by created_at.
--  course.payment_refunds: each refund Razorpay processed, with its amount,
--    so a partial refund is not counted as a full one. Keyed by Razorpay's
--    refund id, so a repeated webhook adds nothing.
--  course.ad_spend: what ChatGPT Ads actually charged, per ad per day,
--    entered or imported by an admin. A missing row means "not entered";
--    a day with no spend is an explicit 0.
--
--  Safe while the previous release is live: new tables and nullable
--  columns only. Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.ad_touches (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid not null,
  day date not null,
  landing text not null check (landing in ('system-design','subscription')),
  offer text check (offer in ('system-design','subscription')),
  ad_id text check (ad_id ~ '^[A-Za-z0-9_-]{1,64}$'),
  campaign text check (char_length(campaign) <= 60),
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
create unique index if not exists ad_touches_once_a_day
  on course.ad_touches (visitor_id, day, landing, coalesce(offer, ''), coalesce(ad_id, ''), coalesce(campaign, ''));
create index if not exists ad_touches_day_idx on course.ad_touches (day);

create table if not exists course.ad_registrations (
  email text not null check (char_length(email) <= 254),
  offer text not null check (offer in ('system-design','subscription')),
  touch_id uuid not null references course.ad_touches (id) on delete cascade,
  registered_at timestamptz not null default now(),
  primary key (email, offer)
);

alter table course.payments add column if not exists ad_touch_id uuid references course.ad_touches (id) on delete set null;
alter table course.payments add column if not exists paid_at timestamptz;

create table if not exists course.payment_refunds (
  refund_id text primary key check (char_length(refund_id) <= 100),
  razorpay_payment_id text not null check (char_length(razorpay_payment_id) <= 100),
  amount integer not null check (amount > 0),
  currency text not null,
  refunded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists payment_refunds_payment_idx on course.payment_refunds (razorpay_payment_id);

create table if not exists course.ad_spend (
  day date not null,
  ad_id text not null check (ad_id ~ '^[A-Za-z0-9_-]{1,64}$'),
  offer text not null check (offer in ('system-design','subscription')),
  amount_paise integer not null check (amount_paise >= 0),
  impressions integer check (impressions >= 0),
  clicks integer check (clicks >= 0),
  source text not null check (source in ('manual','import')),
  entered_by text not null,
  updated_at timestamptz not null default now(),
  primary key (day, ad_id)
);
