// Generated from the Module 3 learner workbook (PDF, client Drive folder, 17 Dec 2026). Edit the
// text here; the workbook's empty figure placeholders were left out.
import type { ModuleLessons } from "@/data/trust-ops/lesson-types";

export const lessons3: ModuleLessons = {
 "overview": [
  {
   "type": "h",
   "text": "Why this module exists"
  },
  {
   "type": "p",
   "text": "In Modules 1 and 2 you learned to read media with your own eyes and ears, and to trace where it came from. Now you'll add three machine signals:"
  },
  {
   "type": "ul",
   "items": [
    "the **digital passport** (content credentials, also called C2PA),",
    "**hidden watermarks**, such as Google's SynthID,",
    "**AI detector scores**."
   ]
  },
  {
   "type": "p",
   "text": "Each one answers one narrow question, and each has blind spots. The danger is treating any of them as the final word. This module teaches what each signal really proves, what it can't prove, and how to combine all of them, together with your source-and-context findings from Module 2, into **one evidence level**."
  },
  {
   "type": "h",
   "text": "What you'll be able to do by the end"
  },
  {
   "type": "table",
   "rows": [
    [
     "**Read a digital passport (C2PA manifest): who signed it, which tool, what edits, whether the signature is valid and the signer trusted, and what it can't establish**",
     "5 manifests",
     "5 of 5"
    ],
    [
     "**Say what a watermark result does and doesn't prove, and never treat missing credentials as proof of a fake**",
     "8 short scenarios",
     "8 of 8"
    ],
    [
     "**Work out how many detector flags are likely to be right, given the detector's error rates and how common fakes are in the queue**",
     "1 base-rate calculation",
     "Within ±5 points"
    ],
    [
     "**Combine conflicting signals into the right evidence level**",
     "6 lab cases",
     "5 of 6"
    ]
   ],
   "head": [
    "Outcome",
    "How you'll show it",
    "Pass mark"
   ]
  },
  {
   "type": "h",
   "text": "Tools you'll use"
  },
  {
   "type": "table",
   "rows": [
    [
     "**Content Credentials Verify**",
     "Reading a file's content credentials in the browser"
    ],
    [
     "**c2patool**",
     "Reading a manifest in detail from the command line"
    ],
    [
     "**SynthID Detector**",
     "Checking for Google's hidden watermark"
    ],
    [
     "**InVID-WeVerify synthetic-image and voice-clone detectors**",
     "Getting a detector score for images and audio"
    ],
    [
     "**Your approved commercial detectors**",
     "Getting a second, independent score"
    ]
   ],
   "head": [
    "Tool",
    "What it's for"
   ]
  }
 ],
 "lessons": [
  {
   "no": "3.1",
   "title": "Reading the digital passport (C2PA)",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "What it is"
    },
    {
     "type": "p",
     "text": "**C2PA** stands for the Coalition for Content Provenance and Authenticity. It was founded in February 2021 by Adobe, Arm, the BBC, Intel, Microsoft and Truepic to build an open standard for recording where a piece of media came from and how it was changed. **Content Credentials** is the everyday name for the same thing: the label people see."
    },
    {
     "type": "p",
     "text": "Think of it as a passport attached to a file. It travels with the file and records its history, but only while it stays attached, and only for tools that write one."
    },
    {
     "type": "h",
     "text": "What a manifest records"
    },
    {
     "type": "p",
     "text": "A C2PA **manifest** is the digital record inside the file. It typically shows:"
    },
    {
     "type": "ul",
     "items": [
      "**Who signed it:** the organisation or tool whose signing certificate was used.",
      "**Which tool** made or edited the file, for example a camera, an editing app or an AI generator.",
      "**What was done:** the edit history, such as \"created\", \"cropped\", \"colour adjusted\" or \"AI-generated\".",
      "**Ingredients:** earlier files it was built from, if any.",
      "**A digital fingerprint (hash)** of the content, which ties the manifest to this exact file."
     ]
    },
    {
     "type": "h",
     "text": "How the signature works"
    },
    {
     "type": "p",
     "text": "The manifest is digitally signed. When a validator checks it, it asks three questions:"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "**Is the signature intact?** Has anyone tampered with the manifest itself?",
      "**Is the signer trusted?** Is the signing certificate on a recognised trust list?",
      "**Does the file still match?** Does the content's fingerprint still match the one recorded in the manifest? If even part of the image has changed since signing, it won't."
     ]
    },
    {
     "type": "h",
     "text": "Three results, three meanings"
    },
    {
     "type": "p",
     "text": "When you check a file in Content Credentials Verify or c2patool, you'll get one of three results:"
    },
    {
     "type": "table",
     "rows": [
      [
       "Valid",
       "Who signed it and what they declared about it",
       "That the scene is real, or that the caption or claim is true"
      ],
      [
       "Broken / invalid",
       "The file changed after it was signed, often just an ordinary re-save or edit in a tool that doesn't support C2PA",
       "That the content is fake"
      ],
      [
       "Missing",
       "Nothing at all. Most genuine media carries no credentials",
       "That the content is fake, or that it is real"
      ]
     ],
     "head": [
      "Result",
      "What it shows",
      "What it does NOT show"
     ]
    },
    {
     "type": "p",
     "text": "The one rule to remember: **missing credentials never mean content is fake.**"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Digital passport (C2PA)**",
       "Who signed the file, and that it hasn't changed since",
       "That the scene is real or the claim is true; anything about files without one",
       "Stripped by many platforms on upload; a valid manifest can be attached to the wrong content"
      ]
     ],
     "head": [
      "Signal",
      "A positive result proves",
      "It cannot prove",
      "Watch out for"
     ]
    },
    {
     "type": "h",
     "text": "Reading three manifests, step by step"
    },
    {
     "type": "p",
     "text": "*Illustrative walkthrough. In the session, your trainer opens three files from the C2PA public test-file set* *in Content Credentials Verify.*"
    },
    {
     "type": "p",
     "text": "**File 1 – valid.** Verify shows a credentials panel. Read it top to bottom:"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "**Issued by:** the signer, such as a camera maker, an editing app or a news agency. This is often the organisation or app that exported the file, not the person who owns the rights.",
      "**Issued on:** when it was signed.",
      "**App or device used:** the camera, editing app or AI tool.",
      "**Actions:** what was done, for example opened, cropped, colour adjusted, or created with a generative AI tool.",
      "**Ingredients:** any earlier files it was built from, each with its own credentials."
     ]
    },
    {
     "type": "p",
     "text": "Log it, then ask yourself: does anything here prove the caption is true? It doesn't."
    },
    {
     "type": "p",
     "text": "**File 2 – broken.** The same image, edited after signing in a tool that doesn't support C2PA (for example, turned black and white). Verify now warns that the credentials can't be verified. The old manifest is still inside the file, but its fingerprint no longer matches the pixels. Log it as invalid, and note that an ordinary re-save or edit is the usual reason."
    },
    {
     "type": "p",
     "text": "**File 3 – missing.** A screenshot of File 1. Verify finds no credentials at all. Log it as missing, draw no conclusion, and move on to the other signals."
    },
    {
     "type": "callout",
     "text": "**Tip:** for full detail, open the same file in c2patool. It prints the whole manifest and reports which validation check failed, if any."
    },
    {
     "type": "h",
     "text": "Provenance is not truth"
    },
    {
     "type": "p",
     "text": "The C2PA's own explainer is clear on this. Content credentials don't say whether the provenance data is \"true\". They only show that it is well-formed, untampered, and signed by a signer on a known trust list."
    },
    {
     "type": "p",
     "text": "In practice, that means:"
    },
    {
     "type": "ul",
     "items": [
      "A **valid** passport on a genuine photo can still sit under a **false caption**. Always pair it with the source-and-context check from Module 2.",
      "A passport shows **who signed and what they declared**. If a signer declares something misleading, the signature is still valid."
     ]
    },
    {
     "type": "h",
     "text": "How passports get lost or misused"
    },
    {
     "type": "ul",
     "items": [
      "**Stripped on upload.** Many platforms remove metadata, including content credentials, when a file is uploaded. A screenshot removes them completely (Module 2).",
      "**Changed after signing.** Editing or re-saving in a tool that doesn't support C2PA breaks the match, so the credential shows as invalid.",
      "**Honest signature, misleading claim.** Researchers have shown that an AI-generated image can be passed through a C2PA-compatible editing tool and signed with valid credentials that mention only the human editing step. The signature checks out; the story is incomplete. A hidden watermark (3.2) or a detector (3.3) may disagree with it, which is exactly why you combine signals (3.4)."
     ]
    },
    {
     "type": "ul",
     "items": [
      "**Attached to the wrong file.** A credential only helps if it really belongs to the content in front of you. If a validator can't confirm the content still matches the manifest, or the credential was found through a look-alike match rather than read from the file itself, check that it truly belongs to this file before you rely on it."
     ]
    },
    {
     "type": "h",
     "text": "Writing it in the case log"
    },
    {
     "type": "code",
     "text": "C2PA: valid · Signer: [news agency] · Tool: [camera model] · Actions: captured, cropped · Signer trusted: yes · Note: proves origin and edits, not the caption. C2PA: missing · Note: no inference drawn. File arrived via messaging app. C2PA: invalid (content changed after signing) · Note: consistent with a re-save. Not evidence of manipulation on its own."
    },
    {
     "type": "kc",
     "no": "3.1",
     "questions": [
      {
       "q": "A photo's content credentials are valid and signed by a trusted news agency. Does that prove the caption is true?",
       "a": "No. It shows who signed the file and that it hasn't changed since. The caption can still be false, so run the source-and-context check."
      },
      {
       "q": "A file's credentials show as invalid because the content changed after signing. What's the most common innocent reason?",
       "a": "The file was re-saved or edited in a tool that doesn't support C2PA."
      },
      {
       "q": "A viral image has no content credentials at all. What can you conclude?",
       "a": "Nothing. Most genuine media has no credentials, and many platforms strip them."
      },
      {
       "q": "Name the three things a validator checks when it validates a manifest.",
       "a": "The signature is intact, the signer is on a trusted list, and the file still matches what was signed."
      }
     ]
    }
   ]
  },
  {
   "no": "3.2",
   "title": "Hidden watermarks",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "What a hidden watermark is"
    },
    {
     "type": "p",
     "text": "A content credential (3.1) is a label *attached to* the file. A hidden watermark is different: it's woven *into* the content itself, as tiny changes to pixels, sound or video frames that people can't see or hear but a matching detector can find."
    },
    {
     "type": "p",
     "text": "The best-known example is Google DeepMind's **SynthID**. Google launched it for images in August 2023 and has since extended it to audio, video and text. By May 2025 Google said over 10 billion pieces of content had been watermarked with it, and it opened the **SynthID Detector** portal, where approved users can upload content to check for the watermark."
    },
    {
     "type": "h",
     "text": "What survives, and what breaks it"
    },
    {
     "type": "p",
     "text": "**Built to survive everyday edits.** Because the watermark lives in the content rather than in the file's metadata, it doesn't disappear when a platform strips metadata. Google says SynthID is designed to stay detectable after common changes such as filters, colour and brightness changes, lossy compression and cropping. And because it sits in the pixels, a screenshot of a watermarked image often still carries it. That's why, in Module 2's survival table, watermarks last longer than metadata or credentials. There are limits, though: in one independent test, cutting 20% off an image that had already been re-compressed many times made the mark undetectable."
    },
    {
     "type": "p",
     "text": "**Not unbreakable.** Researchers presented a method at NeurIPS 2024 that adds noise to an image and then rebuilds it with a generative AI model. This \"regeneration attack\" removed pixel-level invisible watermarks in their tests. In plain terms: **running an image through another AI model can wash the watermark out.**"
    },
    {
     "type": "h",
     "text": "What a watermark result proves, and what it doesn't"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Hidden watermark (e.g. SynthID)**",
       "The content came from a participating AI tool",
       "That unmarked content is human-made",
       "Only works for participating providers, with the matching detector; re-running an image through another AI model removes it"
      ]
     ],
     "head": [
      "Signal",
      "A positive result proves",
      "It cannot prove",
      "Watch out for"
     ]
    },
    {
     "type": "h",
     "text": "The three possible answers"
    },
    {
     "type": "p",
     "text": "A watermark detector gives one of three answers:"
    },
    {
     "type": "ul",
     "items": [
      "**Detected.** The content (or part of it) carries the watermark, so it came from a tool that uses it. SynthID Detector can even highlight which parts of an image or which segments of audio carry it.",
      "**Not detected.** No watermark found. This does **not** mean a human made it. The content may come from a tool that doesn't watermark, from a different provider's tool, or the mark may have been"
     ]
    },
    {
     "type": "ul",
     "items": [
      "removed.",
      "**Inconclusive.** The detector can't tell either way, often because the file has been heavily processed."
     ]
    },
    {
     "type": "ul",
     "items": [
      "**\"Not detected\" never means human-made.** A watermark detector only knows its own watermark. It's silent about every other tool in the world."
     ]
    },
    {
     "type": "h",
     "text": "Writing it in the case log"
    },
    {
     "type": "code",
     "text": "Watermark (SynthID Detector): detected, upper half of the image · Note: generated with a Google AI tool, at least in part. Watermark (SynthID Detector): not detected · Note: no inference about human authorship; other tools don't use SynthID."
    },
    {
     "type": "kc",
     "no": "3.2",
     "questions": [
      {
       "q": "SynthID Detector says \"not detected\". A colleague writes \"confirmed human-made\". What's wrong with that?",
       "a": "\"Not detected\" only means no SynthID watermark was found. The content could come from a tool that doesn't use SynthID, or the mark could have been removed."
      },
      {
       "q": "Why does a pixel watermark usually survive a platform upload when content credentials don't?",
       "a": "The watermark lives in the pixels themselves. Credentials live in the file's metadata, which platforms often strip."
      },
      {
       "q": "What simple step can remove an invisible watermark from an AI image?",
       "a": "Running it through another AI model (a regeneration attack)."
      },
      {
       "q": "A watermark is detected in only part of an image. What does that suggest?",
       "a": "Part of the image was made or edited with a participating AI tool, possibly a hybrid or inpainted image. Check the rest of it separately."
      }
     ]
    }
   ]
  },
  {
   "no": "3.3",
   "title": "Detector scores and the base-rate trap",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "What a detector score is, and isn't"
    },
    {
     "type": "p",
     "text": "An AI detector looks at a file and returns a number, often between 0 and 1. It's tempting to read 0.91 as \"91% chance this is fake\". **It isn't.**"
    },
    {
     "type": "ul",
     "items": [
      "**A score is not a probability.** Unless a detector has been specially calibrated, a score of 0.7 doesn't mean a 70% chance of manipulation. It means the file resembles, to a certain degree, the fakes the detector was trained on.",
      "**Scores from different vendors can't be compared.** Each vendor trains on different data and scales its scores differently. 0.91 from one tool and 0.34 from another aren't a contradiction to average out; they're two different rulers.",
      "**Someone chose the threshold.** A \"fake\" label just means the score crossed a cut-off that someone set. Ask who set it, and for what kind of content."
     ]
    },
    {
     "type": "table",
     "rows": [
      [
       "**AI detector score**",
       "The content resembles the fakes the detector was trained on",
       "Anything about new generators, heavy compression or untested languages",
       "False alarms on compressed or filtered real content; scores from different vendors don't compare"
      ]
     ],
     "head": [
      "Signal",
      "A positive result proves",
      "It cannot prove",
      "Watch out for"
     ]
    },
    {
     "type": "h",
     "text": "When a detector is out of its depth"
    },
    {
     "type": "p",
     "text": "Detectors are only as good as the examples they learned from. Be cautious when you see:"
    },
    {
     "type": "ul",
     "items": [
      "**a new generator** the detector may never have seen,",
      "**heavy compression,** after many re-shares,",
      "**a screen recording** or screenshot,",
      "**an untested language** (for audio)."
     ]
    },
    {
     "type": "p",
     "text": "This isn't theoretical. In a 2025 study, researchers tested open-source detectors on deepfakes actually circulating online in 2024. Compared with the academic benchmarks they were originally tested on, performance (measured as AUC) fell by about 50% for video, 48% for audio and 45% for images. Commercial detectors did better, but still didn't match trained human forensic analysts."
    },
    {
     "type": "h",
     "text": "The base-rate trap"
    },
    {
     "type": "p",
     "text": "This is the single most important idea in this module."
    },
    {
     "type": "p",
     "text": "Imagine a detector that **catches 95% of fakes** and **wrongly flags only 5% of real items**. That sounds excellent. Now put it on a queue where **only 2% of items are actually fake**."
    },
    {
     "type": "p",
     "text": "Out of every 1,000 items:"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Fakes in the queue**",
       "2% of 1,000",
       "20 fakes"
      ],
      [
       "**Real items in the queue**",
       "1,000 − 20",
       "980 real"
      ],
      [
       "**Fakes correctly flagged**",
       "95% of 20",
       "19"
      ],
      [
       "**Real items wrongly flagged**",
       "5% of 980",
       "49"
      ],
      [
       "**Total flags**",
       "19 + 49",
       "68"
      ],
      [
       "**Share of flags that are wrong**",
       "49 ÷ 68",
       "**about 72%**"
      ]
     ],
     "head": [
      "Step",
      "Working",
      "Result"
     ]
    },
    {
     "type": "p",
     "text": "So when this \"95% accurate\" detector flags something, **it's wrong almost three times out of four.** The detector didn't get worse; fakes are simply rare in this queue, so the small error rate on the huge pile of real items swamps the true catches."
    },
    {
     "type": "p",
     "text": "**The method, every time:**"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "Start with 1,000 items.",
      "Split them into fakes and real, using how common fakes are in this queue.",
      "Multiply the fakes by the catch rate. Those are the correct flags.",
      "Multiply the real items by the false-alarm rate. Those are the wrong flags.",
      "Wrong flags ÷ all flags = the share of flags that are wrong."
     ]
    },
    {
     "type": "p",
     "text": "**Try it yourself.** Same detector (catches 95%, false alarms 5%), but during an election surge **20%** of the queue is fake. What share of flags are wrong? *(Answer at the end of the workbook.)*"
    },
    {
     "type": "p",
     "text": "The lesson: **how common fakes are in your queue matters as much as how good the detector is.** That's why a detector score is a hint, never proof on its own."
    },
    {
     "type": "h",
     "text": "Writing it in the case log"
    },
    {
     "type": "code",
     "text": "Detector A (vendor X, v3.2): 0.91 · Detector B (vendor Y): 0.34 · Note: scores not comparable across vendors; file is a screen recording, outside tested conditions. Treated as a weak signal."
    },
    {
     "type": "kc",
     "no": "3.3",
     "questions": [
      {
       "q": "A detector returns 0.8. A colleague writes \"80% likely fake\". What's wrong?",
       "a": "A score isn't a probability unless the detector has been calibrated. Log the score, not a percentage."
      },
      {
       "q": "Two detectors give 0.91 and 0.34. Should you average them to 0.63?",
       "a": "No. They're on different scales. Record both, note the conflict, and look for other signals."
      },
      {
       "q": "Name two situations where a detector is likely to be out of its depth.",
       "a": "Any two of: a new generator, heavy compression, a screen recording, an untested language."
      },
      {
       "q": "Why does a detector's share of wrong flags go up when fakes are rarer in the queue?",
       "a": "Real items far outnumber fakes, so even a small false-alarm rate produces more wrong flags than correct catches.\n\n**Base-rate practice (20% fake):** 200 fakes and 800 real items. Correct flags: 95% of 200 = 190. Wrong flags: 5% of 800 = 40. Share wrong: 40 ÷ 230 = **about 17%**. Same detector, very different result."
      }
     ]
    }
   ]
  },
  {
   "no": "3.4",
   "title": "Combining signals into one evidence level",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "You now have up to five kinds of signal on any case:"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "**Your checklist clues** (Module 2: I1–I6, V1–V6, A1–A5)",
      "**Source and context** (Module 2: earliest copy, original publisher, does the claim match?)",
      "**The digital passport** (3.1)",
      "**The hidden watermark** (3.2)",
      "**Detector scores** (3.3)"
     ]
    },
    {
     "type": "p",
     "text": "The job is to turn them into **one evidence level** that anyone can understand and that holds up on appeal."
    },
    {
     "type": "h",
     "text": "The five evidence levels"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Confirmed**",
       "Valid passport or watermark match, plus the original source or the creator's admission"
      ],
      [
       "**Strong**",
       "Two or more independent signals agree"
      ],
      [
       "**Moderate**",
       "One reliable signal plus consistent context"
      ],
      [
       "**Inconclusive**",
       "Signals conflict, or the only signal is outside the tool's tested range"
      ],
      [
       "**No evidence**",
       "Full checklist run, nothing found"
      ]
     ],
     "head": [
      "Evidence level",
      "What it takes"
     ]
    },
    {
     "type": "h",
     "text": "Context is a signal too"
    },
    {
     "type": "p",
     "text": "Who posted it, when, how it spread, and whether the source-and-context check matched the claim. This is often the strongest signal you have, and the only one that catches genuine media with a false story."
    },
    {
     "type": "h",
     "text": "How to weigh signals"
    },
    {
     "type": "ul",
     "items": [
      "**Count independent signals, not tools.** Two detectors trained on similar data aren't two independent signals. A detector plus a visible checklist clue plus a source trace are.",
      "**Know what each signal can and can't say.** A missing passport says nothing. \"Watermark not detected\" says nothing about human authorship. A detector score is a hint.",
      "**Discount signals used outside their range.** A detector score on a heavily compressed screen recording counts for less.",
      "**When signals genuinely conflict and you can't resolve it, stop at \"Inconclusive\".** That's an honest, defensible answer. Escalate or send for further review rather than forcing a verdict."
     ]
    },
    {
     "type": "h",
     "text": "Worked example: the protest video"
    },
    {
     "type": "p",
     "text": "*Illustrative training case.*"
    },
    {
     "type": "p",
     "text": "A video claims to show a protest today. Here's what you find:"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Digital passport**",
       "Missing",
       "Nothing. Most real video has none"
      ],
      [
       "**Watermark**",
       "Not detected",
       "Nothing about human authorship"
      ],
      [
       "**Detector A**",
       "0.91",
       "Looks like its training fakes, but the file is a heavily compressed re-share"
      ],
      [
       "**Detector B**",
       "0.34",
       "Different vendor, different scale; can't be compared with A"
      ]
     ],
     "head": [
      "Signal",
      "Result",
      "What it really says"
     ]
    },
    {
     "type": "p",
     "text": "**Stage 1 – machine signals only.** The detectors conflict and the file is outside their tested conditions. Evidence level: **Inconclusive.** Don't act yet."
    },
    {
     "type": "p",
     "text": "**Stage 2 – add your own work.** You run the full video and audio checklists: everything passes. A keyframe search finds the same footage published this morning by an established news agency, at the place and on the date claimed."
    },
    {
     "type": "p",
     "text": "**Final call.** No reliable signal of manipulation, and the context matches. Evidence level for manipulation: **No evidence.** Detector A's 0.91 was a false alarm on compressed real footage: exactly the trap 3.3 warned about."
    },
    {
     "type": "code",
     "text": "Case 2041 · Video · Suspected manipulation · C2PA: missing · Watermark: not detected · Detector A 0.91, Detector B 0.34 (not comparable; compressed re-share) · Checklists V1–V6, A1–A5: all pass · Source: original found, news agency, same date and place · Evidence of manipulation: none · Route: no action."
    },
    {
     "type": "p",
     "text": "Compare a different case: an image where SynthID Detector finds a watermark **and** the person who posted it admits they made it with an AI tool. A watermark match plus the creator's admission: **Confirmed.**"
    },
    {
     "type": "kc",
     "no": "3.4",
     "questions": [
      {
       "q": "A face swap is flagged by a detector (0.88) and fails V3 (jaw seam at 0:06). Nothing else is known. What evidence level?",
       "a": "Strong: two independent signals (a detector and a visible clue) agree. Not Confirmed, because there's no passport, watermark match, original source or admission."
      },
      {
       "q": "Two detectors from different vendors both score above 0.9 on the same compressed screen recording. Is that \"Strong\"?",
       "a": "No. Both are used outside their tested range on the same file, and they may share training data. On their own, Inconclusive."
      },
      {
       "q": "One reliable checklist clue (I4: garbled sign) plus context showing the account posts AI art. What level?",
       "a": "Moderate: one reliable signal plus consistent context."
      },
      {
       "q": "When is \"Inconclusive\" the right answer, rather than a failure?",
       "a": "When signals conflict and you can't resolve the conflict, or the only signal you have is outside the tool's tested range."
      }
     ]
    }
   ]
  },
  {
   "no": "3.5",
   "title": "Lab worksheet: conflicting signals",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "You'll work through six cases where the passport, the watermark, two detectors and the context disagree. For each one, write a short note on what each signal really proves, then set one evidence level."
    },
    {
     "type": "p",
     "text": "**Example from the outline:** a real protest video has no credentials and scores 0.91 on one detector and 0.34 on another."
    },
    {
     "type": "h",
     "text": "For each case, fill in this sheet"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Digital passport (C2PA)**",
       "",
       "",
       ""
      ],
      [
       "**Hidden watermark**",
       "",
       "",
       ""
      ],
      [
       "**Detector 1**",
       "",
       "",
       ""
      ],
      [
       "**Detector 2**",
       "",
       "",
       ""
      ],
      [
       "**Source and context**",
       "",
       "",
       ""
      ],
      [
       "**Checklist clues (IDs)**",
       "",
       "",
       ""
      ]
     ],
     "head": [
      "Signal",
      "Result",
      "What it proves",
      "What it can't prove"
     ]
    },
    {
     "type": "h",
     "text": "Case summary sheet"
    },
    {
     "type": "table",
     "rows": [
      [
       "**1**",
       "",
       "",
       ""
      ],
      [
       "**2**",
       "",
       "",
       ""
      ],
      [
       "**3**",
       "",
       "",
       ""
      ],
      [
       "**4**",
       "",
       "",
       ""
      ],
      [
       "**5**",
       "",
       "",
       ""
      ],
      [
       "**6**",
       "",
       "",
       ""
      ]
     ],
     "head": [
      "Case",
      "Evidence level",
      "The one or two signals that decided it",
      "Route (decide / label / escalate / native review)"
     ]
    },
    {
     "type": "h",
     "text": "Questions to ask on every case"
    },
    {
     "type": "ul",
     "items": [
      "Which signals are **independent** of each other?",
      "Is any signal being used **outside its tested range** (compression, screen recording, new generator, untested language)?",
      "Am I reading a **missing** signal as if it were a result?",
      "Would my evidence level hold up if someone appealed it?"
     ]
    }
   ]
  },
  {
   "no": "3.6",
   "title": "Getting ready for the assessment",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "What you'll be asked to do"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Manifests**",
       "Read 5 manifests: signer, tool, edits, valid or not, signer trusted or not, and what each can't establish",
       "5 of 5"
      ],
      [
       "**Base rate**",
       "Work out what share of a detector's flags are wrong for a given queue",
       "Within ±5 points"
      ],
      [
       "**Scenarios**",
       "Answer 8 short scenarios on what a signal does and doesn't prove",
       "8 of 8"
      ],
      [
       "**Lab**",
       "Your six conflicting-signal cases from 3.5",
       "5 of 6"
      ]
     ],
     "head": [
      "Part",
      "What you do",
      "Pass mark"
     ]
    },
    {
     "type": "h",
     "text": "How to prepare"
    },
    {
     "type": "ul",
     "items": [
      "Re-read the three result tables (3.1, 3.2, 3.3) until you can say what each signal **can't** prove without looking.",
      "Do the base-rate method by hand at least twice with different numbers. Always start from 1,000 items.",
      "For every scenario, ask: *is this signal missing, negative, or out of range?* Missing and negative results almost never prove anything."
     ]
    }
   ]
  }
 ],
 "summary": [
  {
   "type": "h",
   "text": "Quick reference: the four signals"
  },
  {
   "type": "table",
   "rows": [
    [
     "**Digital passport (C2PA)**",
     "Who signed it, and that it hasn't changed since",
     "Nothing; most real media has none",
     "Reading \"valid\" as \"true\""
    ],
    [
     "**Hidden watermark**",
     "It came from a participating AI tool",
     "Nothing about human authorship",
     "Reading \"not detected\" as \"human-made\""
    ],
    [
     "**Detector score**",
     "It resembles the detector's training fakes",
     "Nothing certain; detectors miss fakes too",
     "Reading a score as a probability; ignoring base rates"
    ],
    [
     "**Source and context**",
     "Where, when and by whom it first appeared",
     "Keep looking, or stop at \"Inconclusive\"",
     "Skipping it because a tool gave an answer"
    ]
   ],
   "head": [
    "Signal",
    "Positive result proves",
    "Missing or negative result means",
    "Biggest trap"
   ]
  },
  {
   "type": "p",
   "text": "**Evidence levels:** Confirmed · Strong · Moderate · Inconclusive · No evidence (see 3.4)."
  },
  {
   "type": "h",
   "text": "Key takeaways"
  },
  {
   "type": "ul",
   "items": [
    "Each tool answers one narrow question. None of them answers \"is this true?\"",
    "**Missing credentials never mean fake. \"Not detected\" never means human-made.**",
    "A detector score is a hint, not a probability, and scores from different vendors don't compare.",
    "When fakes are rare in a queue, most flags can be wrong, even from a strong detector.",
    "Count independent signals, not tools. Context is a signal, and often the strongest one.",
    "\"Inconclusive\" is an honest answer. Forcing a verdict is not."
   ]
  },
  {
   "type": "h",
   "text": "Common myths"
  },
  {
   "type": "table",
   "rows": [
    [
     "**\"No content credentials, so it's probably fake.\"**",
     "Most genuine media carries none, and platforms strip them on upload."
    ],
    [
     "**\"The credential is valid, so the story is true.\"**",
     "It shows who signed and what they declared, not whether the caption is honest."
    ],
    [
     "**\"SynthID found nothing, so a person made it.\"**",
     "It only finds its own watermark. Other tools don't use it, and marks can be removed."
    ],
    [
     "**\"0.9 means a 90% chance it's fake.\"**",
     "Scores aren't probabilities unless specially calibrated."
    ],
    [
     "**\"A 95% accurate detector is right 95% of the time it flags something.\"**",
     "That depends on how common fakes are. At 2%, about 72% of its flags are wrong."
    ],
    [
     "**\"Three detectors agree, so that's three signals.\"**",
     "Detectors trained on similar data can fail together. They may count as one."
    ]
   ],
   "head": [
    "Myth",
    "Reality"
   ]
  },
  {
   "type": "details",
   "title": "Sources and verification log",
   "blocks": [
    {
     "type": "p",
     "text": "Every factual claim in this workbook was checked against at least two sources. Primary sources (standards bodies, the tool makers, peer-reviewed research) came first."
    },
    {
     "type": "table",
     "rows": [
      [
       "**C2PA founded Feb 2021 by Adobe, Arm, BBC, Intel, Microsoft, Truepic**",
       "C2PA founding press release (22 Feb 2021)",
       "Microsoft news release; Adobe blog"
      ],
      [
       "**A manifest is signed; validation checks signature, trusted signer, and that content still matches**",
       "C2PA Technical Specification",
       "Arm Learning Path: Detect an unauthorized change"
      ],
      [
       "**Validator name shown is often the exporter, not the rights owner; c2patool shows which check failed**",
       "Content Authenticity Initiative FAQ",
       "Arm Learning Path: Detect an unauthorized change"
      ],
      [
       "**Content credentials don't judge whether provenance is \"true\"; missing credentials are no reason for distrust**",
       "C2PA Explainer",
       "Golaszewski et al., arXiv 2604.24890 (2026)"
      ],
      [
       "**Credentials can be lost when files are uploaded to platforms that don't support them**",
       "Adobe Help: Inspect tool",
       "C2PA Explainer"
      ],
      [
       "**A valid manifest can claim only a human edit while the pixels carry an AI watermark (\"Integrity Clash\")**",
       "arXiv 2603.02378, \"Authenticated Contradictions from Desynchronized Provenance and Watermarking\"",
       "Microsoft, arXiv 2602.18681 (reversal attacks)"
      ],
      [
       "**SynthID launched for images 29 Aug 2023 (audio Nov 2023)**",
       "Google DeepMind blog, 29 Aug 2023",
       "MIT Technology Review; TechCrunch; SynthID page"
      ],
      [
       "**Over 10 billion items watermarked; SynthID Detector announced 20 May 2025, highlights watermarked parts**",
       "Google blog: SynthID Detector",
       "Engadget; SynthID- Image report, arXiv 2510.09263"
      ],
      [
       "**SynthID designed to survive filters, colour changes, lossy compression and cropping; heavy crops on degraded images can defeat it**",
       "Google DeepMind blog; SynthID page",
       "Magica: SynthID verification limits; TechCabal explainer"
      ],
      [
       "**Regeneration attacks remove pixel-level invisible watermarks**",
       "Zhao et al., NeurIPS 2024 proceedings",
       "arXiv 2306.01953"
      ],
      [
       "**Detector scores aren't probabilities unless calibrated**",
       "LAVA, arXiv 2604.23957",
       "Gazis et al., arXiv 2609.25017"
      ],
      [
       "**Real-world deepfakes cut open-source detector AUC by about 50% (video), 48% (audio), 45% (image); commercial tools better but below human analysts**",
       "Chandra et al., Deepfake-Eval-2024, arXiv 2503.02857",
       "Reality Defender: Why lab benchmarks fail"
      ],
      [
       "**Base-rate example: 19 true and 49 false flags per 1,000, about 72% wrong**",
       "Programme outline, 3.3 (internal)",
       "Recalculated in code: 49 ÷ 68 = 72.1%; 20% case: 40 ÷ 230 = 17.4%"
      ],
      [
       "**Protest-video worked example, Case 2041**",
       "Illustrative training case based on the outline's 3.5 example",
       "Not a real event"
      ]
     ],
     "head": [
      "Claim in this workbook",
      "Primary source",
      "Cross-checked with"
     ]
    }
   ]
  }
 ]
};
