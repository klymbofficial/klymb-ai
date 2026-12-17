-- ─────────────────────────────────────────────────────────────
--  AI Content Integrity & Trust Operations: modules, checks and the final
--
--  The program goes live for companies (user, 17 Dec) as eight modules,
--  each with a video, notes, the learner workbook and a module check, then
--  a final assessment. Every scored attempt goes in course.lab_attempts
--  (0131), next to the labs, so one table holds a person's whole record:
--
--    '1.6', '2.6' …   a lab (practice), as before
--    '1.7'            Module 1's scored assessment (Form A or B in answers)
--    'check-1' …      a module check
--    'final'          the final assessment
--
--  The lab name's shape widens to allow the last two. Widening only: every
--  existing row and all older code stay valid. Idempotent.
-- ─────────────────────────────────────────────────────────────

alter table course.lab_attempts drop constraint if exists lab_attempts_lab_shape;
alter table course.lab_attempts
  add constraint lab_attempts_lab_shape check (lab ~ '^([0-9]{1,2}\.[0-9]{1,2}|check-[0-9]{1,2}|final)$');
