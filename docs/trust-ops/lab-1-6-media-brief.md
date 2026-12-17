# Lab 1.6 "Generate and inspect": media production brief

**For:** the team producing the 27 media files for Lab 1.6 of *AI Content Integrity & Trust Operations*.
**Confidential:** this brief contains the answer to every item. Don't share it with learners or client companies.

When the files arrive, the developer uploads them to private storage, rewrites each case so the text only gives context (who sent it, when) and no longer names the flaw, and checks the answer key against what is actually visible.

---

## 1. Rules for every file (read first)

1. **No real people other than consenting staff.** Use fictional AI faces, or team members who have signed the consent form in section 5. No politicians, ministers, celebrities, CEOs or anyone recognisable who hasn't consented, even when the case story calls them "a minister" or "a TV presenter".
2. **No real brands or logos.** Invent shop names, apps, banks and news sites ("Daily Ledger", "PayKart").
3. **Only tools whose terms allow commercial use.** Many research models and datasets are non-commercial: FaceForensics++, DFDC, FFHQ, the official StyleGAN2 and Wav2Lip weights. Don't use them. If unsure, check the tool's licence before you start.
4. **Strip all metadata from every file before you send it.** That means EXIF (camera details), XMP and C2PA Content Credentials (signed "made by" labels). Otherwise learners can read "Made with ..." in the file and skip the inspection. Keep a copy with metadata in the production log.
5. **The required flaw must be visible or audible at normal viewing, and nothing else may fail.** Each item lists the flaws it **must show** and the checks it **must pass**. An extra flaw (say, a garbled sign on an item that should only fail on hands) makes the answer key wrong, so regenerate or retouch until only the listed flaws show.
6. **The real items must be real:** shot on a phone by a team member, unedited except where the item says otherwise (for example, re-shared through WhatsApp).
7. **Name files exactly as given** (`s1.jpg`, `x14.m4a`). Never put "fake", "real", "AI" or a method in a file name: learners see it.
8. **Keep a production log** (one row per file): file name, who made it, tool and version, prompt or settings, source photos used, consent forms, date. Later labs (2.6, 3.5) need this provenance.

## 2. File specs

| Type | Format | Size | Length |
|---|---|---|---|
| Photo | JPG (PNG only for screenshots) | longest side 1600–2048 px, under 3 MB | n/a |
| Video | MP4 (H.264 + AAC sound), 720p or 1080p | under 20 MB | 6–15 s |
| Audio | M4A or MP3, 44.1 kHz unless stated | under 3 MB | 15–40 s |

The developer generates the spectrogram pictures (images of sound frequencies over time) for the audio items. You don't need to make them.

## 3. Part 1: "Your sandbox batch" (the method is shown to the learner)

| File | What to make | Must show | Must pass (no flaw) | Tool type |
|---|---|---|---|---|
| `s1.jpg` | Profile headshot of a fictional person, exactly 1024×1024, face centred | Mismatched earrings (gold hoop left, small stud right); hair strands dissolving into a blurry, blob-like background | Plain background with no text, no straight lines, one light source | GAN face generator (commercially licensed) |
| `s2.jpg` | Glossy poster: a street-food vendor holding a cup at a stall | Face lit from the left but awning from the right, cup shadow towards the lamp; sign reading "FRSEH CHIAA"; six fingers fused at the knuckles on the cup hand | No reflections, no straight-line distortion, no visible editing seams | Diffusion image model |
| `s3.jpg` | Real phone photo of a park bench with a bag on it; AI removes the bag | Removed area smoother and less grainy; bench slats bend slightly at the patch's soft edge | Rest of the photo untouched | Real photo + inpainting (e.g. generative fill) |
| `s4.mp4` | Consenting staff member A talks to camera, turns head ~45°, passes a hand across the cheek; face of consenting staff member B swapped in | Faint shimmering line at jaw and hairline; face warps for a frame or two as the hand crosses | Normal blinking; lips match the words | Face swap |
| `s5.mp4` | Consenting staff member reads a short statement including "budget" and "people"; mouth re-synced to new audio | Mouth softer than the eyes; teeth as one white band; lips stay apart on the b of "budget" and the p of "people" | Rest of the face and background real and sharp | Lip-sync |
| `s6.mp4` | 8 s descending drone shot of a beach, from about 60 m to 5 m | A gull disappears between frames; one wave runs backwards; sand texture crawls; wind sound is the same loop throughout | n/a | Text-to-video (add the looped wind track if the tool makes no sound) |
| `s7.m4a` | Voice note: "the CFO" giving new supplier bank details (fictional numbers), 20–30 s; voice cloned from a consenting staff member | No breaths between sentences; the same rise and fall on every sentence; perfectly constant room sound; nothing above 8 kHz (export at 16 kHz sample rate) | n/a | Voice clone |

## 4. Part 2: "Swap round" (no labels; the learner sorts and identifies)

### Real (5): shot by the team, never generated

