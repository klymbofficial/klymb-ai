-- ─────────────────────────────────────────────────────────────
--  Sales interns: a daily outreach target
--
--  daily_outreach: how many messages or calls an intern should make each day.
--  Set by an owner from Admin › Sales team › the intern; the intern sees it,
--  with today's count, on their Today page at /sales. Null = no daily target.
--
--  Safe while the previous release is live: nothing reads this column yet.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.sales_reps
  add column if not exists daily_outreach integer
    check (daily_outreach is null or daily_outreach between 1 and 1000);
