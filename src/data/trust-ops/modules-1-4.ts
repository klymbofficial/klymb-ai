/** Modules 1–4, from the learner workbooks (Klymb.ai, 8–9 Dec). */
import { moduleCheck, q, type TrustModule } from "./module-types";

export const module1: TrustModule = {
  no: 1,
  title: "Media Forensics I",
  subtitle: "How fake photos, voices and videos are made, and the clues they leave behind.",
  videoMinutes: 16,
  duration: "About 2 h",
  why: "Every method for faking a photo, voice or video breaks in its own predictable way. Once you know how something was made, you know where to look, and you stop scanning a file at random.",
  notes: [
    {
      no: "1.1", title: "The four buckets and the 5-minute triage",
      points: [
        "Every item ends in one bucket: **Authentic** (real, not meaningfully changed), **Crude edit** (ordinary tools, no AI), **AI-edited** (a real recording with one part changed by AI) or **Fully synthetic** (nothing was ever recorded).",
        "Always add a confidence (High, Medium or Low) and one line naming the clue. \"Low confidence\" is an honest answer.",
        "The triage, every case: 1 stop and check harm, 2 source and context, 3 digital passport and watermark, 4 checklist scan, 5 detector and decide.",
        "Missing content credentials never mean fake, and a detector score is a hint, never proof on its own.",
      ],
    },
    {
      no: "1.2", title: "Case study: the Arup deepfake video call",
      points: [
        "January 2024, Hong Kong: an Arup finance employee joined a video call where the CFO and several colleagues were all deepfakes, and made 15 transfers of about HK$200 million (US$25.6 million).",
        "It worked through familiar faces and voices, urgency and confidentiality, not perfect pixels. Live calls hide most visual clues.",
        "The check that stops it: **call back on a number you already had**. It becomes audio check A5 in Module 2.",
      ],
    },
    {
      no: "1.3", title: "How GANs and diffusion models make images",
      points: [
        "**GAN faces** (a generator against an inspector): repeating patterns in hair and skin, mismatched earrings or glasses, warped backgrounds at the edges.",
        "**Diffusion images** (noise removed step by step, guided by a prompt): plastic skin, garbled text and logos, extra or merged fingers, physically wrong lighting.",
        "**Inpainting** regenerates one patch of a real photo: look for a seam, and grain or sharpness that doesn't match. It is AI-edited, not fully synthetic.",
        "Generators are good at looks and bad at rules: spelling, anatomy, physics, reflections. One odd detail is a hint; two independent ones make a pattern.",
      ],
    },
    {
      no: "1.4", title: "Face swap, lip-sync and text-to-video",
      points: [
        "Ask how much was generated. Face swap: only the face. Lip-sync: only the mouth. Text-to-video: every frame.",
        "Face swaps break at the seam: the jawline and hairline, a hand crossing the face, a head turning to profile.",
        "Lip-sync: a soft mouth, teeth as one white strip, lips that don't fully close on p, b and m.",
        "Text-to-video breaks over time: objects appear or vanish, impossible physics, flicker. Never judge video at normal speed: slow it to a quarter.",
      ],
    },
    {
      no: "1.5", title: "Voice cloning and text-to-speech",
      points: [
        "Text-to-speech speaks typed words in a learned voice; voice conversion turns a real speaker's performance into someone else's voice.",
        "A few seconds of public speech can be enough. In a 2023 UCL study, listeners spotted fake speech only 73% of the time.",
        "Listen for missing breaths, flat emphasis and a too-clean room. On a spectrogram, a flat ceiling at the top is a hint, but phone compression causes it too.",
        "Anything asking for money, access or urgent action gets a call-back on a known number.",
      ],
    },
    {
      no: "1.6–1.7", title: "Lab and assessment",
      points: [
        "Lab 1.6 (practice): inspect one sample per method, then name the method and bucket for nine items you've never seen.",
        "Assessment 1.7 (25 minutes, eyes and ears only): sort 20 items into the four buckets (15 to pass) and name the method for 10 (7 to pass). You need both.",
        "Traps: calling compressed or low-light footage fake, calling a beauty filter AI, calling a face swap fully synthetic.",
      ],
    },
  ],
  takeaways: [
    "Every method breaks in its own way. Know the method, and you know where to look.",
    "Generators are good at looks and bad at rules.",
    "One clue is a hint. Two independent clues make a pattern.",
    "Slow video down. Most clues show up at quarter speed.",
    "Missing credentials never mean fake, and a detector score is never proof on its own.",
  ],
  check: moduleCheck(1, "Media Forensics I", [
    q("q1", "A file has no content credentials. What does that tell you on its own?", ["It is probably AI-generated", "Nothing: most genuine media has none", "It was edited after capture", "It came from a messaging app"], 1, "Missing credentials never mean fake. Most genuine photos, videos and recordings carry none."),
    q("q2", "A real photo has been cropped and colour-adjusted. Which bucket?", ["Authentic", "Crude edit", "AI-edited", "Fully synthetic"], 0, "Cropping, compression and ordinary filters don't change the bucket: it is still authentic."),
    q("q3", "Which step of the 5-minute triage comes before you look at a single pixel?", ["Checklist scan", "Detector and decide", "Stop and check harm", "Digital passport and watermark"], 2, "Step 1 is to stop and check harm: intimate deepfakes, minors, elections and imminent harm go to a human straight away."),
    q("q4", "What single check would have stopped the Arup fraud?", ["Running a deepfake detector on the call", "Asking everyone to turn their heads", "Calling the CFO back on a number already on file", "Recording the call for later review"], 2, "A call-back on a number you already had, not one given in the message. It takes thirty seconds and the attacker can't fake it."),
    q("q5", "A poster's protest banner shows letter-like marks that spell nothing. Which method is most likely?", ["GAN face", "Diffusion image", "Face swap", "Voice clone"], 1, "Garbled text is a classic diffusion clue: the model learned what letters look like, not how to spell."),
    q("q6", "A CEO video shows the real office and real body language, but the face blurs when he scratches his nose. Method and bucket?", ["Text-to-video, fully synthetic", "Lip-sync, AI-edited", "Face swap, AI-edited", "Inpainting, fully synthetic"], 2, "A hand crossing the face breaks a face swap. The room and body are real, so it is AI-edited."),
    q("q7", "A voice note from your manager asks you to share a login urgently. The voice sounds exactly right. What do you do?", ["Share it: the voice matches", "Reply asking them to confirm by voice note", "Don't act; call them back on a number you already have", "Run it through a detector and act on the score"], 2, "People catch fake voices only about three times in four. Requests for money, access or urgent action get a call-back on a known number."),
    q("q8", "On a spectrogram, a flat line across the top of a voice recording suggests…", ["Proof of a voice clone", "Cut-off high frequencies: a hint, since phone compression does it too", "A real microphone", "Background music"], 1, "Many clones stop at a flat ceiling, but phone and messaging-app compression also cut the highs from genuine audio. A hint, not proof."),
  ]),
};