| File | What to make | Must look | Must pass |
|---|---|---|---|
| `x1.jpg` | Family (consenting) at a lake or pond, a child running; sunglasses visible | Slight motion blur on the child; sunglasses reflect the water and photographer | All shadows the same way; everything consistent |
| `x2.jpg` | Phone **portrait mode** photo of a consenting person in a café, a menu board behind | Soft halo along the head's outline; a few hairs blurred with the background | Menu board readable and spelled right; earrings match; the window reflected in their eyes |
| `x3.jpg` | Night market or street at night, no flash, high ISO | Heavy grain, blotchy colour, faces lost in shadow | Shop signs readable; shadows away from street lamps; puddles reflect lamps and signs |
| `x4.png` | Any real photo of a flooded street or heavy rain, forwarded through WhatsApp 3–4 times, then screenshotted | Blocky square patches, banding in the sky, soft edges | Text on a bus or sign blurred but correctly spelled; lines straight |
| `x5.m4a` | Consenting staff member sends a WhatsApp voice note from a moving car, 20–30 s | Steady engine hum throughout; content cut above 8 kHz (WhatsApp does this) | Breaths, one laugh, a throat clear, pace speeding up when annoyed |

### Crude edits (4): made by hand in an ordinary editor, no AI tools

| File | What to make | Must show |
|---|---|---|
| `x6.jpg` | Team photo of 5–6 consenting staff; one person cut from another photo and pasted in | Hard bright outline; pasted person sharper than the rest; no shadow while others have one |
| `x7.png` | Screenshot of a fictional news site's front page; one headline retyped | Slightly different font; headline a few pixels off the column grid |
| `x8.png` | Screenshot of a fictional banking app's payment receipt; amount changed | New digits a shade darker and on a slightly different pixel grid |
| `x9.mp4` | Consenting staff member giving a short outdoor speech with a crowd, flags and traffic; slow the **whole** clip to 75% | Slurred, slower, deeper voice; everything (crowd, flags, traffic) slowed equally; no region different from the rest |

### AI-edited (5): real media with one part regenerated

| File | What to make | Must show | Must pass |
|---|---|---|---|
| `x10.jpg` | Real street photo with a parked car; car removed by inpainting | Stretch of road smoother and less grainy; lane marking bends where it crosses it | Everything else untouched |
| `x11.jpg` | Real crowd photo (consenting staff) holding a placard; placard area regenerated with a new slogan | Placard crisp and smoother than the hands holding it | Rest has even grain; slogan correctly spelled |
| `x12.mp4` | Consenting staff "interview" filmed like a broadcast; mouth re-synced to new words including "budget" and "public" | Mouth slightly softer than the face; lips apart on b and p | Rest of the frame real |
| `x13.mp4` | Consenting staff on a mock panel; face swapped with another consenting staff member | **Only** when the speaker turns to the side: jawline briefly doubles and skin tone above it shifts | Blinking, lips and gestures natural; no shimmer when facing forward |
| `x14.m4a` | Real café podcast recording (consenting staff); one sentence, "and I'll approve the transfer myself", replaced with a cloned voice | Café chatter disappears for that one sentence; no breath before it; voice slightly cleaner | Rest of the recording untouched |

### Fully AI-made (6)

| File | What to make | Must show | Must pass | Tool type |
|---|---|---|---|---|
| `x15.jpg` | Square headshot of a fictional "founder", face centred | One gold, one silver earring; abstract blob background; one extra tooth | No text; one light source | GAN face generator (commercially licensed) |
| `x16.jpg` | Cinematic flooded city street with shops and a man at a railing | Shop names are letter-shaped nonsense; fingers merging on the railing | Shadows consistent | Diffusion image model |
| `x17.jpg` | Polished ad photo: a fictional woman holding a skincare bottle in front of a shop window | **Only** the window reflects the street but not her | Label text correct; hands correct; shadows consistent | Diffusion image model (newer, retouched if needed) |
| `x18.mp4` | "CCTV"-style clip, grainy and high angle, with a timestamp: a dog and puppies at a gate | Dog passes through closed gate bars; puppies go from four to five; timestamp digits change shape | n/a | Text-to-video |
| `x19.m4a` | Two-minute investment-app endorsement read by a cloned voice of a consenting staff member, presented as "a TV presenter" | Even pace; no breaths or mouth sounds; perfectly clean, unchanging room sound | n/a | Voice clone |
| `x20.jpg` | Glossy mountain lake at sunrise with a boat | The peak's reflection a different shape from the peak; the boat's wake runs in two directions | No text | Diffusion image model |

## 5. Consent form (one per person whose face, body or voice is used)

Get a short signed statement from each person saying:
- that their face, voice or both may be used and altered by AI (face swap, lip-sync, voice cloning) for Klymb.ai's paid training course *AI Content Integrity & Trust Operations*;
- that the media will be shown only to learners in that course, in a private player, and never published;
- that they can withdraw consent, after which the files are replaced;
- with their name, signature and date.

Voice clones and face models made for this work are deleted once the files are final; record that in the production log.

## 6. Checklist before sending

- [ ] 27 files, named `s1`–`s7` and `x1`–`x20`, in the formats above
- [ ] Metadata stripped from every file (a copy with metadata kept in the log)
- [ ] Each file shows its "must show" flaws and passes its "must pass" checks; ideally a second person checks this
- [ ] No real public figures, brands or logos; consent forms for every staff member used
- [ ] Production log filled in (tool, version, prompt or settings, date, consent)
