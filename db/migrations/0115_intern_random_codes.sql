-- ─────────────────────────────────────────────────────────────
--  Interns: random link codes, with their old codes kept working
--
--  Codes used to be made from the intern's first name (ARCHI27), so the link
--  showed whose it was. New codes are random (K7Q2XM9P). This gives every
--  intern who still has a name-based code a new random one, and keeps the old
--  code in course.intern_code_aliases: a link someone already shared still
--  opens the page and credits the same intern, under their new code.
--
--  Past sales (course.payments.intern_code) and link opens keep the code they
--  were recorded with; the admin and intern pages read old codes through the
--  aliases, so nothing moves between interns.
--
--  While the previous release is live, an old link opens the page without
--  crediting anyone until the new release is out (a few minutes).
--
--  Idempotent: codes are swapped only on the first run; after that the
--  aliases table is not empty and the swap is skipped.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.intern_code_aliases (
  code text primary key check (code ~ '^[A-Z0-9]{4,20}$'),
  email text not null
    constraint intern_code_aliases_email_lowercase check (email = lower(email)),
  retired_at timestamptz not null default now()
);

create index if not exists intern_code_aliases_email_idx on course.intern_code_aliases (email);

do $$
declare
  r record;
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  fresh text;
begin
  -- Once codes have been swapped, never again: later interns already got random codes.
  if exists (select 1 from course.intern_code_aliases) then
    return;
  end if;
  for r in select c.code, c.email from course.intern_codes c loop
    loop
      fresh := '';
      for i in 1..8 loop
        fresh := fresh || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
      end loop;
      exit when not exists (select 1 from course.intern_codes where code = fresh)
            and not exists (select 1 from course.intern_code_aliases where code = fresh);
    end loop;
    insert into course.intern_code_aliases (code, email) values (r.code, r.email);
    update course.intern_codes set code = fresh where code = r.code;
  end loop;
end $$;
