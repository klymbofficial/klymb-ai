-- ─────────────────────────────────────────────────────────────
--  Certificates made for learners who passed before certificates existed
--
--  issued_via says who chose the name: 'learner' typed it when claiming,
--  'catchup' means the team issued it from the name on their account, from
--  Admin → System Design → Certificates. A catch-up certificate's name can be
--  corrected once by its owner; name_fixed_at records that one fix.
--
--  Only adds columns with defaults, so code already live keeps working.
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.certificates
  add column if not exists issued_via text not null default 'learner',
  add column if not exists name_fixed_at timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'certificates_issued_via') then
    alter table course.certificates
      add constraint certificates_issued_via check (issued_via in ('learner', 'catchup'));
  end if;
end $$;
