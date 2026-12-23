alter table course.company_assignments drop constraint if exists company_assignments_course;
alter table course.company_assignments add constraint company_assignments_course
  check (course in ('system-design','ai-engineering-beginners','content-integrity','genai-rag','agentic-ai-engineering'));
alter table course.company_course_assignments drop constraint if exists company_course_assignments_course;
alter table course.company_course_assignments add constraint company_course_assignments_course
  check (course in ('system-design','ai-engineering-beginners','content-integrity','genai-rag','agentic-ai-engineering'));
alter table course.lab_attempts drop constraint if exists lab_attempts_course;
alter table course.lab_attempts add constraint lab_attempts_course check (course in ('content-integrity','genai-rag','agentic-ai-engineering'));

-- Concurrent submissions from two tabs must not spend the same final attempt twice.
create unique index if not exists agentic_ai_final_try
  on course.lab_attempts (company_id, email, (answers->>'attempt'))
  where course = 'agentic-ai-engineering' and lab = 'final';

alter table course.module_steps drop constraint if exists module_steps_course;
alter table course.module_steps drop constraint if exists module_steps_step;
alter table course.module_steps add constraint module_steps_course check (course in ('content-integrity','genai-rag','agentic-ai-engineering'));
-- Preserve existing Gen AI progress and keep the two courses independent.
alter table course.module_steps add constraint module_steps_step check (
  (course = 'content-integrity' and step in ('video','workbook')) or
  (course = 'agentic-ai-engineering' and module between 1 and 6 and (
    step in ('read:overview','read:summary','video:overview','video:summary') or
    step ~ ('^(read|video|lab):' || module || case when module = 6 then '-[1-3]$' else '-[1-5]$' end)
  )) or
  (course = 'genai-rag' and module between 1 and 7 and
    ((module <= 6 and step ~ '^lab:[1-6]-[1-5]$') or step ~ '^read:(overview|summary|[1-6c]-[1-5])$' or
      (module <= 5 and step ~ '^video:(overview|summary|[1-5]-[1-5])$')))
);
