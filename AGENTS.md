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

# Shared course links show that course

A course link shared on WhatsApp, LinkedIn or X must show that course's own picture, title and description, never the site's "Become Job-Ready in 30 Days" card. This has broken before: a page with no share tags silently inherits the root layout's.

- Every page about a course (`/courses/…`, `/tracks/…`, `/challenges/…`, `/learn/…`) spreads `shareTags("<slug>", { title, description })` from `src/lib/share-card.ts` into its metadata. The picture comes from `src/app/share-card/[slug]/route.tsx`.
- Do not remove `shareTags` or a page's `opengraph-image.tsx` when redesigning, moving or replacing a course page. When a course gets a new address, the new page needs it too.
- Setting `openGraph` by hand on a page drops the inherited picture. Use `shareTags`.
- `npm run check:share` checks this and runs before every build, so a page without it cannot be deployed. If course pages move to a new folder, add the folder to `ROOTS` in `scripts/check-share-cards.mjs`. Never exempt a page to get a build through.
