-- ─────────────────────────────────────────────────────────────
--  Hackathons: working professionals may register, not only students
--
--  A student still gives a college and a graduation year. A professional
--  gives a company and a job title instead, so those two columns can now be
--  empty, and each person says which they are.
--
--  Safe while the previous release is live: every existing row is a student
--  with its college and year in place, and the previous release only ever
--  inserts students.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.hackathon_members add column if not exists participant_type text not null default 'student';
alter table course.hackathon_members add column if not exists company text;
alter table course.hackathon_members add column if not exists job_title text;

alter table course.hackathon_members alter column college drop not null;
alter table course.hackathon_members alter column graduation_year drop not null;

alter table course.hackathon_members drop constraint if exists hackathon_members_participant_type_check;
alter table course.hackathon_members add constraint hackathon_members_participant_type_check
  check (participant_type in ('student', 'professional'));

alter table course.hackathon_members drop constraint if exists hackathon_members_company_length;
alter table course.hackathon_members add constraint hackathon_members_company_length
  check (company is null or char_length(company) between 2 and 160);

alter table course.hackathon_members drop constraint if exists hackathon_members_job_title_length;
alter table course.hackathon_members add constraint hackathon_members_job_title_length
  check (job_title is null or char_length(job_title) between 2 and 120);

-- Each kind gives its own details.
alter table course.hackathon_members drop constraint if exists hackathon_members_profile_check;
alter table course.hackathon_members add constraint hackathon_members_profile_check
  check (
    (participant_type = 'student' and college is not null and graduation_year is not null)
    or (participant_type = 'professional' and company is not null and job_title is not null)
  );
