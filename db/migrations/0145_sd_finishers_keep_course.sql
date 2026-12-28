-- ─────────────────────────────────────────────────────────────
--  System Design: finishers keep the course after their refund
--
--  Someone refunded for finishing was always meant to keep access (0020), but
--  nothing stamped finished_at, so the refund closed their seat. The refund
--  itself now stamps it (lib/payments). This reopens the seats closed before
--  that: bought, refunded, and all 21 lessons passed. finished_at is the day
--  they passed the last one. Seats revoked by hand are left alone.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

update course.enrollments e
   set status = 'active', finished_at = coalesce(e.finished_at, done.at), updated_at = now()
  from (
    select email, max(passed_at) as at
      from course.lesson_checks
     where course = 'system-design' and passed_at is not null
     group by email
    having count(distinct lesson) >= 21
  ) done
 where e.email = done.email and e.course = 'system-design'
   and e.status = 'refunded' and e.source = 'payment';
