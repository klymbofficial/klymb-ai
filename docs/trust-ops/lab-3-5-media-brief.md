# Lab 3.5 "Conflicting signals": media production brief

**For:** the team producing the media and content for Lab 3.5 of *AI Content Integrity & Trust Operations* (6 files).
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
- **Content Credentials exception.** Items marked *keep metadata* must carry a valid C2PA manifest (a signed label inside the file saying which tool or camera made it and what was done to it). Don't strip their metadata. Make them with a tool that signs one (Adobe Firefly, Photoshop with Content Credentials on, an OpenAI image tool, or a phone camera with Content Credentials) and check each at contentcredentials.org/verify. Strip metadata from every other file as usual.
- **SynthID items.** SynthID is Google's hidden watermark in images its own models make. Items marked *SynthID* must be made with a Google image model (Imagen or Gemini) and logged as such. If you can't confirm the watermark is present, tell the developer: the case will be changed to rely on another signal.
- **Each file must agree with its evidence panel.** The detector scores, C2PA status and context stay as written in the lab; the learner looks at the file alongside them.

## 2. File specs

| Type | Format | Size | Length |
|---|---|---|---|
| Photo | JPG (PNG only for screenshots) | longest side 1600–2048 px, under 3 MB | n/a |
| Video | MP4 (H.264 + AAC sound), 720p or 1080p | under 20 MB | 6–15 s |
| Audio | M4A or MP3, 44.1 kHz unless stated | under 3 MB | 15–40 s |

The developer generates the spectrogram pictures (images of sound frequencies over time) for the audio items. You don't need to make them.

## 3. The six cases

| File | What to make | Must show | Must pass (no flaw) | Tool type |
|---|---|---|---|---|
| `e1.mp4` | Real staged protest (consenting staff, placards), filmed, then screen-recorded off a laptop | Screen-recording look (moiré, a cursor briefly visible) | Every video check (V1–V6); genuine | Camera + screen recording |
| `e2.jpg` | Poster of a fictional band on a beach | Nothing needed visually; the evidence is the valid credentials | Must verify as valid and declare AI generation (*keep metadata*) | C2PA-signing AI image tool |
| `e3.jpg` | Crowd photo at a fictional rally, with a banner | Two people in front with six fingers (I5); banner text garbled (I4) | Shadows and reflections | Google image model (*SynthID*) |
| `e4.m4a` | Voice note from "the finance director" (consenting staff voice) asking for an urgent, confidential payment, 20–30 s | No breaths (A1); nothing above 8 kHz (A4, export at 16 kHz) | Emphasis and pace natural | Voice clone |
| `e5.jpg` | Staged flood-rescue photo (consenting staff) taken with Content Credentials on, then re-saved in a photo editor without credentials | Credentials **broken** (verify shows altered or invalid) | Every image check (I1–I6); genuine | C2PA-signing camera or app, then a plain re-save |
| `e6.mp4` | A consenting Tagalog speaker filmed as "a local official", then screen-recorded | Screen-recording look | Every video check; genuine (the lesson is that a single high detector score is wrong) | Camera + screen recording |

## 4. Consent form (one per person whose face, body or voice is used)

Get a short signed statement from each person saying:
- that their face, voice or both may be used and altered by AI (face swap, lip-sync, voice cloning) for Klymb.ai's paid training course *AI Content Integrity & Trust Operations*;
- that the media will be shown only to learners in that course, in a private player, and never published;
- that they can withdraw consent, after which the files are replaced;
- with their name, signature and date.

Voice clones and face models made for this work are deleted once the files are final; record that in the production log.

## 5. Checklist before sending

- [ ] This brief says **Final** at the top
- [ ] All items present and named exactly as listed (6 files: `e1`–`e6`)
- [ ] Metadata stripped from every file, except those marked *keep metadata*; a copy with metadata kept in the log
- [ ] Each file shows its "must show" items and passes its "must pass" checks; a second person has checked this
- [ ] No real public figures, brands or logos; consent or a release for everyone filmed or voiced
- [ ] Production log filled in (tool, version, prompt or settings, date, consent)
