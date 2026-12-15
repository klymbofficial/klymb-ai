Describe the user-visible problem and the resulting behavior.

## Acceptance evidence

- [ ] State what a user must be able to do, including invalid inputs and boundary cases.
- [ ] For a bug fix, show a regression test failing before the fix and passing afterward.
- [ ] Check every affected surface: form, server, catalog, learner view, email, metadata and support copy.
- [ ] Run `npm run verify:release`; report failures and skipped tests explicitly.
- [ ] Add automated success, invalid, boundary and empty/optional cases where relevant.
- [ ] Add or update Playwright coverage for machine-checkable browser behavior.
- [ ] Have a reviewer check the diff against the acceptance criteria.

Validation results and any remaining limitations:

## Manual QA for owner

- [ ] URL: <preview URL and path>
  Role/viewport: <learner/admin, desktop/mobile>
  Do: <short sequence of actions>
  Expect: <observable result>
  Pay attention to: <copy, spacing, clarity, loading/error state, or another visual risk>

Rollout or rollback notes, if needed:
