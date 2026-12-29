# Vibe Code to Production: edge cases and test cases

Source: Drive folder (33 lesson videos, 5 tool videos, Student Handbook, Program Outline).
Built on the same shared screens as AI for Project Managers (System Design look).
The introduction is free on the overview. Day 0 onward requires payment (₹499) or All-Access.

Result key: ✅ verified (how) · ⚠️ not verified here (why) · 🔧 found and fixed while testing.
Checked on 28 Dec 2026, on `next dev` against the young-shadow dev database. Nothing in production was touched.

## A. Content from Drive

| # | Edge case | Test | Result |
|---|-----------|------|--------|
| A1 | There is no video `02_…` (numbering goes 01, 03, 04 …) | Exactly the lessons the handbook lists, no gap | ✅ Day 0 to Day 21 in order (unit test) |
| A2 | Two copies of Day 11 Part B (`18_…Data_Rights.mp4` and `…_v2.mp4`) | Only one is used | ✅ `_v2` uploaded as `day-11-b.mp4`; the other is not used |
| A3 | Intro and setup are separate | The overview plays the intro. Day 0 starts with setup and keeps its previous resume position. | ✅ Course and resume tests |
| A3b | Day 0 repository | Open VibeKart below the videos and in Step 2 | ✅ Both links verified in the rendered player and notes |
| A4 | Days 4, 6, 8, 11, 14, 17, 18, 19, 20 have Part A and Part B | Both parts, in order; the day completes only after its quiz | ✅ unit test; in the browser the end of Part A started Part B, and the end of Part B opened the quiz |
| A5 | 5 tool videos are not in the handbook | On Day 0, optional, never block a day | ✅ "Optional · set up your tool" box; ending one doesn't open the quiz |
| A6 | Hinglish videos with no subtitle files | Player works without captions | ✅ no caption button, no .vtt request |
| A7 | No poster images in Drive | A poster cut from each video | ✅ 37 posters, each present (unit test) |
| A8 | Minutes in the handbook are approximate | Minutes match the real files | ✅ taken from the files |
| A9 | Module assessments have no answer key | Every answer set and explained | ✅ written and explained; **owner to review the key** |
| A10 | Prompts contain `<paste>` and `<your-app>` | Shown as text | ✅ code blocks |
| A11 | Hindi text and ₹ signs | Render correctly | ✅ |

## B. Videos in R2

| # | Edge case | Test | Result |
|---|-----------|------|--------|
| B1 | Upload fails half way | Every file's size in R2 equals the local size | ✅ 37/37 verified by size |
| B2 | File names with capitals and underscores | Stored as `vibe-code-to-production/<name>.mp4` | ✅ |
| B3 | Seeking (jumping ahead) | R2 answers a byte-range request with 206 | ✅ every file |
| B4 | Signed-out visitor opens a video | The intro plays. Setup, tool videos and later lessons require sign-in. | ✅ HTTP 206 for intro, 401 for setup, Codex and Day 1 |
| B5 | A file the course doesn't play (`not-a-video.mp4`, `../secret.mp4`) | 404 | ✅ both 404 |
| B5b | Signed in without course access | Only the intro plays | Paid lessons still require a seat and return 403 without one |
| B6 | Copied video link | Signed link expires (existing rule) | ✅ unchanged |
| B7 | Existing System Design / AI for PM videos | Untouched | ✅ only the new folder written |
| B8 | Videos are not committed to Git | Only posters in `public/videos/<slug>/` | ✅ `.mp4` ignored; no local copies, so the browser played from R2 |

## C. Course app (home, player, quiz, results, progress)

