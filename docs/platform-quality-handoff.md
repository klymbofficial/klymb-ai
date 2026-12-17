# Platform quality worktree handoff

Branch: `codex/platform-quality-guardrails`

Base: `origin/main` at `fa09b19` (December 15, 2026).

Worktree: `/Users/byteninjaa/.codex/worktrees/platform-quality-guardrails/klymb-ai`

The user's goal is to catch cross-page inconsistencies and invalid input before they reach learners, while switching easily between Claude and Codex. Read `AGENTS.md` and `docs/development-quality.md` before continuing.

## Changes

- Moved challenge durations and Claude's ready-day count into `src/data/challenge-settings.ts`. Pages, catalog art, curriculum, emails, webinar copy, dashboard labels and progress totals use the shared facts. Claude remains 30 days, with Days 11–30 locked while being updated; other challenges remain 60 days.
- Fixed remaining stale duration wording in the footer, product menu, challenge listing and metadata, support answers and hackathon brief. Admin progress excludes Claude's historical submissions beyond Day 30.
- Preserved the existing letter filtering and server rejection for phone input. Added regression coverage, rejected overlong Indian numbers instead of truncating them, and rejected punctuation-only company/profile numbers.
- Added server-template tests and desktop/mobile Chromium browser tests. The browser suite caught the remaining footer label during implementation.
- Added `npm run verify:release`, a PR quality workflow, a review checklist and shared agent instructions. Both Claude and Codex must use a PR and wait for the quality check on its current revision before merging.
- Reconciled three pre-existing test failures with recorded changes: AI lesson videos, the internship date, and historical migration-prefix collisions. See the quality guide for evidence. No migration files or databases were changed.

## Verification

`npm run verify:release` passed on December 15, 2026:

- Banned-name check, generated route types, TypeScript and production build passed.
- Lint: no errors, four pre-existing warnings.
- Unit tests: 1,401 passed. Two coming-soon lesson cases skip because every lesson is now out. Seven database integration suites skip because `TEST_DATABASE_URL` is unset.
- Real welcome-email templates: 4 passed; no email sent.
- Production browser tests: 12 passed across desktop and mobile Chromium.

The seven database suites and authenticated enrollment, saved profiles, payment and permission journeys still need dedicated test-database acceptance coverage. The browser tests exercise public forms and marketing pages without submitting real data. There is no claim of a platform-wide bug-free audit.

## Continue

Review the PR diff and acceptance evidence before merging. The required GitHub status is `Tests, build and browser checks`; verify its enforcement under the repository's rules for `main`. A workflow file alone does not enforce merging restrictions, and changing those rules requires repository-admin access. No deployment is part of this handoff.

```sh
cd /Users/byteninjaa/.codex/worktrees/platform-quality-guardrails/klymb-ai
claude
```

Ask Claude: “Read docs/platform-quality-handoff.md, review this diff against the acceptance criteria, and report any remaining defects.”

To inspect locally, use `npm run dev -- --port 3297`. On desktop and mobile, check `/challenges`, `/challenges/claude`, `/courses`, `/webinar`, `/join` and `/internship`. Claude's course illustration and headings should say 30 days; phone fields should remove letters entered or pasted. The required dependencies are already installed in this worktree.
