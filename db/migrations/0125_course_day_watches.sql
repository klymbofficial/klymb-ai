-- ─────────────────────────────────────────────────────────────
--  Who has watched each day's video
--
--  AI Engineering for Beginners (user, 12 Dec): a day is complete only once
--  the person has watched its video AND a GitHub check of their repository
--  has passed (0123). One row per person, course and day, written the first
--  time the video is watched to the end (or nearly). Never updated after.
--
--  Additive only: nothing existing reads or changes.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.course_day_watches (
  company_id uuid not null references course.companies (id) on delete cascade,
  email text not null
    constraint course_day_watches_email_lowercase check (email = lower(email)),
  course text not null,
  day integer not null
    constraint course_day_watches_day check (day between 1 and 365),
  watched_at timestamptz not null default now(),
  constraint course_day_watches_pkey primary key (company_id, email, course, day)
);