| # | Edge case | Test | Result |
|---|-----------|------|--------|
| C1 | Signed-out visitor opens the course link | Overview with price; "Buy" signs in with Google first | ✅ page has no course content; Buy is a sign-in form |
| C2 | Signed in, not bought | Overview; "Buy" opens Razorpay | ✅ overview; without payment keys it says "Payments are not available right now." |
| C2b | Already has the course and presses Buy (other tab, grant, All-Access) | No second charge | ✅ order route answers 409 and the page reloads into the course |
| C2c | Payment goes through | The course opens | ⚠️ no Razorpay keys on this computer; same verify + webhook path as Data Analyst, with the course added to the list that opens a seat |
| C3 | Progress on another device | Saved on the server | ✅ row in `course_progress` after the quiz |
| C4 | Day 0 first time | The two promises are asked once | ✅ 🔧 its button said "Start Day 1"; now "Start Day 0" |
| C5 | Day 1 before Day 0 is done | Locked | ✅ unit test and browser |
| C6 | Day 0 done today | Day 1 opens tomorrow | ✅ "Day 1 opens tomorrow"; unit test checks the next calendar day |
| C7 | Learner in another time zone | Uses their zone | ✅ existing shared pacing (same as AI for PM) |
| C8 | Video resumes | Each part resumes on its own | ✅ unit test (separate key per part) |
| C9 | Video ends | Part B, then the quiz | ✅ browser |
| C11 | Score exactly the pass mark | Passes | ✅ shared quiz rules (tested for AI for PM) |
| C12 | One below the pass mark | "Not passed yet", retake allowed | ✅ Module 1 at 7/10: "Not passed yet", answers explained, "Retake assessment" |
| C15 | Results | Every answer explained | ✅ |
| C17 | Module groups fold | 9 groups with the right day ranges | ✅ 🔧 titles wrapped one word per line on a laptop; the day range moved to the second line and the bar shows only from 1280 px |
| C18 | Module assessment | Opens only after the module's last day; handbook pass marks | ✅ locked until Days 1–3 were done, then open; 10/10 saved; pass marks 8/10, 10/12, 12/15, 8/10, 7/8, 7/8, 8/10 (unit test) |
| C18b | Someone saves an assessment score without doing the days | Refused | ✅ the save checks every module day has a done date |
| C19 | Badges and streak | Streak counts a passed assessment | ✅ Progress screen: 5-day streak, badges |
| C20 | AI for HR and AI for PM use the same screens | Still work | ✅ their tests pass; AI for PM opens as before |

## D. Look and layout

| # | Edge case | Test | Result |
|---|-----------|------|--------|
| D1 | Laptop width | Sidebar + content, nothing overlaps | ✅ checked at 1211 px |
| D2 | 375 px phone | No sideways scroll; main button sticks to the bottom | ✅ page width = screen width on overview, home and player |
| D3 | Long titles ("APIs, Background Work & Money") | Wrap, don't overflow | ✅ |
| D5 | Help button | Doesn't cover the main button | 🔧 covered the sticky quiz button on phones; it now ends before the help button |
| D6 | One red button per screen | | ✅ |
| D7 | 🔧 Overview "a day takes 60 minutes" | Text readable | 🔧 the "Watch" column was squeezed to 10% width; now two equal columns |
| D8 | 🔧 "Watch all 2 videos" | Plain words | 🔧 now "Watch both videos" |

## E. Site wiring

| # | Edge case | Test | Result |
|---|-----------|------|--------|
| E1 | Share on WhatsApp/LinkedIn/X | This course's own card | ✅ `check:share` passes; card shows "Vibe Code to Production · Video course · 21 days · Beginner" |
| E2 | Courses list | Card with the right link, marked paid | ✅ in `next dev`; **not on the live site** until it is added to `LIVE_COURSES` |
| E3 | Sitemap / robots | Listed once live | ✅ follows the same rule as AI for PM |
| E4 | `npm run build` | Passes | ✅ |
| E5 | Type check and tests | Pass | ✅ `tsc` and lint clean; 31 new tests pass. 3 old failures not from this work (duplicate migration numbers 0049/0107/0121, a hackathon date test, a missing local AI-engineering video) |
| E6 | Nothing reaches production | | ✅ migration 0146 (first numbered 0145) ran on young-shadow only; no deploy |
| E7 | The generic reader `/learn/courses/<course>/<day>` | Doesn't leak paid days | ✅ redirects to the course app, which checks payment |
| E8 | Database error while checking payment | Never opens the course | ✅ page, video route, save and order all fail closed |
