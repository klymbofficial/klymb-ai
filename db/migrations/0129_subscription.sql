-- ─────────────────────────────────────────────────────────────
--  The Klymb All-Access subscription is sold
--
--  One fee (₹2,000) opens every course sold by enrolment, today's and the
--  ones still to come, with mentorship, career guidance and placement
--  support. It is sold like the Data Analyst course: a payment is a
--  course.payments row whose track is 'subscription', the seat is a
--  course.enrollments row with that course, and what the buyer tells us at
--  checkout is a course.course_registrations row.
--
--  Access to each course follows from the active 'subscription' seat in
--  lib/access, so nothing here copies seats per course.
--
--  Safe while the previous release is live: it only widens three
--  constraints. Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.payments drop constraint if exists payments_track_check;
alter table course.payments add constraint payments_track_check
  check (track in ('qa-engineer','l1-l2-support','project-manager','junior-developer','reporting-analyst','ai-product-manager','system-design','data-analyst','subscription'));

alter table course.enrollments drop constraint if exists enrollments_course_check;
alter table course.enrollments add constraint enrollments_course_check
  check (course in ('system-design','data-analyst','subscription'));

alter table course.course_registrations drop constraint if exists course_registrations_course_check;
alter table course.course_registrations add constraint course_registrations_course_check
  check (course in ('data-analyst','subscription'));