export const module2: TrustModule = {
  no: 2,
  title: "Media Forensics II",
  subtitle: "The numbered checklists, tracing where media really came from, and why clues vanish on re-sharing.",
  videoMinutes: 15,
  duration: "About 2 h 15 min",
  why: "Module 1 taught how fakes are made. Module 2 turns it into a method two reviewers can repeat the same way, and covers two traps: clues disappear when files are re-shared, and real media can tell a false story.",
  notes: [
    {
      no: "2.1", title: "The image checklist (I1–I6)",
      points: [
        "I1 shadows and lighting · I2 reflections · I3 lines and geometry · I4 text and signs · I5 hands and accessories · I6 edges and seams.",
        "Log the ID, pass or fail, and exactly what you saw: \"I4 fail: shop sign reads PHARMCY\". A pass is worth recording too.",
        "Error-level and noise analysis point where to look harder. They are never a verdict: edges and text always look bright, and re-saved images look flat everywhere.",
      ],
    },
    {
      no: "2.2", title: "The video and audio checklists (V1–V6, A1–A5)",
      points: [
        "Video: V1 lip sync on p, b, m · V2 blinking and head movement · V3 face edge · V4 objects stay consistent · V5 no flicker · V6 sound matches the setting.",
        "Audio: A1 breaths and mouth sounds · A2 emphasis and pace · A3 room sound changes · A4 spectrogram · A5 call-back for fraud cases.",
        "Watch twice: once at normal speed, then slowly. Give every video and audio clue a timestamp. Newer fakes blink normally, so blinking proves nothing.",
      ],
    },
    {
      no: "2.3", title: "Source and context",
      points: [
        "Content manipulation changes the pixels or sound. Context manipulation leaves the media untouched and attaches a false date, place, event or speaker.",
        "Five types: content manipulated, reused media, misleading caption or place, wrong attribution or clipping, and hybrid (real video with synthetic audio).",
        "Reverse-search with more than one engine (Google Lens, TinEye, Yandex), follow the trail to the original publisher, then check date, place and event. \"No earlier copy found\" isn't proof there is none.",
        "Authentic doesn't mean true.",
      ],
    },
    {
      no: "2.4", title: "Case study: a deepfake news anchor",
      points: [
        "September 2023: a fake clip of ZDF presenter Christian Sievers promoted an investment scam, using the real programme opening with lip-sync and a cloned voice.",
        "It is a hybrid and AI-edited, plus context manipulation (real branding selling a scam).",
        "After many re-shares, keyframe reverse search and the large visual clues (V1, V3) still work; fine detail and metadata don't.",
      ],
    },
    {
      no: "2.5", title: "Why clues vanish when files are re-shared",
      points: [
        "Metadata and content credentials are often lost on upload and always lost in a screenshot, which redraws the screen as a new image.",
        "Fine pixel and noise patterns weaken, then mostly disappear. Visible clues (I1–I5, V1–V4) survive. Pixel watermarks such as SynthID usually survive.",
        "A missing clue is not a clean result.",
      ],
    },
    {
      no: "2.6–2.7", title: "Lab and assessment",
      points: [
        "Lab 2.6: take three fakes through five re-shares and record what survives each hop; one is a hybrid only the audio checks catch.",
        "Assessment: checklist cases (80% agreement), source and context (4 of 5), survival predictions (8 of 10), look-alikes (4 of 5).",
      ],
    },
  ],
  takeaways: [
    "Same checks, same order, same IDs, so two reviewers can compare their work.",
    "Tools like ELA point you where to look. They never give a verdict.",
    "Real media can tell a false story. Only source tracing catches it.",
    "Hybrid items need both: trace the original and run the audio checks.",
    "A missing clue is not a clean result.",
  ],
  check: moduleCheck(2, "Media Forensics II", [
    q("q1", "A face has a bright catch-light in the left eye and none in the right. Which check fails?", ["I1 Shadows and lighting", "I2 Reflections", "I5 Hands and accessories", "I6 Edges and seams"], 1, "I2 Reflections: both eyes should reflect the same light."),
    q("q2", "Error-level analysis shows bright outlines around a headline's text. What does that tell you?", ["The headline was edited", "Nothing on its own: high-contrast edges and text always look brighter", "The image is AI-generated", "The image was never re-saved"], 1, "ELA always shows edges, text and fine textures brighter. It points where to look; it never gives a verdict."),
    q("q3", "In a speech video, the lips never fully close on \"people\" or \"budget\". Which check fails?", ["V1 Lip sync", "V2 Blinking", "V3 Face edge", "V6 Sound matches the setting"], 0, "V1: lips must close fully on p, b and m sounds."),
    q("q4", "A real photo of a 2019 protest is shared as \"happening now\". What kind of manipulation is it?", ["Content manipulated", "Hybrid", "Reused media (context manipulation)", "Fully synthetic"], 2, "Nothing in the file changed: genuine media from another time with a false claim. Only source-and-context checks catch it."),
    q("q5", "A genuine rally video has a cloned voice dubbed over it. What must you do?", ["Run the video checklist only", "Trace the original video and run the audio checks A1–A5", "Approve it: the footage is real", "Rely on a detector score"], 1, "A hybrid passes every visual check because the footage is real. Trace the original and run the audio checks."),
    q("q6", "TinEye finds no earlier copy of an image. Does that prove the image is original?", ["Yes", "No: a search engine only shows what it has indexed", "Only if Yandex agrees", "Only for photos taken this week"], 1, "\"No earlier copy found\" is not proof that none exists. Use more than one engine and keep following the trail."),
    q("q7", "A screenshot of a suspected fake has no metadata and no content credentials. What does that tell you?", ["It is a fake", "It is genuine", "Nothing: a screenshot always removes them", "It came from a C2PA camera"], 2, "A screenshot redraws the screen as a new image, so metadata and credentials are always gone. Their absence tells you nothing."),
    q("q8", "Which clues are most likely to survive WhatsApp, then a screenshot, then a social upload?", ["File metadata", "Content credentials (C2PA)", "Fine noise patterns", "Visible clues such as I1–I5 and V1–V4"], 3, "Compression blurs fine detail but doesn't move shadows or fix spelling. Visible clues and pixel watermarks last longest."),
  ]),
};

