-- ─────────────────────────────────────────────────────────────
--  Claude bootcamp: a few details after Google, before Day 0
--
--  After enrolling, a learner is asked for their phone (required) and
--  LinkedIn (optional, kept in the existing linkedin_slug / linkedin_url),
--  then offered the bootcamp WhatsApp group. Day 0 opens once that is done.
--
--  phone:              +<country code><number>, as the System Design form stores it.
--  whatsapp_joined_at: when they pressed Join on the WhatsApp step. Null when
--                      they chose "I'll join later" (we can't see the group itself).
--  details_done_at:    when they finished the steps. Null = not yet, so
--                      Day 0 sends them to the steps first.
--
--  Safe while the previous release is live: three nullable columns the
--  previous release never reads.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.learners add column if not exists phone text;
alter table course.learners add column if not exists whatsapp_joined_at timestamptz;
alter table course.learners add column if not exists details_done_at timestamptz;

alter table course.learners drop constraint if exists learners_phone_shape;
alter table course.learners add constraint learners_phone_shape
  check (phone is null or phone ~ '^\+[0-9]{8,15}$');
