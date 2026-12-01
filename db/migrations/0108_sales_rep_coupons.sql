-- ─────────────────────────────────────────────────────────────
--  Sales interns make their own System Design coupon codes
--
--  An owner sets the limits once in Admin › Coupons: the lowest price an
--  intern's code may set, and the most people one intern code can be used by.
--  Interns then make codes at /sales/coupons; each code is live at once, in
--  course.sd_coupons with created_by = the intern's email, so checkout treats
--  it like any other code and owners can pause or remove it.
--
--  One row only (id is always true). No row means interns can't make codes.
--
--  Safe while the previous release is live: nothing reads this table yet.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.sales_coupon_rules (
  id boolean primary key default true check (id),
  min_price integer not null check (min_price >= 1),
  max_uses integer not null check (max_uses between 1 and 10000),
  updated_by text not null,
  updated_at timestamptz not null default now()
);

create index if not exists sd_coupons_created_by_idx on course.sd_coupons (created_by);