export const module3: TrustModule = {
  no: 3,
  title: "Evidence Fusion",
  subtitle: "Reading the digital passport, checking for hidden watermarks, and treating detector scores as hints.",
  videoMinutes: 15,
  duration: "About 2 h",
  why: "Three machine signals join your own checks: content credentials (C2PA), hidden watermarks and detector scores. Each answers one narrow question and has blind spots. This module teaches what each really proves, and how to combine them into one evidence level.",
  notes: [
    {
      no: "3.1", title: "Reading the digital passport (C2PA)",
      points: [
        "A C2PA manifest records who signed the file, which tool made or edited it, the edits, its ingredients and a fingerprint of the content.",
        "A validator checks three things: the signature is intact, the signer is on a trusted list, and the file still matches what was signed.",
        "Valid shows who signed and what they declared, not that the caption is true. Invalid usually means an ordinary re-save. Missing means nothing at all.",
        "Provenance is not truth: an AI image can pass through a C2PA editing tool and get a valid credential that mentions only the human edit.",
      ],
    },
    {
      no: "3.2", title: "Hidden watermarks",
      points: [
        "A hidden watermark such as Google's SynthID is woven into the pixels or sound, so it usually survives metadata stripping, compression and even screenshots.",
        "Detected: the content, or part of it, came from a tool that uses that watermark. Not detected never means human-made.",
        "Running an image through another AI model (a regeneration attack) can wash the watermark out.",
      ],
    },
    {
      no: "3.3", title: "Detector scores and the base-rate trap",
      points: [
        "A score is not a probability: 0.7 means \"resembles the fakes I was trained on\", not \"70% likely fake\". Scores from different vendors can't be compared or averaged.",
        "Detectors are out of their depth on new generators, heavy compression, screen recordings and untested languages.",
        "The base-rate trap: a detector that catches 95% with 5% false alarms, on a queue where 2% is fake, is wrong on about 72% of its flags (49 of 68 per 1,000).",
        "Method: start with 1,000 items, split fakes and real, multiply each by its rate, then wrong flags ÷ all flags.",
      ],
    },
    {
      no: "3.4", title: "Combining signals into one evidence level",
      points: [
        "**Confirmed**: a valid passport or watermark match plus the original source or the creator's admission. **Strong**: two or more independent signals agree. **Moderate**: one reliable signal plus consistent context. **Inconclusive**: signals conflict, or the only one is out of range. **No evidence**: full checklist run, nothing found.",
        "Count independent signals, not tools. Context is a signal, and often the strongest.",
        "When signals genuinely conflict, \"Inconclusive\" is the honest answer: escalate rather than force a verdict.",
      ],
    },
    {
      no: "3.5–3.6", title: "Lab and assessment",
      points: [
        "Lab 3.5: six cases where the passport, watermark, two detectors and context disagree. Set one evidence level for each.",
        "Assessment: read 5 manifests (5 of 5), one base-rate calculation (within ±5 points), 8 scenarios (8 of 8), and your lab cases (5 of 6).",
      ],
    },
  ],
  takeaways: [
    "Each tool answers one narrow question. None of them answers \"is this true?\"",
    "Missing credentials never mean fake. \"Not detected\" never means human-made.",
    "A detector score is a hint, not a probability.",
    "When fakes are rare in a queue, most flags can be wrong, even from a strong detector.",
    "\"Inconclusive\" is an honest answer. Forcing a verdict is not.",
  ],
  check: moduleCheck(3, "Evidence Fusion", [
    q("q1", "A photo's content credentials are valid and signed by a trusted news agency. Does that prove the caption is true?", ["Yes", "No: it shows who signed and that the file hasn't changed, not that the caption is true", "Only if a watermark is also found", "Only for news photos"], 1, "Provenance is not truth. Pair a valid passport with the source-and-context check."),
    q("q2", "A file's credentials show as invalid because the content changed after signing. Most common innocent reason?", ["A deepfake was inserted", "It was re-saved or edited in a tool that doesn't support C2PA", "The signer was hacked", "The watermark was removed"], 1, "An ordinary re-save or edit breaks the match. Invalid is not evidence of manipulation on its own."),
    q("q3", "SynthID Detector says \"not detected\". A colleague writes \"confirmed human-made\". What's wrong?", ["Nothing", "It only finds its own watermark: other tools don't use it, and marks can be removed", "SynthID only works on audio", "They should have written \"Strong\""], 1, "\"Not detected\" never means human-made. A watermark detector is silent about every other tool."),
    q("q4", "A detector returns 0.8. A colleague logs \"80% likely fake\". What's wrong?", ["Nothing", "It should say 20% likely real", "A score isn't a probability unless the detector is calibrated", "Scores above 0.75 are always fake"], 2, "Log the score, not a percentage. It means the file resembles the detector's training fakes."),
    q("q5", "Two detectors from different vendors give 0.91 and 0.34. What do you do?", ["Average them to 0.63", "Trust the higher one", "Record both, note the conflict, look for other signals", "Trust the newer vendor"], 2, "Different vendors use different scales. They are two different rulers, not numbers to average."),
    q("q6", "A detector catches 95% of fakes and wrongly flags 5% of real items. In a queue where 2% is fake, about what share of its flags are wrong?", ["5%", "About 28%", "About 50%", "About 72%"], 3, "Per 1,000: 20 fakes, 19 caught; 980 real, 49 wrongly flagged. 49 ÷ 68 ≈ 72%."),
    q("q7", "A face swap scores 0.88 on a detector and fails V3 (jaw seam at 0:06). Nothing else is known. Evidence level?", ["Confirmed", "Strong", "Moderate", "No evidence"], 1, "Two independent signals agree. Not Confirmed: there's no passport, watermark match, original source or admission."),
    q("q8", "When is \"Inconclusive\" the right answer?", ["Never: always decide", "When signals conflict and can't be resolved, or the only signal is outside the tool's tested range", "When the detector score is below 0.5", "When the file has no credentials"], 1, "It is honest and defensible. Escalate or send for further review rather than forcing a verdict."),
  ]),
};

