-- ─────────────────────────────────────────────────────────────
--  Hackathons: college links
--
--  An admin makes a short link per college, klymb.ai/h/<slug>. Opening it
--  counts a click, remembers the slug in the visitor's browser for 30 days
--  and shows /hackathons, where they pick either event. Whoever registers
--  afterwards, starting a team or joining one, is credited to that link on
--  their own member row, so each college's registrations can be counted per
--  event.
--
--  hackathon_links      one row per link: its slug, the college, its clicks
--  hackathon_members    + source_link: the slug the person came through
--
--  source_link is plain text, not a foreign key, so deleting a link never
--  touches a registration.
--
--  Safe while the previous release is live: a new table it never reads, and
--  a nullable column it never writes.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.hackathon_links (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 2 and 60),
  label text not null check (char_length(label) between 2 and 160),
  clicks integer not null default 0 check (clicks >= 0),
  created_by text not null,
  created_at timestamptz not null default now()
);

alter table course.hackathon_members add column if not exists source_link text;

alter table course.hackathon_members drop constraint if exists hackathon_members_source_link_length;
alter table course.hackathon_members add constraint hackathon_members_source_link_length
  check (source_link is null or char_length(source_link) <= 60);

create index if not exists hackathon_members_source_link_idx
  on course.hackathon_members (source_link) where source_link is not null;
