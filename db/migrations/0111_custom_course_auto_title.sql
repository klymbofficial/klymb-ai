-- ─────────────────────────────────────────────────────────────
--  Custom courses: a name Klymb chose
--
--  A company can now start a course by writing one message (and attaching
--  documents). Its name and level are then chosen with the outline, once,
--  and replaced when the outline is designed again, until the company edits
--  the brief itself; title_auto says the name is still Klymb's.
--
--  Adds a column with a default the previous release never reads, so it is
--  safe while that release is live.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.custom_course_requests add column if not exists title_auto boolean not null default false;