export const module4: TrustModule = {
  no: 4,
  title: "Eval Engineering",
  subtitle: "Is the AI that screens content fair to every language and market it works in?",
  videoMinutes: 14,
  duration: "About 2 h",
  why: "A single accuracy score can look excellent while one language quietly fails. Two groups pay: people whose ordinary posts are wrongly removed, and people exposed to harm the AI missed. This module teaches how to measure each language on its own and decide whether it is safe to automate.",
  notes: [
    {
      no: "4.1", title: "Why one accuracy number hides failing markets",
      points: [
        "Most posts are harmless and easy, so accuracy stays high even while the AI misses 40% of harmful posts in one language.",
        "Always break results out by language. Real gaps have been documented, such as Arabic over-enforced and Hebrew under-enforced in a 2021 review of Meta.",
      ],
    },
    {
      no: "4.2", title: "Precision, recall, wrongful flags and misses",
      points: [
        "**Precision**: of everything flagged, the share that truly broke policy. **Recall**: of all violating posts, the share caught. **Wrongful-flag rate**: of all acceptable posts, the share flagged. **Miss rate**: 1 − recall.",
        "Every rate needs a 95% confidence range (the calculator uses the Wilson interval). Fewer items, wider range.",
        "Judge the worse end of the range: the bottom for an \"at least\" bar, the top for a \"no more than\" bar.",
      ],
    },
    {
      no: "4.3", title: "Sample sizes, the native-speaker check and LLM judges",
      points: [
        "Tier 1 (about 190 real items) is good for triage and routing. Tier 2 (about 750) is required before automatic removals.",
        "Samples come from real traffic in that language. Translated English never counts.",
        "Two native reviewers label independently; report Cohen's kappa, not raw agreement (lab pass 0.70, example production bar 0.75).",
        "LLM judges score too generously and inconsistently across languages: calibrate against native speakers, and never count their labels as gold.",
      ],
    },
    {
      no: "4.4", title: "Setting a quality bar for each market",
      points: [
        "Bars depend on the harm, the cost of a wrongful flag and the market. Examples: precision on automatic removals ≥ 90%; catch rate on intimate deepfakes ≥ 95%; wrongful flags on political speech, top of range ≤ 3%.",
        "A missed bar changes that market only: raise the threshold, route to human review or turn off automatic removal there.",
        "A defensible go/no-go note has five parts: the decision, the evidence with ranges, the sample tier, what's still unknown and the next step.",
      ],
    },
    {
      no: "4.5–4.7", title: "Labs and assessment",
      points: [
        "Lab 4.5: score three languages, run a 30-item native-speaker check, draft a go/no-go note.",
        "Lab 4.6: break the classifier in your language with evasion spellings, mixed-language posts, satire and reclaimed terms. Satire and reclaimed terms most often cause wrongful flags.",
      ],
    },
  ],
  takeaways: [
    "Report every rate for each language, never as one blended number.",
    "Always judge the worse end of the range.",
    "Translated posts never count; only real traffic does.",
    "Raw agreement flatters. Report kappa.",
    "A missed bar changes that market, not every market.",
  ],
  check: moduleCheck(4, "Eval Engineering", [
    q("q1", "A classifier has 96% overall accuracy across five languages. Why isn't that enough to approve it?", ["It should be 99%", "One blended number can hide a language where the AI fails", "Accuracy is the wrong word for classifiers", "Five languages is too few"], 1, "Results must be broken out by language: a high average can hide a market where the AI misses most harmful posts."),
    q("q2", "What's the difference between precision and the wrongful-flag rate?", ["They are the same", "Precision looks at the flagged posts; the wrongful-flag rate looks at all acceptable posts", "Precision is about misses", "The wrongful-flag rate is 1 − recall"], 1, "Precision: of all flags, the share truly violating. Wrongful-flag rate: of all acceptable posts, the share wrongly flagged."),
    q("q3", "A language has 70% recall. What is its miss rate?", ["70%", "30%", "7%", "It can't be known"], 1, "Miss rate = 1 − recall = 30%."),
    q("q4", "A wrongful-flag rate is 1.5% with a range of 0.6–3.4%. The bar is \"no higher than 3%\". Is it met?", ["Yes: 1.5% is under 3%", "No: the top of the range (3.4%) is above 3%", "Yes: the bottom of the range is under 3%", "It depends on the language"], 1, "For a \"no more than\" bar, judge the top of the range."),
    q("q5", "A colleague suggests translating 750 English posts into Bengali to reach Tier 2 quickly. What's wrong?", ["Nothing", "750 isn't enough", "Translated English never counts: samples must come from real Bengali traffic", "Bengali needs Tier 3"], 2, "A translated post lacks the slang, mixing and local references real users write with."),
    q("q6", "Two reviewers agree on 85% of items. Why might kappa still be below 0.70?", ["Kappa is always lower than 0.7", "Some agreement happens by chance, and kappa removes it", "Raw agreement is wrong", "They used different tools"], 1, "When both reviewers mark similar shares of items, much agreement is chance. Kappa measures agreement beyond chance."),
    q("q7", "A precision result is 91% (86–95%). The bar is ≥ 90%. Is it met?", ["Yes: 91% is above 90%", "No: the bottom of the range (86%) is below 90%", "Yes: the top of the range is 95%", "Only for political speech"], 1, "For an \"at least\" bar, judge the bottom of the range."),
    q("q8", "An LLM labelled 500 Amharic posts. Can those labels be used as gold?", ["Yes, if the model is large", "Yes, after a spot-check of 10", "No: calibrate it against native speakers first, and even then its labels never count as gold", "Only for spam"], 2, "LLM judges are generous and inconsistent across languages, especially low-resource ones."),
  ]),
};
