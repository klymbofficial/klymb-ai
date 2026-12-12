-- ─────────────────────────────────────────────────────────────
--  Companies can assign AI Engineering for Beginners
--
--  The second course Upskill tracks (user, 12 Dec), verified from each
--  person's GitHub repository (0123). Assignments were limited to
--  'system-design'; this widens the two course checks to allow
--  'ai-engineering-beginners' as well:
--
--    course.company_assignments         (0075)
--    course.company_course_assignments  (0030, kept in step by 0075's trigger)
--
--  Widening only: every existing row and all older code stay valid.
-- ─────────────────────────────────────────────────────────────

alter table course.company_assignments drop constraint if exists company_assignments_course;
alter table course.company_assignments
  add constraint company_assignments_course check (course in ('system-design', 'ai-engineering-beginners'));

alter table course.company_course_assignments drop constraint if exists company_course_assignments_course;
alter table course.company_course_assignments
  add constraint company_course_assignments_course check (course in ('system-design', 'ai-engineering-beginners'));
