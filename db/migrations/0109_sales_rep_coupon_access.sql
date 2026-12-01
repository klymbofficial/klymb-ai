-- ─────────────────────────────────────────────────────────────
--  Sales interns: coupon codes are switched on one intern at a time
--
--  coupons_on: whether this intern may make System Design coupon codes at
--  /sales/coupons. Off by default; an owner turns it on from Admin › Sales
--  team › the intern. coupon_min_price: their own lowest price, when it should
--  differ from the default in course.sales_coupon_rules (null = the default).
--
--  Turning it off stops new codes; codes already made keep working until
--  paused in Admin › Coupons.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.sales_reps
  add column if not exists coupons_on boolean not null default false,
  add column if not exists coupon_min_price integer check (coupon_min_price is null or coupon_min_price >= 1);
