-- ─────────────────────────────────────────────────────────────
--  AI Content Integrity: who has watched each module's video and read
--  its workbook
--
--  The module checklist (user, 17 Dec): "Watch the video" and "Read the
--  workbook" tick off as the learner does them. One row per person, module
--  and step, written the first time: the video played to (nearly) the end,
--  the workbook read to its last page. Never updated after. Neither is
--  needed to complete a module (the check is); they show the learner and
--  the admin what has been done.
--
--  Additive only: nothing existing reads or changes. Idempotent.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.module_steps (
  company_id uuid not null references course.companies (id) on delete cascade,
  email text not null
    constraint module_steps_email_lowercase check (email = lower(email)),
  course text not null
    constraint module_steps_course check (course in ('content-integrity')),
  module integer not null
    constraint module_steps_module check (module between 1 and 50),
  step text not null
    constraint module_steps_step check (step in ('video', 'workbook')),
  done_at timestamptz not null default now(),
  constraint module_steps_pkey primary key (company_id, email, course, module, step)
);
