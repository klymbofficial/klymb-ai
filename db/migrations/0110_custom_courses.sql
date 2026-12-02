-- ─────────────────────────────────────────────────────────────
--  Custom courses (Klymb for Business)
--
--  A company describes what its people need to learn and shares its
--  documents; Klymb designs an outline from them, the company approves it,
--  and the Klymb team produces the narrated videos in the company's brand.
--  After each video a quiz is written from the narration, and after the last
--  one a final assessment across the course.
--
--    company_course_profile   what the company does, its learners, tone,
--                             words never to use, glossary, and how its
--                             videos look and say its name. One row each.
--    custom_course_requests   one course a company ordered, with its brief,
--                             status, outline and final assessment.
--    custom_course_docs       the text read from a document the company
--                             shared: for one request, or (request_id null)
--                             for its document library, used by every course.
--                             Only the text is kept, never the original file.
--    custom_course_lessons    one video of an approved course: its plan,
--                             script, video and subtitle files, and quiz.
--    company_api_keys         a company's API access key, kept only as a
--                             SHA-256 hash with its last 4 characters.
--
--  Status of a request:
--    draft → outlining → outline_ready → producing → delivered
--
--  Adds tables the previous release never reads, so it is safe while that
--  release is live.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

create table if not exists course.company_course_profile (
  company_id uuid primary key references course.companies (id) on delete cascade,
  industry text not null default '',
  about text not null default '',
  audience text not null default '',
  tone text not null default '',
  avoid text not null default '',
  -- One "term = meaning" per line; "term = meaning | said as" for pronunciation.
  glossary text not null default '',
  -- Video brand: the line across the top of every video, the company name
  -- as the narrator should say it, and the colours (#rrggbb).
  video_header text not null default '',
  spoken_name text not null default '',
  primary_color text
    constraint company_course_profile_primary check (primary_color is null or primary_color ~ '^#[0-9a-f]{6}$'),
  accent_color text
    constraint company_course_profile_accent check (accent_color is null or accent_color ~ '^#[0-9a-f]{6}$'),
  updated_at timestamptz not null default now(),
  updated_by text
);

create table if not exists course.custom_course_requests (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references course.companies (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  goal text not null default '',
  audience text not null default '',
  level text not null default 'beginner'
    constraint custom_course_requests_level check (level in ('beginner', 'intermediate', 'advanced')),
  -- 0 means "let Klymb decide".
  videos integer not null default 0 check (videos between 0 and 30),
  outcomes text not null default '',
  notes text not null default '',
  -- {per_lesson, final, final_count, pass_mark}
  quiz jsonb not null default '{"per_lesson": 4, "final": true, "final_count": 15, "pass_mark": 70}'::jsonb
    constraint custom_course_requests_quiz_object check (jsonb_typeof(quiz) = 'object'),
  status text not null default 'draft'
    constraint custom_course_requests_status check (status in ('draft', 'outlining', 'outline_ready', 'producing', 'delivered')),
  -- The outline as Markdown (# title, ## 1. Lesson, then its notes), and what
  -- the goal needs that the documents don't cover.
  outline text,
  gaps jsonb not null default '[]'::jsonb,
  outline_error text,
  outline_started_at timestamptz,
  -- {questions: [...], made_at}
  final_assessment jsonb,
  final_error text,
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  approved_by text,
  approved_at timestamptz,
  delivered_at timestamptz
);

create index if not exists custom_course_requests_company_idx on course.custom_course_requests (company_id, created_at desc);
create index if not exists custom_course_requests_status_idx on course.custom_course_requests (status);

create table if not exists course.custom_course_docs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references course.companies (id) on delete cascade,
  -- Null: the company's document library, added to every course.
  request_id uuid references course.custom_course_requests (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  kind text not null,
  bytes integer not null default 0,
  text text not null,
  created_by text not null,
  created_at timestamptz not null default now()
);

create index if not exists custom_course_docs_company_idx on course.custom_course_docs (company_id, request_id);

create table if not exists course.custom_course_lessons (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references course.custom_course_requests (id) on delete cascade,
  no integer not null check (no between 1 and 30),
  title text not null,
  objective text not null default '',
  covers text not null default '',
  facts jsonb not null default '[]'::jsonb,
  sources jsonb not null default '[]'::jsonb,
  -- [{id, say, source}]: what the narrator says, line by line, and where a
  -- company fact came from (shown to the Klymb team as "EDITOR: source:").
  script jsonb,
  script_status text not null default 'none'
    constraint custom_course_lessons_script_status check (script_status in ('none', 'draft', 'approved')),
  script_error text,
  -- Storage keys under custom-courses/, never URLs.
  video_key text,
  srt_key text,
  -- {questions: [...], made_at, script_hash}
  quiz jsonb,
  quiz_error text,
  updated_at timestamptz not null default now(),
  unique (request_id, no)
);

create table if not exists course.company_api_keys (
  company_id uuid primary key references course.companies (id) on delete cascade,
  key_hash text not null unique,
  last4 text not null,
  created_by text not null,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);
