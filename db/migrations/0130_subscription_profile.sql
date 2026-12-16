-- ─────────────────────────────────────────────────────────────
--  Where a subscriber is now: study or work details
--
--  The /subscription form asks different things by stage:
--    Student  → college, branch and year of study
--    Fresher  → college and branch
--    Working  → company and role
--  They are kept on the buyer's course.course_registrations row. All
--  nullable: the Data Analyst course never fills them, and the app
--  checks which ones each stage needs.
--
--  Safe while the previous release is live: it only adds nullable
--  columns. Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.course_registrations add column if not exists college text;
alter table course.course_registrations add column if not exists branch text;
alter table course.course_registrations add column if not exists study_year text;
alter table course.course_registrations add column if not exists company text;
alter table course.course_registrations add column if not exists job_role text;

alter table course.course_registrations drop constraint if exists course_registrations_profile_length;
alter table course.course_registrations add constraint course_registrations_profile_length check (
  (college is null or char_length(college) <= 120)
  and (branch is null or char_length(branch) <= 80)
  and (study_year is null or char_length(study_year) <= 20)
  and (company is null or char_length(company) <= 120)
  and (job_role is null or char_length(job_role) <= 80)
);
