<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

Never assume anything on your own, while making a decision always ask first if it involves any architectural changes or database changes or adding any new functionalities.

after each step give a summary what changes you have done in easy to understand language, what i need to verify on browser

if their is an migration required dont wait for my review perform it on young shadow db which is a developement db



<!-- END:nextjs-agent-rules -->

## Phone numbers never accept letters

Every phone or WhatsApp number field, on every form (learner, company, admin, sales, B2B, registration, checkout, anything new), must refuse letters. Use `src/lib/phone-input.ts` for both halves:

- **In the browser:** the box keeps only digits, spaces and one leading `+`. Use `type="tel"` and `inputMode="tel"`, and call `keepPhoneChars(e)` in its `onChange` (first, before reading `e.target.value` into state). `TextField` with `type="tel"` already does this.
- **On the server:** never read the digits out of a phone without first checking the text with `isPhoneText` (`phoneOf`, `mobileOf` and `phoneFromForm` already do). Use `phoneFromForm`, not `normalisePhone`, for anything a person typed. `normalisePhone` stays lenient only for imported sheets and the WhatsApp sync.

A new phone field without both halves is a bug. `tests/phone-input.test.ts` covers the rules.

## Regression and release checks

- Read `docs/development-quality.md` when changing a user journey. Define observable acceptance criteria, including invalid inputs and boundary cases.
- For a reported bug, reproduce it with a failing behavioral test before fixing it. Keep that test as a regression check.
- Challenge duration and ready-day limits come from `src/data/challenge-settings.ts`. Check public pages, catalog cards, learner views, emails, metadata and support copy when changing product facts.
- Use one editing agent per worktree. A handoff includes the goal, decisions, remaining work and checks actually run.
- Before calling a change release-ready, run `npm run verify:release` and report every failure or skipped check. Never bypass a failure to obtain a green result. Browser checks cover public journeys only; authenticated changes also need their own acceptance evidence.
- Express changed behavior as a small case matrix in automated tests: successful input, invalid input, lower and upper boundaries, and empty/optional input when relevant. Prefer table-driven loops so adding a case means adding one row rather than copying a test.
- Do not spend agent browser time manually reviewing a flow that Playwright can verify. Add or update the automated browser journey and run it. Then give the human owner a concise manual QA checklist with the exact preview URL, viewport or role, actions, expected result, and the visual or product details that need human judgment.
- Manual QA instructions must be specific enough to follow without reading the diff. Do not claim the owner checked them; leave them clearly marked as pending until the owner reports the result.
- Changes to `main` go through a pull request. Wait for `Tests, build and browser checks` to pass on the current PR revision before merging. This applies to Claude, Codex and human-authored changes. Never disable the workflow, remove a required check or use an admin bypass to merge failing changes.
