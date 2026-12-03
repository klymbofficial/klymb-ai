-- ─────────────────────────────────────────────────────────────
--  Claude bootcamp welcome: the phone is verified by OTP
--
--  phone_verified_at: when an Indian (+91) number was confirmed with a code
--  from MSG91 (the same OTP widget app.klymb.ai uses). Null = not verified.
--  Numbers outside India are saved without a code, as on app.klymb.ai, so
--  this stays null for them.
--
--  Safe while the previous release is live: one nullable column the
--  previous release never reads.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.learners add column if not exists phone_verified_at timestamptz;
