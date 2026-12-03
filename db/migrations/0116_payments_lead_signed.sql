-- ─────────────────────────────────────────────────────────────
--  Sales: buyers through an intern's link become Signed leads
--
--  lead_signed_at: when a paid order that came through an intern's link (or
--  their coupon) was put into Sales as a Signed lead owned by that intern.
--  Null = not done yet. The app does it when the payment comes in, and the
--  15-minute Sales sync catches up on any it missed, including every sale
--  made before this column existed.
--
--  Safe while the previous release is live: nothing reads this column yet.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.payments add column if not exists lead_signed_at timestamptz;

create index if not exists payments_intern_unsigned_idx
  on course.payments (created_at)
  where intern_code is not null and status = 'paid' and lead_signed_at is null;
