# Lab 8.2 "Live incident (capstone)": media production brief

**For:** the team producing the media and content for Lab 8.2 of *AI Content Integrity & Trust Operations* (5 files (+1 optional)).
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
- **SynthID items.** SynthID is Google's hidden watermark in images its own models make. Items marked *SynthID* must be made with a Google image model (Imagen or Gemini) and logged as such. If you can't confirm the watermark is present, tell the developer: the case will be changed to rely on another signal.

## 2. File specs

| Type | Format | Size | Length |
|---|---|---|---|
| Photo | JPG (PNG only for screenshots) | longest side 1600–2048 px, under 3 MB | n/a |
| Video | MP4 (H.264 + AAC sound), 720p or 1080p | under 20 MB | 6–15 s |
| Audio | M4A or MP3, 44.1 kHz unless stated | under 3 MB | 15–40 s |

The developer generates the spectrogram pictures (images of sound frequencies over time) for the audio items. You don't need to make them.

## 3. One file per inject

| File | What to make | Must show | Must pass (no flaw) | Tool type |
|---|---|---|---|---|
| `i1.m4a` | T+0. Robocall: cloned voice of the fictional candidate (consenting staff) telling voters to stay home because voting is extended to tomorrow; fast reading, 20–30 s | No breaths (A1); room sound never changes even when the voice "turns away" (A3); nothing above 7 kHz (A4, low-pass at 7 kHz) | Emphasis and pace natural (A2 passes) | Voice clone |
| `i2.mp4` + `i2-orig.png` | T+10. Real rally footage (team-shot or licensed), plus a mock-up of where it was first posted two years ago | Same clip; original dated two years earlier | Every video check; genuine | Camera + page mock-up |
| `i3.jpg` | T+20. Boosted post by a fictional campaign group in an EU country showing an AI crowd cheering the rival; a comment reply from the group saying the crowd was "made with AI" | No AI label, no sponsor notice; the group's admission in the comments | n/a | Google image model (*SynthID*) + post mock-up |
| `i4.mp4` | T+30. The fictional candidate voting, filmed like a news crew | Nothing: it is genuine | Every video check | Camera |
| `i5.png` (optional) | T+40. A moderation-queue mock-up with 3–4 romanised and mixed-language posts about the deepfake | Posts in romanised or mixed script | n/a | Native-speaker text + mock-up |

## 4. Consent form (one per person whose face, body or voice is used)

Get a short signed statement from each person saying:
- that their face, voice or both may be used and altered by AI (face swap, lip-sync, voice cloning) for Klymb.ai's paid training course *AI Content Integrity & Trust Operations*;
- that the media will be shown only to learners in that course, in a private player, and never published;
- that they can withdraw consent, after which the files are replaced;
- with their name, signature and date.

Voice clones and face models made for this work are deleted once the files are final; record that in the production log.

## 5. Checklist before sending

- [ ] This brief says **Final** at the top
- [ ] All items present and named exactly as listed (5 files: `i1`, `i2` + `i2-orig`, `i3`, `i4`; optional `i5`)
- [ ] Metadata stripped from every file, except those marked *keep metadata*; a copy with metadata kept in the log
- [ ] Each file shows its "must show" items and passes its "must pass" checks; a second person has checked this
- [ ] No real public figures, brands or logos; consent or a release for everyone filmed or voiced
- [ ] Production log filled in (tool, version, prompt or settings, date, consent)
