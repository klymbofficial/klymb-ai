-- ─────────────────────────────────────────────────────────────
--  Vibe Code to Production is sold
--
--  One fee (₹499) opens the 21-day course. It is sold like the Data Analyst
--  course: a payment is a course.payments row whose track is
--  'vibe-code-to-production', and the seat is a course.enrollments row with
--  that course. The buyer signs in with Google and pays; there is no form,
--  so course.course_registrations is left as it is.
--
--  Day progress and module assessment scores are course.course_progress
--  rows, which take any course, so nothing changes there.
--
--  Safe while the previous release is live: it only widens two
--  constraints. Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.payments drop constraint if exists payments_track_check;
alter table course.payments add constraint payments_track_check
  check (track in ('qa-engineer','l1-l2-support','project-manager','junior-developer','reporting-analyst','ai-product-manager','system-design','data-analyst','subscription','vibe-code-to-production'));

alter table course.enrollments drop constraint if exists enrollments_course_check;
alter table course.enrollments add constraint enrollments_course_check
  check (course in ('system-design','data-analyst','subscription','vibe-code-to-production'));
