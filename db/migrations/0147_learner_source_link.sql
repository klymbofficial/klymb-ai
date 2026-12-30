-- ─────────────────────────────────────────────────────────────
--  0147 — the link a challenge enrolment came from
--
--  The Claude bootcamp's Enroll button saves the tag on the link the person
--  opened (klymb.ai/challenges/claude?from=ig), for Sales › Ads & sources.
--  Null: enrolled before this, or by a form that doesn't record it.
--  Empty: they enrolled through a plain link with no tag.
--
--  Safe while the previous release is live: a nullable column it never
--  reads or writes. Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.learners add column if not exists source_link text;

alter table course.learners drop constraint if exists learners_source_link_length;
alter table course.learners add constraint learners_source_link_length
  check (source_link is null or char_length(source_link) <= 60);
