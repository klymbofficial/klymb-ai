# 26 December 2026 | Klymb.ai live workshop

Find jobs that fit your CV with Claude Free. The host presents live from 8:30 to 9:30 PM IST. Start the Meet room at 8:30 PM, admit guests manually and aim to finish by 9:25 PM. The host event contains the private Google Meet link. Never publish that link, ticket tokens, contact lists or access credentials.

## Release

The production build runs migrations by filename. Migration 0136 obtains a write lock, checks capacity and snapshots this event's registrations into course.webinar_backup_20261226 before creating the workflow tables. It verifies the snapshot in the same transaction. Do not restore over later signups. Roll back the application if needed and preserve the audit rows. The production app user must not have access to the backup.

## Scheduled steps

New reservations request an email during signup. Capacity is 95 live seats plus up to five waiting addresses at an event allowance of 600 email slots. Cancellations still count toward the address budget. No previously collected phone number or address gains marketing consent.

The existing Vercel scheduler calls /api/cron/webinar with CRON_SECRET on selected December dates only. The handler does no database work outside this event window. Remove this entry after the final catch-up. No Mac process needs to stay running.

| IST | Action |
| --- | --- |
| 25 Dec 8:30 PM | Preparation email with the lab |
| 26 Dec 7:30 PM | Private join ticket |
| 26 Dec 8:20 PM | WhatsApp only if separately authorized and configured. Bulk sending disabled. |
| 26 Dec 8:25 PM | Optional check-in starts. Opening a link never counts. |
| 26 Dec 8:30 PM | Confirmed ticket holders can open Meet. Access closes at 9:30 PM. |
| 26 Dec 9:45 PM | Lab recap including the remaining waitlist |
| 28 Dec 9:30 PM | Optional offer if enabled, only for opted-in confirmed registrations with no matched paid order or active subscription |

## Limits and recovery

Set WEBINAR_RUN and WEBINAR_INCLUDED_MAIL to the exact event slug, WEBINAR_MAIL_MODE to brevo-free and WEBINAR_INCLUDED_REMAINING to the total reserved event allowance. WEBINAR_MEET_URL is server-only. BREVO_API_KEY and MAIL_FROM must already be configured. Brevo must report one free plan with a positive send limit at each attempt. An event limit does not reserve provider credits. Check daily headroom, including unrelated site traffic. Never turn on a paid fallback. The optional offer also requires WEBINAR_OFFER equal to the slug. Keep it off without marketing permission. No ad publishing is performed.

Review /admin/webinars and the CSV for campaign, seat, check-in, offer click, matched subscription and delivery exceptions. An accepted API call does not establish inbox delivery. Reconcile review or stale running rows with the provider before any manual retry. Link previews do not count as clicks. Only a 30-day subscription match is attributed and it does not establish causation.

The local script is a backup only. Preview without --send. Actual sending also requires WEBINAR_DB_HOST matching the intended database and all event flags. Do not use development credentials for a live send. Never run in parallel with the hosted scheduler. Before enabling any WhatsApp wave, verify the sender, approved template and locale, signed STOP callbacks, contact suppression history, recipient limit and separate budget approval. The public forms do not request WhatsApp reminders in this release.

For isolated testing set TEST_WEBINAR_SOCKET to a private PostgreSQL socket directory under /private/tmp on port 57668 and run node --conditions=react-server --import tsx scripts/webinar-rehearsal.ts with no real provider credentials. This uses fictional registrations, creates and removes its own temporary database, and mocks outbound traffic.
