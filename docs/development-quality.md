# Developing Klymb with Claude and Codex

The release standard is evidence that important user journeys work. No agent or test suite can promise a bug-free platform. Instructions help agents make good choices; automated checks and review make those choices verifiable.

## One feature, one worktree

Start from current `origin/main`. Keep one editing agent active in a worktree. Either tool can continue in the same directory; the next agent should first read `AGENTS.md`, the task's acceptance criteria and `git diff`. Share decisions and test results in a handoff, because conversation history does not transfer with the files.

## Before implementing

Write a few observable acceptance criteria. Include the successful journey, invalid input, boundaries and affected roles. For changes to a product fact such as duration or price, list all affected places: public page, course card, dashboard, lessons, progress, email, support answers and search metadata.

Examples for this worktree:

- Phone fields remove letters on typing and paste. The server independently rejects text containing letters. Overlong Indian numbers are rejected rather than truncated. Optional company phones may be empty, but punctuation alone is invalid.
- Claude is a 30-day challenge. Days 1–10 have content; Days 11–30 stay locked while being updated; Days 31–60 are unavailable. Its page, catalog and welcome email agree. Other challenges retain their 60 days.

## During implementation

1. Reproduce a reported bug with a failing behavioral test.
2. Fix the cause. Reuse `src/lib/phone-input.ts` and the existing validators. Read challenge lengths from `src/data/challenge-settings.ts`; do not duplicate them in new copy.
3. Put the cases in a data-driven test table and run the focused tests. Cover success, invalid input, lower and upper boundaries, and empty/optional input when relevant. Check the server independently of browser filtering.
4. Add or update a Playwright journey for the real page, including mobile when layout or input behavior matters. Unit tests do not prove that a form actually calls the helper.

Example case matrix:

| Case | Input | Expected |
| --- | --- | --- |
| Success | normal valid value | accepted and saved |
| Invalid | letters or malformed value | rejected with a useful error |
| Lower boundary | smallest allowed value | accepted or rejected according to the rule |
| Upper boundary | largest allowed value | accepted |
| Over boundary | one step above the maximum | rejected without truncation |
| Empty | blank optional or required field | handled according to the field rule |

Keep the matrix in the test code as an array and loop over it. Future cases then require one new row. CI runs the matrix on every pull request through `npm run verify:release`.

Keep historical identifiers such as `60-days-of-claude` stable unless a migration is deliberately planned. A lesson's sample “60-day appeals policy” is unrelated to the course's duration. Do not globally replace every occurrence of 60.

## Before merging

```sh
npm ci
npx playwright install chromium
npm run verify:release
```

`verify` checks banned names, generated Next.js types, TypeScript, lint, unit and server-template tests, then the production build. `test:e2e` tests that build in desktop and mobile Chromium on port 3297 (override with `E2E_PORT`). It starts its own server and refuses to reuse another worktree's server. These initial browser tests cover public phone forms and Claude's marketing surfaces; they do not cover authenticated enrollment, payment, or saving a profile.

The GitHub workflow `.github/workflows/quality.yml` runs this command for pull requests to `main` and pushes to `main`, without production secrets. It retains browser failure traces and screenshots. Installing the workflow alone does not block merging: configure the `Tests, build and browser checks` status as required in GitHub's branch rules, require a reviewed PR, and keep bypass access limited. This worktree does not change GitHub branch rules.

Use a second code review pass against the acceptance criteria: Claude can implement and Codex review, or the reverse. Ask for specific defects, missing negative cases and conflicting product copy. A reviewer should inspect the diff and automated evidence, not merely repeat the author's summary. The human owner approves the product behavior and release.

## Human browser review without agent browsing

Agents should automate behavior that can be asserted, then tell the owner what still needs human judgment. Do not use agent browser sessions for routine visual review. Put this checklist in the PR:

```md
### Manual QA for owner
- [ ] URL: <preview URL and path>
  Role/viewport: <learner/admin, desktop/mobile>
  Do: <short sequence of actions>
  Expect: <observable result>
  Pay attention to: <copy, spacing, clarity, loading/error state, or another visual risk>
```

Use separate rows only when the role, viewport, or risk changes. The agent reports automated results separately and leaves these boxes unchecked for the owner. If the owner finds a problem, add it as an automated regression case whenever the behavior is machine-checkable.

Failures are release blockers. Do not skip failing tests, weaken assertions to fit a bug, or say “verified” when a required check did not run. If an assertion is stale, confirm the intended product change in history before updating the expectation.

## Expanding coverage

Add automated acceptance journeys in priority order: sign-in and onboarding; enrollment and phone/profile saving; payment and access; lesson completion and progress; company permissions. Use a dedicated test database and test payment credentials for these; the public-page suite needs neither. Add a regression test for each production defect.

For each release, give the owner the exact changed journey to try in preview as a real learner and, when relevant, a company admin. Point out error messages, empty states, slow responses and mobile layout only where they are relevant to the change. After release, watch errors and failed sign-ins/enrollments/payments, with private user data excluded, and keep a rollback path. Expand coverage from observed failures and user feedback.

## Baseline failures investigated in this worktree

On `origin/main` at `fa09b19`, `npm test` reported 1,391 passed, 3 failed, 2 skipped:

- `tests/ai-eng-day2-rules.test.ts`: commit `15ae27d` deliberately replaced borrowed System Design videos with AI Engineering's own videos in both languages. The updated assertion requires exactly those four videos and rejects the former stand-ins and unreleased Day 3.
- `tests/course-schema.test.ts`: numeric prefixes 0049, 0107 and 0121 were already duplicated. `scripts/migrate.ts` records full filenames as primary keys, so existing filenames remain unchanged. The test freezes those exact historical collision groups and rejects any new or expanded collision; no migration or database was changed.
- `tests/internship.test.ts`: commit `0d5ab5a` deliberately moved the intake from December 1 to December 15. The expectation now checks the agreed December 15 date.

These assertions were updated only after checking the recorded product decisions and migration mechanism. Database-dependent tests that skip without test credentials are not evidence that the database paths work.
