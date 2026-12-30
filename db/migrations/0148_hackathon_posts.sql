-- ─────────────────────────────────────────────────────────────
--  Hackathons: the LinkedIn post contest (/hackathons/post-and-win)
--
--  Someone registered for a hackathon who built a project posts about it on
--  LinkedIn, tagging Klymb.ai and Xpectrum, and saves the post's link here.
--  One post per person per contest, and no post twice.
--
--  LinkedIn doesn't let us read a post's engagement, so an admin types in
--  its reactions, comments and reposts. They are empty until counted, and
--  emptied again when the person swaps in a different post.
--
--  A new table the previous release never reads, so it is safe while that
--  release is live.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.hackathon_posts (
  id uuid primary key default gen_random_uuid(),
  contest_id text not null check (char_length(contest_id) <= 64),
  email text not null constraint hackathon_posts_email_lowercase check (email = lower(email)),
  name text not null check (char_length(name) <= 120),
  post_url text not null check (char_length(post_url) <= 500),
  project_url text not null check (char_length(project_url) <= 500),
  reactions integer check (reactions >= 0),
  comments integer check (comments >= 0),
  reposts integer check (reposts >= 0),
  counted_by text,
  counted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (contest_id, email),
  unique (contest_id, post_url)
);
