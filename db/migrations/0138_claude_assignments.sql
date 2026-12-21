-- ─────────────────────────────────────────────────────────────
--  Companies can assign the Claude AI Bootcamp
--
--  The bootcamp already runs on the learner app (course.learners and
--  course.day_submissions, 0035), and progress is read from there. Only the
--  two course checks on assignments need to allow 'claude' (user, 21 Dec).
--
--  Widening only: every existing row and all older code stay valid.
-- ─────────────────────────────────────────────────────────────

alter table course.company_assignments drop constraint if exists company_assignments_course;
alter table course.company_assignments add constraint company_assignments_course
  check (course in ('system-design','ai-engineering-beginners','content-integrity','genai-rag','agentic-ai-engineering','claude'));

alter table course.company_course_assignments drop constraint if exists company_course_assignments_course;
alter table course.company_course_assignments add constraint company_course_assignments_course
  check (course in ('system-design','ai-engineering-beginners','content-integrity','genai-rag','agentic-ai-engineering','claude'));
