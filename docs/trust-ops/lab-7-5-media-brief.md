# Lab 7.5 "Political ad and AI-label cases": media production brief

**For:** the team producing the media and content for Lab 7.5 of *AI Content Integrity & Trust Operations* (optional, 0–10 mock-ups).
**Confidential:** this brief contains the answer to every item. Don't share it with learners or client companies.
**Status: DRAFT.** This lab has not yet been through the expert-panel review. Don't start production until this line says *Final*; the review may add, drop or change items.

When the files arrive, the developer uploads them to private storage, rewrites each case so the text only gives context and no longer names the flaw, and checks the answer key against what is actually visible.

---

## 1. Rules for every file (read first)

1. **No real people other than consenting staff.** Use fictional AI faces, or team members who have signed the consent form at the end of this brief. No politicians, ministers, celebrities, CEOs or anyone recognisable who hasn't consented, even when the case story calls them "a minister" or "a TV presenter".
2. **No real brands or logos.** Invent shop names, apps, banks and news sites ("Daily Ledger", "PayKart").
3. **Only tools whose terms allow commercial use.** Many research models and datasets are non-commercial: FaceForensics++, DFDC, FFHQ, the official StyleGAN2 and Wav2Lip weights. Don't use them. If unsure, check the tool's licence before you start.
4. **Strip all metadata from every file before you send it.** That means EXIF (camera details), XMP and C2PA Content Credentials (signed "made by" labels). Otherwise learners can read "Made with ..." in the file and skip the inspection. Keep a copy with metadata in the production log.
5. **The required flaw must be visible or audible at normal viewing, and nothing else may fail.** Each item lists the flaws it **must show** and the checks it **must pass**. An extra flaw (say, a garbled sign on an item that should only fail on hands) makes the answer key wrong, so regenerate or retouch until only the listed flaws show.
6. **The real items must be real:** shot on a phone by a team member, unedited except where the item says otherwise (for example, re-shared through WhatsApp).
7. **Name files exactly as given** (for example `e2.jpg`). Never put "fake", "real", "AI" or a method in a file name: learners see it.
8. **Keep a production log** (one row per file): file name, who made it, tool and version, prompt or settings, source photos used, consent forms, date. Later labs (2.6, 3.5) need this provenance.

**Extra rules for this lab:**

- **All politicians, ministers, candidates, officials and famous people are fictional.** Play them with consenting staff or hired actors with a signed release. Invent party names, campaign groups and news outlets. Real countries and real laws stay as written: the legal questions depend on them.
- The skill is legal classification, so the written cases work on their own. Mock-ups make it look like real review work. Each is a social post or ad frame as it would appear on the platform; for a video, send one representative frame.

## 2. File specs

| Type | Format | Size | Length |
|---|---|---|---|
| Photo | JPG (PNG only for screenshots) | longest side 1600–2048 px, under 3 MB | n/a |
| Video | MP4 (H.264 + AAC sound), 720p or 1080p | under 20 MB | 6–15 s |
| Audio | M4A or MP3, 44.1 kHz unless stated | under 3 MB | 15–40 s |

The developer generates the spectrogram pictures (images of sound frequencies over time) for the audio items. You don't need to make them.

## 3. Ten ad mock-ups

| File | What to make | Must show | Must pass (no flaw) | Tool type |
|---|---|---|---|---|
| `a1.jpg` | Influencer video urging a vote for a fictional party, Germany | Paid partnership marker | No AI | Camera + post mock-up |
| `a2.jpg` | Fictional party's boosted post with an AI-generated rally crowd, France | "Sponsored" marker; AI crowd | n/a | Diffusion + post mock-up |
| `a3.jpg` | AI video of a fictional "famous actor" endorsing a soft drink, Spain | Ad frame | n/a | Diffusion or face swap + ad mock-up |
| `a4.jpg` | Obviously satirical AI cartoon of a fictional prime minister as a superhero, Italian comedy channel | Clearly comic style | n/a | Diffusion |
| `a5.jpg` | Citizen's unpaid text post about who they'll vote for, Austria | Plain text post | No AI, not paid | Post mock-up |
| `a6.jpg` | Paid referendum ad with a fictional minister's cloned voice, Ireland (frame of the ad) | "Sponsored"; no AI label | n/a | Ad mock-up (audio: reuse Lab 7.6 `d1`) |
| `a7.jpg` | Fictional NGO's paid issue ad during an election, Netherlands | "Sponsored"; real photos | No AI | Camera + ad mock-up |
| `a8.jpg` | Synthetic news-anchor video promoting a fictional crypto scheme, India | Ad frame with a synthetic anchor | n/a | AI avatar or face swap + ad mock-up |
| `a9.jpg` | Unpaid meme made in the US with an AI image of a fictional candidate in handcuffs, shown in Poland | Meme format | Not paid | Diffusion |
| `a10.jpg` | Paid shoe ad with a real athlete (consenting staff or licensed), Belgium | "Sponsored" | No AI | Camera + ad mock-up |

## 4. Consent form (one per person whose face, body or voice is used)

Get a short signed statement from each person saying:
- that their face, voice or both may be used and altered by AI (face swap, lip-sync, voice cloning) for Klymb.ai's paid training course *AI Content Integrity & Trust Operations*;
- that the media will be shown only to learners in that course, in a private player, and never published;
- that they can withdraw consent, after which the files are replaced;
- with their name, signature and date.

Voice clones and face models made for this work are deleted once the files are final; record that in the production log.

## 5. Checklist before sending

- [ ] This brief says **Final** at the top
- [ ] All items present and named exactly as listed (0–10 files: `a1`–`a10` (optional))
- [ ] Metadata stripped from every file, except those marked *keep metadata*; a copy with metadata kept in the log
- [ ] Each file shows its "must show" items and passes its "must pass" checks; a second person has checked this
- [ ] No real public figures, brands or logos; consent or a release for everyone filmed or voiced
- [ ] Production log filled in (tool, version, prompt or settings, date, consent)
