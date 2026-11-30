-- ─────────────────────────────────────────────────────────────
--  Data Analyst course: an optional LinkedIn profile on the join form
--
--  The interviewer sees it, so the interview can start from what the learner
--  has already done. Optional: null when they leave it blank.
--
--  Safe while the previous release is live: one nullable column the previous
--  release never reads.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.course_registrations add column if not exists linkedin text;

alter table course.course_registrations drop constraint if exists course_registrations_linkedin_length;
alter table course.course_registrations add constraint course_registrations_linkedin_length
  check (linkedin is null or char_length(linkedin) <= 200);
