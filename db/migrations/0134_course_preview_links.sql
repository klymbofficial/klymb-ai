-- ─────────────────────────────────────────────────────────────
--  Private course preview links, one per client, and what each client
--  does on theirs
--
--  The AI Content Integrity & Trust Operations preview (user, 17 Dec):
--  klymb.ai/course-preview/<code>, the whole course with no sign-in.
--
--  course.preview_links: one link per client, made by name in Admin ›
--  Preview links; switched off by setting revoked_at. The one row with no
--  code stands for the code in the CONTENT_INTEGRITY_PREVIEW_CODE setting:
--  the first link, sent before links were made in admin.
--
--  course.preview_events: what happened on a link: a page opened, active
--  seconds on a page, how far a module video was watched, a check, lab or
--  the final scored. Where (Vercel's city, region and country) and on what
--  (phone or desktop); never the IP. `visitor` is one browser, `visit` one
--  sitting in it (a new one after 30 quiet minutes). Paths are inside the
--  link (/modules/1), never with its code.
--
--  Additive only: nothing existing reads or changes. Idempotent.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.preview_links (
  id uuid primary key default gen_random_uuid(),
  course text not null default 'content-integrity'
    constraint preview_links_course check (course in ('content-integrity')),
  client text not null
    constraint preview_links_client check (char_length(btrim(client)) between 1 and 80),
  code text unique
    constraint preview_links_code check (code ~ '^[a-f0-9]{40}$'),
  created_by text
    constraint preview_links_created_by_lowercase check (created_by = lower(created_by)),
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

-- At most one row stands for the setting's code.
create unique index if not exists preview_links_setting_idx on course.preview_links ((true)) where code is null;

insert into course.preview_links (client)
select 'Original link'
 where not exists (select 1 from course.preview_links where code is null);

create table if not exists course.preview_events (
  id bigserial primary key,
  link_id uuid not null references course.preview_links (id) on delete cascade,
  visitor text not null
    constraint preview_events_visitor check (visitor ~ '^[a-f0-9]{16}$'),
  visit text not null
    constraint preview_events_visit check (visit ~ '^[a-f0-9]{16}$'),
  kind text not null
    constraint preview_events_kind check (kind in ('page', 'time', 'video', 'attempt')),
  path text not null
    constraint preview_events_path check (char_length(path) <= 80),
  detail jsonb not null default '{}'::jsonb,
  city text,
  region text,
  country text,
  device text
    constraint preview_events_device check (device in ('phone', 'desktop')),
  at timestamptz not null default now()
);

create index if not exists preview_events_link_idx on course.preview_events (link_id, at);
