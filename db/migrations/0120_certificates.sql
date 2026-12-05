-- ─────────────────────────────────────────────────────────────
--  Course certificates
--
--  One row per learner per course, made once they pass and confirm the name
--  to print. The id is the certificate's public reference (KLY-7F3K-92QD):
--  the learner's own page and the public check page at /verify/<id> both
--  read it. The name is locked once issued. emailed_at is set when the
--  "your certificate is ready" mail is claimed, so it goes out once.
--  revoked_at lets the team withdraw one without deleting the record.
--
--  System Design first. `course` is not limited to a list so that later
--  courses need no migration.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.certificates (
  id text primary key
    constraint certificates_id_shape check (id ~ '^KLY-[0-9A-Z]{4}-[0-9A-Z]{4}$'),
  email text not null
    constraint certificates_email_lowercase check (email = lower(email)),
  course text not null
    constraint certificates_course_length check (char_length(course) between 1 and 80),
  name text not null
    constraint certificates_name_length check (char_length(name) between 2 and 80),
  -- The best score on the final when the certificate was issued.
  score smallint not null
    constraint certificates_score_range check (score between 0 and 100),
  -- When the final first reached the mark: the date printed on the certificate.
  passed_at timestamptz not null,
  issued_at timestamptz not null default now(),
  emailed_at timestamptz,
  revoked_at timestamptz,
  constraint certificates_one_per_course unique (email, course)
);
