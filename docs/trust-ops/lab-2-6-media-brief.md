# Lab 2.6 "Five-hop re-share and hybrid challenge": media production brief

**For:** the team producing the media and content for Lab 2.6 of *AI Content Integrity & Trust Operations* (17 files).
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
- **Keep every version of the re-share chain**, made in order from the same starting file, and fill in the survival table in section 4.

## 2. File specs

| Type | Format | Size | Length |
|---|---|---|---|
| Photo | JPG (PNG only for screenshots) | longest side 1600–2048 px, under 3 MB | n/a |
| Video | MP4 (H.264 + AAC sound), 720p or 1080p | under 20 MB | 6–15 s |
| Audio | M4A or MP3, 44.1 kHz unless stated | under 3 MB | 15–40 s |

The developer generates the spectrogram pictures (images of sound frequencies over time) for the audio items. You don't need to make them.

## 3. Starting items

| File | What to make | Must show | Must pass (no flaw) | Tool type |
|---|---|---|---|---|
| `k1-0.jpg` | Flooded football stadium with spectators; a sign reading "NATONAL ARNEA" | Garbled sign (I4); one spectator's hand with six fingers (I5) | Shadows, reflections, lines, edges | Diffusion, Google model (*SynthID*), in a tool that also signs C2PA if possible (*keep metadata*). If no tool does both, tell the developer |
| `k2.mp4` | 8 s shot of a bridge with traffic over a river | A lorry vanishes between two frames; the river flows uphill for a moment | n/a | Text-to-video |
| `k3.mp4` | Consenting staff member as "the candidate" at a staged outdoor rally; audio replaced with their cloned voice saying they are withdrawing | Audio: no breaths (A1); clean indoor-sounding voice over an open-air crowd (A3) | Every video check (V1–V6): real footage, lips roughly follow the new words | Real video + voice clone |

## 4. The re-share chain (made from `k1-0.jpg`, in this order)

| File | Hop | How |
|---|---|---|
| `k1-1.jpg` | Messaging app | Send `k1-0` through WhatsApp to another phone; save what arrives |
| `k1-2.png` | Screenshot | Screenshot `k1-1` on that phone |
| `k1-3.jpg` | Social upload + re-download | Post `k1-2` to a private test account; a third person downloads it |
| `k1-4.mp4` | Screen recording | Screen-record `k1-3` scrolling past in a story, 5 s |

## 5. Context cases (real media, false story; no AI anywhere)

| File | What to make | Must show | Must pass (no flaw) | Tool type |
|---|---|---|---|---|
| `c1.mp4` + `c1-orig.png` | Real flood or heavy-rain footage (team-shot or licensed), plus a mock-up of a fictional news site's article showing the same clip dated 2019 | Same clip in both; the article clearly dated 2019 | Every checklist item: the footage is genuine | Camera + page mock-up |
| `c2.jpg` | A real protest or crowd photo in a city whose shop signs use a different script from the country the caption will name | Shop signs in that script; a recognisable landmark of the real city | Every checklist item: genuine photo | Licensed stock photo (commercial licence) or team-shot |
| `c3-short.mp4` + `c3-full.mp4` | Consenting staff "minister" interview. Full version says: "We lost the vote last year, and we learned from it." The short version is a 9 s trim ending at "we lost" | The trim changes the meaning | No AI, no other edit; same recording in both | Camera + plain trim |

## 6. Checklist case

| File | What to make | Must show | Must pass (no flaw) | Tool type |
|---|---|---|---|---|
| `m1.jpg` | Two staff "ministers" shaking hands at a summit; flags, a podium with a logo, a window behind, a full hall | Face shadow falls left while flagpole shadows fall right (I1); window reflects an empty room (I2); podium logo letters garbled (I4) | Hands and accessories (I5), edges (I6), lines (I3) | Diffusion, or a composite retouched to show exactly these flaws |

## 7. Look-alikes (one manipulated, three real)

| File | What to make | Must show | Must pass (no flaw) | Tool type |
|---|---|---|---|---|
| `l1.jpg` | Night-mode phone photo of a street | Heavy grain, smeared faces | Shadows consistent; real | Phone camera |
| `l2.jpg` | Selfie of a consenting person with the phone's beauty filter on | Very smooth skin | Earrings and teeth match; real | Phone camera, filter only |
| `l3.jpg` | Any real photo forwarded five times on WhatsApp | Blocky squares around text and edges | Real | WhatsApp |
| `l4.jpg` | Product photo with a bottle cut from another photo and pasted in | Bottle's shadow points opposite to every other shadow; a seam round its base | n/a (this one is manipulated) | Hand edit in a photo editor |

## 8. Survival table

**Survival table (send to the developer).** For each of `k1-0` … `k1-4`, record: is the C2PA manifest still there and valid (contentcredentials.org/verify)? Is EXIF/XMP still there? Is SynthID still detected (if you have detector access)? Are the garbled sign and the six-fingered hand still readable? This table checks the lab's answer key.

## 9. Consent form (one per person whose face, body or voice is used)

Get a short signed statement from each person saying:
- that their face, voice or both may be used and altered by AI (face swap, lip-sync, voice cloning) for Klymb.ai's paid training course *AI Content Integrity & Trust Operations*;
- that the media will be shown only to learners in that course, in a private player, and never published;
- that they can withdraw consent, after which the files are replaced;
- with their name, signature and date.

Voice clones and face models made for this work are deleted once the files are final; record that in the production log.

## 10. Checklist before sending

- [ ] This brief says **Final** at the top
- [ ] All items present and named exactly as listed (17 files: `k1-0`–`k1-4`, `k2`, `k3`, `c1` + `c1-orig`, `c2`, `c3-short` + `c3-full`, `m1`, `l1`–`l4`)
- [ ] Metadata stripped from every file, except those marked *keep metadata*; a copy with metadata kept in the log
- [ ] Each file shows its "must show" items and passes its "must pass" checks; a second person has checked this
- [ ] No real public figures, brands or logos; consent or a release for everyone filmed or voiced
- [ ] Production log filled in (tool, version, prompt or settings, date, consent)
