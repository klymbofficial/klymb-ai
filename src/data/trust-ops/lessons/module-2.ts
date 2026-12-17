// Generated from the Module 2 learner workbook (PDF, client Drive folder, 17 Dec 2026). Edit the
// text here; the workbook's empty figure placeholders were left out.
import type { ModuleLessons } from "@/data/trust-ops/lesson-types";

export const lessons2: ModuleLessons = {
 "overview": [
  {
   "type": "h",
   "text": "Why this module exists"
  },
  {
   "type": "p",
   "text": "Module 1 taught you how fakes are made. Module 2 turns that into a method you can repeat. Two reviewers looking at the same file should check the same things, in the same order, and write them down the same way. That's what the numbered checklists are for."
  },
  {
   "type": "p",
   "text": "This module also covers two traps that catch experienced reviewers:"
  },
  {
   "type": "ul",
   "items": [
    "**Clues disappear when a file is re-shared.** A missing clue is not a clean result.",
    "**Real media can tell a false story.** A genuine photo shown with the wrong date, place or event can mislead more than any deepfake, and no checklist or detector will catch it."
   ]
  },
  {
   "type": "h",
   "text": "What you'll be able to do by the end"
  },
  {
   "type": "table",
   "rows": [
    [
     "**Run the right checklist and cite clue IDs in the case log**",
     "10 checklist cases",
     "80% agreement with the answer key"
    ],
    [
     "**Trace a media item to its original source, check its date, place and event, and tell content manipulation from context manipulation**",
     "5 source-and-context cases",
     "4 of 5"
    ],
    [
     "**Predict which clues survive a re-share path, such as WhatsApp, then a screenshot, then an upload**",
     "10 survival predictions",
     "8 of 10"
    ],
    [
     "**Spot real content that only looks fake because of compression, filters or low light**",
     "5 look-alike items",
     "4 of 5"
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
     "**InVID-WeVerify plugin**",
     "Pulling keyframes from video, magnifier, forensic filters, metadata"
    ],
    [
     "**Forensically or FotoForensics**",
     "Error-level and noise analysis on images"
    ],
    [
     "**ExifTool**",
     "Reading file metadata"
    ],
    [
     "**Audacity or Sonic Visualiser**",
     "Viewing audio as a spectrogram"
    ],
    [
     "**Google Lens, TinEye, Yandex**",
     "Reverse image search for earlier copies"
    ],
    [
     "**Maps, street imagery, news archives**",
     "Checking date and place"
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
   "no": "2.1",
   "title": "The image checklist (I1–I6)",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "Every image gets the same six checks, in the same order. Each check has an ID, so your case log is short, specific and comparable with a colleague's."
    },
    {
     "type": "table",
     "rows": [
      [
       "**I1**",
       "Shadows and lighting",
       "Do shadows on people and background point the same way?"
      ],
      [
       "**I2**",
       "Reflections",
       "Do eyes, glasses, windows and water reflect the scene?"
      ],
      [
       "**I3**",
       "Lines and geometry",
       "Are walls, doors and horizons straight and consistent?"
      ],
      [
       "**I4**",
       "Text and signs",
       "Are letters readable, correctly spelled, in the right script?"
      ],
      [
       "**I5**",
       "Hands and accessories",
       "Count fingers; check earrings, teeth and glasses match"
      ],
      [
       "**I6**",
       "Edges and seams",
       "Hair against background; borders of any edited patch"
      ]
     ],
     "head": [
      "ID",
      "Check",
      "What to look at"
     ]
    },
    {
     "type": "h",
     "text": "How to run each check"
    },
    {
     "type": "ul",
     "items": [
      "**I1 Shadows and lighting.** Find two or three objects with clear shadows: a person, a lamp post, a car. Do they all fall the same way? Is the light on a face coming from the same side as the light on the wall behind it? Image generators and pasted-in people often get this wrong.",
      "**I2 Reflections.** Zoom into eyes, glasses, shop windows, puddles and car paint. A reflection should show something that's actually in the scene. Mismatched catch-lights in the two eyes are a classic sign of a generated face.",
      "**I3 Lines and geometry.** Follow door frames, tiles, railings and the horizon. In a real photo, parallel lines stay parallel or meet at a sensible vanishing point. Warped or wobbling lines suggest generation or heavy editing.",
      "**I4 Text and signs.** Read every sign, label and logo. Is it spelled correctly, in the right script for the place shown? Garbled letters are one of the strongest clues for diffusion images."
     ]
    },
    {
     "type": "ul",
     "items": [
      "**I5 Hands and accessories.** Count fingers. Check that earrings match, teeth look like separate teeth, and both sides of a pair of glasses agree.",
      "**I6 Edges and seams.** Look where hair meets background and around anything that might have been added or removed. Halos, smudges or a sudden change in sharpness point to an edited patch."
     ]
    },
    {
     "type": "h",
     "text": "Tools that help, and how not to over-read them"
    },
    {
     "type": "p",
     "text": "**Zoom and enhance.** The InVID-WeVerify magnifier lets you zoom into fine detail. Zooming doesn't add information, it only makes what's there easier to see."
    },
    {
     "type": "p",
     "text": "**Error level analysis (ELA).** Available in FotoForensics and Forensically. ELA re-saves a JPEG and shows how much each area changed. In an untouched JPEG, similar areas should look similar. A patch that stands out *may* have been edited."
    },
    {
     "type": "p",
     "text": "ELA is easy to misread, so keep these rules in mind:"
    },
    {
     "type": "ul",
     "items": [
      "It's designed for JPEGs. On PNGs, or images converted to very few colours (like GIFs), the results aren't meaningful.",
      "High-contrast edges, text and fine textures always look brighter. That's normal, not evidence.",
      "An image that has been re-saved many times, which most shared images have, looks flat everywhere. A clean ELA result does not mean an untouched image.",
      "ELA analyses the file, not the scene. A real photo of a fake document is still a real photo."
     ]
    },
    {
     "type": "p",
     "text": "Even the people who built these tools say the results need human interpretation. Treat ELA and noise analysis as a pointer for where to look harder, never as a verdict."
    },
    {
     "type": "p",
     "text": "**Noise analysis.** Every camera sensor leaves a fine, even grain. A pasted or generated patch often has different grain from the rest of the picture. The same caution applies: compression and filters change noise too."
    },
    {
     "type": "h",
     "text": "Writing it in the case log"
    },
    {
     "type": "p",
     "text": "Cite the clue ID, say pass or fail, and describe exactly what you saw:"
    },
    {
     "type": "code",
     "text": "I1 fail: shadow on the face points left, background shadows point right. I4 fail: shop sign reads \"PHARMCY\", other signs in the street are correct. I5 pass: five fingers on both hands, earrings match."
    },
    {
     "type": "p",
     "text": "A \"pass\" is worth recording too. It shows you ran the check."
    },
    {
     "type": "kc",
     "no": "2.1",
     "questions": [
      {
       "q": "A face has a bright catch-light in the left eye and none in the right. Which check, and is it a pass or a fail?",
       "a": "I2 Reflections. A fail: the two eyes should reflect the same light."
      },
      {
       "q": "ELA on a news photo shows bright outlines around the text of a headline. Is that evidence of editing?",
       "a": "No. High-contrast edges and text always look brighter in ELA."
      },
      {
       "q": "ELA shows a completely even, dark result. Does that prove the image is untouched?",
       "a": "No. Images re-saved many times look flat everywhere in ELA."
      },
      {
       "q": "Write a case-log line for a photo where the protest banner reads \"DEMOCRACI\".",
       "a": "\"I4 fail: protest banner reads 'DEMOCRACI'.\""
      }
     ]
    }
   ]
  },
  {
   "no": "2.2",
   "title": "The video and audio checklists (V1–V6, A1–A5)",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "Video gets six checks and audio gets five. Most of them come straight from the clues you learned in Module 1, now numbered so everyone runs them the same way."
    },
    {
     "type": "table",
     "rows": [
      [
       "**V1**",
       "Lip sync on p, b and m sounds",
       "A1",
       "Breaths and mouth sounds present"
      ],
      [
       "**V2**",
       "Natural blinking and head movement",
       "A2",
       "Emphasis and pace fit the words"
      ],
      [
       "**V3**",
       "Face edge at jaw and hairline",
       "A3",
       "Room sound changes as the speaker moves"
      ],
      [
       "**V4**",
       "Objects stay consistent across frames",
       "A4",
       "Spectrogram has no gaps or cut-off highs"
      ],
      [
       "**V5**",
       "No flicker between frames",
       "A5",
       "Call-back to a known number for fraud cases"
      ],
      [
       "**V6**",
       "Sound matches the setting",
       "",
       ""
      ]
     ],
     "head": [
      "ID",
      "Video check",
      "ID",
      "Audio check"
     ]
    },
    {
     "type": "h",
     "text": "Running the video checks"
    },
    {
     "type": "p",
     "text": "Always watch twice: once at normal speed for the overall impression, then slowly for the checks."
    },
    {
     "type": "ul",
     "items": [
      "**V1 Lip sync.** Listen for p, b and m. The lips must close fully on each. Lips that stay slightly open, or close a beat late, are a lip-sync clue.",
      "**V2 Blinking and head movement.** People blink roughly 17 times a minute, more when talking, and move their head naturally. A stare that lasts too long, or a head that moves stiffly while the face stays oddly still, is worth noting. Caution: early deepfakes famously didn't blink, but once researchers published that in 2018, newer tools learned to blink. Normal blinking is not proof of a real video.",
      "**V3 Face edge.** Watch the jaw and hairline, especially when the head turns or a hand crosses the face. Blurring, flicker or a visible line there points to a face swap.",
      "**V4 Object consistency.** Pick two or three objects, such as a cup, a ring or a sign, and follow them through the clip. Do they stay the same shape, colour and position?",
      "**V5 Flicker.** Step through frame by frame. Textures that shimmer or change from one frame to the next are typical of generated video.",
      "**V6 Sound matches the setting.** A speech in a big hall should echo. A street scene should have traffic. Studio-clean sound in a noisy place is a mismatch."
     ]
    },
    {
     "type": "p",
     "text": "**Keyframes.** The InVID-WeVerify plugin can split a video into keyframes, the most representative still frames, so you don't have to pause by hand. You can then inspect each keyframe closely, or reverse-search it to find earlier copies of the video (more on that in 2.3)."
    },
    {
     "type": "h",
     "text": "Running the audio checks"
    },
    {
     "type": "ul",
     "items": [
      "**A1 Breaths and mouth sounds.** Real speakers breathe before long sentences, click, swallow. Their absence is a clue.",
      "**A2 Emphasis and pace.** Does the stress fall on the right words? Is the pace natural, with small hesitations, or perfectly even?",
      "**A3 Room sound.** If the speaker moves, or the scene changes, the background should change too. A constant, perfectly clean background is suspicious.",
      "**A4 Spectrogram.** Open the audio in Audacity or Sonic Visualiser and switch to spectrogram view. Look for a flat \"ceiling\" where high frequencies are cut off, and for unnatural silent gaps between phrases.",
      "**A5 Call-back.** This one isn't about the file at all. Any audio that asks for money, access or urgent action gets a call-back on a number you already have. This is the lesson of the Arup case from Module 1."
     ]
    },
    {
     "type": "p",
     "text": "**Remember:** phone networks and messaging apps also cut high frequencies from real audio. An A4 \"fail\" on its own is a hint, not proof."
    },
    {
     "type": "h",
     "text": "Writing it in the case log"
    },
    {
     "type": "code",
     "text": "V3 fail: blur along the jawline at 0:07 when the head turns left. V1 fail: lips don't close on \"budget\" at 0:12 or \"payment\" at 0:15. A1 fail: no audible breaths across 40 seconds of continuous speech. A5: request involves a payment. Call-back to the number in the staff directory, not yet completed. Escalated."
    },
    {
     "type": "p",
     "text": "Always add a timestamp for video and audio clues. It lets anyone reviewing your decision find the exact moment."
    },
    {
     "type": "kc",
     "no": "2.2",
     "questions": [
      {
       "q": "A CEO's voice note asks finance to move money today. The audio sounds perfectly natural. Which check applies, and what do you do?",
       "a": "A5. Don't act on it; call back on a number you already have, and escalate."
      },
      {
       "q": "In a speech video, the lips never fully close on \"people\" or \"budget\". Which check fails?",
       "a": "V1 Lip sync."
      },
      {
       "q": "Why should every video or audio clue in your log carry a timestamp?",
       "a": "So anyone reviewing the decision can find the exact moment."
      },
      {
       "q": "The spectrogram of a phone recording shows a flat ceiling. Is that enough to call it a clone?",
       "a": "No. Phone networks cut high frequencies from real audio too. It's a hint, not proof."
      }
     ]
    }
   ]
  },
  {
   "no": "2.3",
   "title": "Source and context: when real media tells a false story",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "So far, every check has been about the media itself. But some of the most misleading content online is completely genuine footage with a false story attached. No checklist or detector will catch that, because nothing in the file has been changed."
    },
    {
     "type": "h",
     "text": "Content manipulation versus context manipulation"
    },
    {
     "type": "ul",
     "items": [
      "**Content manipulation:** the pixels or the sound were edited or generated. Your checklists (I1–I6, V1–V6, A1–A5) are built to find this.",
      "**Context manipulation:** the media is untouched, but the story around it is false: the wrong date, the wrong place, the wrong event, the wrong speaker. Only source-and-context checks find this."
     ]
    },
    {
     "type": "h",
     "text": "The five types"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Content manipulated**",
       "Pixels or audio edited or generated",
       "A face swapped into a speech",
       "Checklists I1–I6, V1– V6, A1–A5"
      ],
      [
       "**Reused media**",
       "Genuine media taken from another time or event",
       "Old flood footage shared as today's storm",
       "Reverse search for earlier copies"
      ],
      [
       "**Misleading caption or place**",
       "Genuine media, false location or claim",
       "A protest in one country captioned as another",
       "Check visible clues against maps and news"
      ],
      [
       "**Wrong attribution or clipping**",
       "Genuine clip, wrong speaker or cut to change meaning",
       "A sentence clipped out of a longer interview",
       "Find and compare the full original"
      ],
      [
       "**Hybrid / crossmodal**",
       "Genuine video paired with synthetic audio or overlay",
       "Real rally clip dubbed with a cloned voice",
       "Trace the original video **and** run A1–A5"
      ]
     ],
     "head": [
      "Type",
      "What happened",
      "Example",
      "How to check"
     ]
    },
    {
     "type": "p",
     "text": "**Hybrid media is the trickiest.** The video passes every visual check because it really is genuine footage. Only when you trace the original, or run the audio checks, does the cloned voice show up. So for hybrid items, always do both."
    },
    {
     "type": "p",
     "text": "**Authentic doesn't mean true.** A genuine photo, clip or recording proves nothing about the caption, date or claim attached to it."
    },
    {
     "type": "h",
     "text": "Tracing the source"
    },
    {
     "type": "p",
     "text": "The goal is to find the **earliest copy** and the **original publisher**."
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "**Reverse search the image, or keyframes from the video.** Use more than one engine, because each indexes different parts of the web:"
     ]
    },
    {
     "type": "p",
     "text": "**Google Lens:** a strong general first pass: objects, places, text."
    },
    {
     "type": "p",
     "text": "**TinEye:** best for finding exact and edited copies. Sort results by \"oldest\" to see the earliest copy TinEye found. Note: that's the date TinEye's crawler found it, not the date it first went online."
    },
    {
     "type": "p",
     "text": "**Yandex:** often finds matches the others miss, especially for faces and places."
    },
    {
     "type": "ol",
     "start": 2,
     "items": [
      "**For video, search keyframes.** Pull keyframes with InVID-WeVerify and reverse-search each one.",
      "**Follow the trail.** The first person to upload something isn't always the person who made it. Keep following earlier copies until you reach the original publisher.",
      "**Remember the limits.** A search engine only shows what it has indexed. \"No earlier copy found\" is not proof that none exists."
     ]
    },
    {
     "type": "h",
     "text": "Checking date, place and event"
    },
    {
     "type": "p",
     "text": "Metadata is usually stripped by the time media reaches you, so you check what you can *see*:"
    },
    {
     "type": "ul",
     "items": [
      "**Signs and language.** Street names, shop signs, number plates, the script and language used.",
      "**Weather and season.** Snow, leaves, rain, clothing. Compare with weather records for the claimed date.",
      "**Landmarks.** Buildings, mountains, bridges. Compare with maps and street imagery.",
      "**Shadows.** Their direction and length give a rough time of day.",
      "**News reports.** Did a credible outlet report this event, at this place, on this date?"
     ]
    },
    {
     "type": "h",
     "text": "Recording it"
    },
    {
     "type": "p",
     "text": "Log three things:"
    },
    {
     "type": "code",
     "text": "Earliest copy: TinEye, 14 March 2021, regional news site · Original publisher: the same site, staff photographer credited · Claim match: no. Shared today as \"this morning's floods\", but the photo is from 2021."
    },
    {
     "type": "p",
     "text": "This becomes the **context signal** you'll combine with other evidence in Module 3."
    },
    {
     "type": "kc",
     "no": "2.3",
     "questions": [
      {
       "q": "A real photo of a 2019 protest is shared as \"happening now\". Which of the five types is it?",
       "a": "Reused media."
      },
      {
       "q": "A genuine rally video has a cloned voice dubbed over it. Which type, and which two checks must you run?",
       "a": "Hybrid / crossmodal. Trace the original video and run A1–A5."
      },
      {
       "q": "TinEye finds no earlier copy of an image. Does that prove the image is original?",
       "a": "No. A search engine only finds what it has indexed."
      },
      {
       "q": "Name three visible clues you could use to check where a video was filmed.",
       "a": "Any three of: signs and language, number plates, weather and season, landmarks, shadows."
      }
     ]
    }
   ]
  },
  {
   "no": "2.4",
   "title": "Case study: a deepfake news anchor in a crypto scam",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "What happened"
    },
    {
     "type": "p",
     "text": "In September 2023, a video began circulating on Facebook that appeared to show Christian Sievers, a well-known presenter of the German public broadcaster ZDF's evening news programme *heute journal*, promoting a new \"AI-powered\" investment platform."
    },
    {
     "type": "p",
     "text": "The clip opened just like a real broadcast: the programme's familiar introduction, then Sievers greeting viewers. But instead of the day's news, he went on to promise large profits for minimal effort. It was a pitch for a fraudulent investment scheme, widely described in reporting as a crypto-style scam."
    },
    {
     "type": "p",
     "text": "Sievers himself raised the alarm on X (formerly Twitter). He wrote, in effect, that the man in the video looked like him and almost sounded like him, but it wasn't him, and he warned people about the scam. A month earlier, a presenter from the rival news programme *Tagesschau*, André Schünke, had been targeted with an almost identical fake."
    },
    {
     "type": "h",
     "text": "Why it was convincing"
    },
    {
     "type": "ul",
     "items": [
      "**A trusted face and format.** News anchors are among the most trusted faces on television. The fake borrowed the real programme's opening, so viewers saw something familiar before anything suspicious.",
      "**A good voice clone.** News presenters have hundreds of hours of clean speech online, ideal material for training a voice model. Reviewers noted how close the cloned voice sounded.",
      "**Reasonable lip movement.** The lips moved fairly in time with the words, so a quick glance on a phone wouldn't flag it."
     ]
    },
    {
     "type": "h",
     "text": "What kind of fake was it?"
    },
    {
     "type": "p",
     "text": "This is a **hybrid**. Genuine broadcast material (the programme opening and the real presenter's appearance) was combined with **lip-sync** and a **cloned voice**. In the four buckets, it's **AI-edited**. It also involves context manipulation: real branding used to sell a scam."
    },
    {
     "type": "h",
     "text": "Which checks expose it"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Keyframes (InVID-WeVerify)**",
       "Clean stills of the presenter's face to inspect, and to reverse-search"
      ],
      [
       "**V3 Face edge**",
       "Any blending at the jaw or hairline, especially on head movement"
      ],
      [
       "**V1 Lip sync**",
       "Lips not fully closing on p, b and m sounds in the pitch section"
      ],
      [
       "**A1–A2 Audio**",
       "Missing breaths, slightly flat or uneven emphasis"
      ],
      [
       "**Reverse search for the original broadcast (2.3)**",
       "The real heute journal episode the opening was taken from, and no matching investment segment in it"
      ]
     ],
     "head": [
      "Check",
      "What it would show"
     ]
    },
    {
     "type": "h",
     "text": "Which checks still work after several re-shares?"
    },
    {
     "type": "p",
     "text": "This is the question that leads into lesson 2.5."
    },
    {
     "type": "ul",
     "items": [
      "**Reverse search of keyframes:** still works well. The visual content survives, so earlier copies and the original broadcast can still be found.",
      "**V1 and V3:** usually still visible, because they are large-scale visual clues, though heavy compression makes them harder to judge.",
      "**Fine pixel detail and noise:** largely gone after a few rounds of compression or a screen recording.",
      "**File metadata:** gone almost immediately."
     ]
    },
    {
     "type": "p",
     "text": "The lesson: when a file has been through many hands, rely on the checks that survive, and don't treat a missing fine-detail clue as a clean result."
    },
    {
     "type": "h",
     "text": "Reflection"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "Which public figures connected to your organisation have enough online audio and video to be cloned this way?",
      "If this clip appeared in your queue as a screen recording from a messaging app, which checks would you run first?"
     ]
    },
    {
     "type": "kc",
     "no": "2.4",
     "questions": [
      {
       "q": "Which bucket does the Sievers video belong in, and why?",
       "a": "AI-edited: real broadcast material combined with lip-sync and a cloned voice."
      },
      {
       "q": "Name two checks that would still work well after the clip has been re-shared several times.",
       "a": "Keyframe reverse search, and the visible V1 and V3 checks."
      },
      {
       "q": "Why are news presenters particularly easy targets for voice cloning?",
       "a": "They have hundreds of hours of clean speech online to train a voice model."
      }
     ]
    }
   ]
  },
  {
   "no": "2.5",
   "title": "Why clues vanish when files are re-shared",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "By the time a file reaches your queue, it has usually been forwarded, screenshotted and re-uploaded several times. Each step destroys some evidence. If you don't know which clues a re-share destroys, you'll mistake a *missing* clue for a *clean* result."
    },
    {
     "type": "h",
     "text": "What survives, and what doesn't"
    },
    {
     "type": "table",
     "rows": [
      [
       "**File metadata and digital passport (C2PA)**",
       "Often lost",
       "Lost"
      ],
      [
       "**Fine pixel and noise patterns**",
       "Weakened",
       "Mostly lost"
      ],
      [
       "**Visible clues (I1–I5, V1–V4)**",
       "Survive",
       "Survive"
      ],
      [
       "**Hidden watermark such as SynthID**",
       "Usually survives",
       "Often survives"
      ]
     ],
     "head": [
      "Clue",
      "After platform compression",
      "After a screenshot or screen recording"
     ]
    },
    {
     "type": "p",
     "text": "This is a general guide. In the lab you'll build a version for your own platforms."
    },
    {
     "type": "h",
     "text": "Why each one behaves this way"
    },
    {
     "type": "p",
     "text": "**What platforms do on upload.** Social platforms and most messaging apps recompress images, resize them and strip their metadata. Major social networks remove camera, location and timestamp data from the copies other people see. WhatsApp does the same for photos sent the normal way (sending as a \"document\" can keep it)."
    },
    {
     "type": "p",
     "text": "**Content credentials (C2PA) get stripped too.** The Content Authenticity Initiative, the group behind content credentials, says it's still common for platforms to remove this metadata, even on sites that support it. That's why it is developing invisible-watermark \"durable\" credentials to recover it. For you, this means a missing passport tells you almost nothing about where a file came from."
    },
    {
     "type": "p",
     "text": "**What screenshots and screen recordings do.** A screenshot doesn't copy the file. It redraws what's on screen as a brand-new image. Everything that lived *in the file* is gone: metadata, credentials, the original compression pattern, fine sensor noise. Only what was visible on the screen carries over."
    },
    {
     "type": "p",
     "text": "**Why visible clues survive.** A shadow pointing the wrong way, a misspelled sign, a sixth finger or lips that don't close on \"b\" are large-scale features of the picture itself. Compression blurs fine detail, but it doesn't move shadows or fix spelling."
    },
    {
     "type": "p",
     "text": "**Why pixel watermarks usually survive.** Watermarks like Google's SynthID are woven into the image content itself, not attached to the file. Google DeepMind says SynthID is designed to stay detectable after common changes such as filters, colour changes and lossy compression. Two limits: it only marks content from tools that use it, and \"not detected\" never means human-made. You'll go deeper on this in Module 3."
    },
    {
     "type": "h",
     "text": "The rule to remember"
    },
    {
     "type": "code",
     "text": "A missing clue is not a clean result. If the file has been through a messaging app or a screenshot, the absence of metadata, credentials or noise patterns tells you nothing. Rely on the visible checklist clues and on source tracing."
    },
    {
     "type": "h",
     "text": "Putting it together: one case, start to finish"
    },
    {
     "type": "p",
     "text": "*This is an illustrative case made up for training. The people and post are fictional.*"
    },
    {
     "type": "p",
     "text": "**The post.** A 40-second video lands in your queue. It shows a state minister at a podium saying fuel prices will be cut by half from midnight. The caption reads \"Announced just now\". It reached the platform as a screen recording forwarded through a messaging app, and it's spreading fast."
    },
    {
     "type": "p",
     "text": "**Step 1 – Stop and check harm.** It's political content making a claim about public policy, so a human must decide. Flag it for escalation, then keep verifying."
    },
    {
     "type": "p",
     "text": "**Step 2 – What has this file been through?** It's a screen recording of a forward. So metadata, content credentials and fine noise patterns are already gone (2.5). Their absence tells you nothing. Rely on visible clues and source tracing."
    },
    {
     "type": "p",
     "text": "**Step 3 – Run the checklists (2.2).**"
    },
    {
     "type": "table",
     "rows": [
      [
       "**V1 Lip sync**",
       "Fail: lips don't close on \"price\" at 0:09 or \"budget\" at 0:21"
      ],
      [
       "**V2 Blinking and head movement**",
       "Pass: normal blinking, natural head movement"
      ],
      [
       "**V3 Face edge**",
       "Pass: no blending at jaw or hairline, even when the head turns"
      ],
      [
       "**V4 Object consistency**",
       "Pass: podium logo and microphones stay consistent"
      ],
      [
       "**V6 Sound matches the setting**",
       "Fail: hall shown, but the voice has no echo and no background sound"
      ],
      [
       "**A1 Breaths**",
       "Fail: no breaths across a 20-second sentence"
      ]
     ],
     "head": [
      "Check",
      "Result"
     ]
    },
    {
     "type": "p",
     "text": "The face and body look genuine, but the mouth and the voice don't. That points to a **hybrid**: real footage with lip-sync and a cloned voice."
    },
    {
     "type": "p",
     "text": "**Step 4 – Trace the source (2.3).** Pull keyframes with InVID-WeVerify and reverse-search them on Google Lens, TinEye and Yandex. A match turns up: the same podium, suit and backdrop in a broadcaster's recording of a press conference from eight months earlier, about road construction. Nothing about fuel prices."
    },
    {
     "type": "p",
     "text": "**Step 5 – Name the type and the bucket.** Hybrid / crossmodal (genuine video, synthetic audio) plus a misleading caption (\"just now\"). In the four buckets, it's **AI-edited**."
    },
    {
     "type": "p",
     "text": "**Step 6 – Write the log.**"
    },
    {
     "type": "code",
     "text": "Case 1182 · Video · Suspected hybrid · Received as screen recording via messaging app (metadata and credentials not expected) · V1 fail (0:09, 0:21) · V6 fail (no hall echo) · A1 fail (no breaths) · V2, V3, V4 pass · Source: original video found, broadcaster press conference eight months earlier, different topic · Claim match: no · Type: hybrid + misleading caption · Bucket: AI-edited · Route: escalate (political)"
    },
    {
     "type": "p",
     "text": "**What made this work.** None of the evidence relied on metadata, which was gone anyway. The visible lip-sync clue, the audio checks and the keyframe search all survived the forward and the screen recording, exactly as the survival table predicts."
    },
    {
     "type": "kc",
     "no": "2.5",
     "questions": [
      {
       "q": "A screenshot of a suspected fake has no metadata and no content credentials. What does that tell you?",
       "a": "Nothing. Screenshots always remove metadata and credentials."
      },
      {
       "q": "Which type of clue is most likely to survive WhatsApp, then a screenshot, then a social upload?",
       "a": "Visible clues such as I1–I5 and V1–V4."
      },
      {
       "q": "Why does a screenshot wipe file metadata?",
       "a": "It redraws what's on screen as a new image; nothing from the original file is copied."
      },
      {
       "q": "A detector finds no SynthID watermark in an image. Does that mean a human made it?",
       "a": "No. Watermarks only mark content from tools that use them."
      }
     ]
    }
   ]
  },
  {
   "no": "2.6",
   "title": "Lab worksheet: five-hop re-share and hybrid challenge",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "You'll take three fakes through five real re-shares and record which clues survive each one. By the end you'll have a survival table built from your own platforms, not a general guide."
    },
    {
     "type": "h3",
     "text": "Ground rules"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "Use only the training samples provided. Every sample is labelled \"Synthetic training sample\".",
      "Use the lab accounts and devices you're given, never personal ones.",
      "Post only to private or closed test spaces. Nothing goes on a public feed.",
      "Everything is deleted at the end of the session."
     ]
    },
    {
     "type": "h",
     "text": "Your three samples"
    },
    {
     "type": "table",
     "rows": [
      [
       "**A**",
       "A known fake image"
      ],
      [
       "**B**",
       "A known fake video clip"
      ],
      [
       "**C**",
       "A hybrid: real video with a cloned voice"
      ]
     ],
     "head": [
      "Sample",
      "What it is"
     ]
    },
    {
     "type": "h",
     "text": "The five hops"
    },
    {
     "type": "p",
     "text": "Pass each sample through these steps, in order. After every hop, run the right checklist and record what you see."
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "**Messaging app:** send it as a normal photo or video.",
      "**Screenshot:** screenshot it, or for video, take a screen recording.",
      "**Social upload:** post it to the closed test account.",
      "**Re-download:** download it again from that post.",
      "**Screen recording:** record it playing on screen."
     ]
    },
    {
     "type": "h",
     "text": "Recording sheet: sample A (image)"
    },
    {
     "type": "p",
     "text": "Write **S** (survives), **W** (weakened) or **L** (lost)."
    },
    {
     "type": "table",
     "rows": [
      [
       "**Metadata / C2PA**",
       "",
       "",
       "",
       "",
       "",
       ""
      ],
      [
       "**Fine noise pattern**",
       "",
       "",
       "",
       "",
       "",
       ""
      ],
      [
       "**I1 Shadows**",
       "",
       "",
       "",
       "",
       "",
       ""
      ],
      [
       "**I4 Text**",
       "",
       "",
       "",
       "",
       "",
       ""
      ],
      [
       "**I5 Hands**",
       "",
       "",
       "",
       "",
       "",
       ""
      ],
      [
       "**I6 Edges**",
       "",
       "",
       "",
       "",
       "",
       ""
      ]
     ],
     "head": [
      "Clue",
      "Original",
      "Hop 1",
      "Hop 2",
      "Hop 3",
      "Hop 4",
      "Hop 5"
     ]
    },
    {
     "type": "h",
     "text": "Recording sheet: samples B and C (video and hybrid)"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Metadata**",
       "",
       "",
       "",
       "",
       "",
       ""
      ],
      [
       "**V1 Lip sync**",
       "",
       "",
       "",
       "",
       "",
       ""
      ],
      [
       "**V3 Face edge**",
       "",
       "",
       "",
       "",
       "",
       ""
      ],
      [
       "**V4 Object consistency**",
       "",
       "",
       "",
       "",
       "",
       ""
      ],
      [
       "**A1 Breaths (sample C)**",
       "",
       "",
       "",
       "",
       "",
       ""
      ],
      [
       "**A4 Spectrogram (sample C)**",
       "",
       "",
       "",
       "",
       "",
       ""
      ],
      [
       "**Keyframe reverse search finds original**",
       "",
       "",
       "",
       "",
       "",
       ""
      ]
     ],
     "head": [
      "Clue",
      "Original",
      "Hop 1",
      "Hop 2",
      "Hop 3",
      "Hop 4",
      "Hop 5"
     ]
    },
    {
     "type": "h",
     "text": "Hybrid challenge (sample C)"
    },
    {
     "type": "p",
     "text": "The video in sample C is genuine. Only the voice is cloned. Answer:"
    },
    {
     "type": "ul",
     "items": [
      "Did any **visual** check flag it?"
     ]
    },
    {
     "type": "ul",
     "items": [
      "Which **audio** check caught it, and at which hop did that become hard?",
      "Could you find the original video with keyframe reverse search? At which hop did that stop working, if at all?"
     ]
    },
    {
     "type": "h",
     "text": "Debrief"
    },
    {
     "type": "ul",
     "items": [
      "Which clue disappeared first? Was it the one you expected?",
      "Which clue survived all five hops?",
      "What would you tell a colleague who says \"no metadata, so it's probably fine\"?"
     ]
    }
   ]
  },
  {
   "no": "2.7",
   "title": "Preparing for the module assessment",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "**Format:** on your own, four parts. You need to pass all four."
    },
    {
     "type": "table",
     "rows": [
      [
       "**Checklist cases**",
       "Run the right checklist on 10 items and cite clue IDs",
       "80% agreement with the answer key"
      ],
      [
       "**Source and context**",
       "Trace 5 items (including hybrids): find the original, check date, place and event, name the manipulation type",
       "4 of 5"
      ],
      [
       "**Survival predictions**",
       "Predict which clues survive 10 re-share paths",
       "8 of 10"
      ],
      [
       "**Look-alikes**",
       "Decide whether 5 rough-looking items are real or fake",
       "4 of 5"
      ]
     ],
     "head": [
      "Part",
      "What you do",
      "Pass mark"
     ]
    },
    {
     "type": "h3",
     "text": "How to approach each item"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "Decide first: is this a content question, a context question, or both?",
      "For content, run the full checklist in order and cite the IDs, including passes.",
      "For context, find the earliest copy and the original publisher, then check date, place and event.",
      "Ask what this file has been through. If it's a screenshot or a forward, don't rely on missing metadata or noise.",
      "Write one clear log line per finding, with timestamps for video and audio."
     ]
    },
    {
     "type": "h3",
     "text": "Three traps to avoid"
    },
    {
     "type": "ul",
     "items": [
      "**Treating a real but rough file as fake.** Compression blocks, beauty filters and low-light grain are normal. Look for generation clues, not just poor quality.",
      "**Treating \"no metadata\" as a clean result, or as proof of a fake.** It usually just means the file was shared.",
      "**Stopping at \"the video is real\".** Real footage can still carry a false caption or a cloned voice."
     ]
    },
    {
     "type": "p",
     "text": "If you don't pass, you'll repeat the module within 30 days."
    }
   ]
  }
 ],
 "summary": [
  {
   "type": "h",
   "text": "Quick reference: the Module 2 checklists"
  },
  {
   "type": "table",
   "rows": [
    [
     "**I1 Shadows and lighting**",
     "V1 Lip sync on p, b, m",
     "A1 Breaths and mouth sounds"
    ],
    [
     "**I2 Reflections**",
     "V2 Blinking and head movement",
     "A2 Emphasis and pace"
    ],
    [
     "**I3 Lines and geometry**",
     "V3 Face edge at jaw and hairline",
     "A3 Room sound changes"
    ],
    [
     "**I4 Text and signs**",
     "V4 Objects consistent across frames",
     "A4 Spectrogram: no gaps or cut-off highs"
    ],
    [
     "**I5 Hands and accessories**",
     "V5 No flicker between frames",
     "A5 Call-back for fraud cases"
    ],
    [
     "**I6 Edges and seams**",
     "V6 Sound matches the setting",
     ""
    ]
   ],
   "head": [
    "Image",
    "Video",
    "Audio"
   ]
  },
  {
   "type": "p",
   "text": "**Source-and-context in four steps:** reverse search (Google Lens, TinEye, Yandex) → follow the trail to the original publisher → check date, place and event against visible clues, maps and news → log earliest copy, original publisher and whether the claim matches."
  },
  {
   "type": "h",
   "text": "Key takeaways"
  },
  {
   "type": "ol",
   "start": 1,
   "items": [
    "Same checks, same order, same IDs, so two reviewers can compare their work.",
    "Always cite the clue ID, pass or fail, with a timestamp for video and audio.",
    "Tools like ELA and noise analysis point you where to look. They never give a verdict.",
    "Real media can tell a false story. Content checks can't catch that; source tracing can.",
    "Hybrid items need both: trace the original and run the audio checks.",
    "Re-sharing destroys metadata and fine detail first. Visible clues and watermarks last longest.",
    "A missing clue is not a clean result."
   ]
  },
  {
   "type": "h",
   "text": "Myths and facts"
  },
  {
   "type": "table",
   "rows": [
    [
     "**\"No metadata means it's fake.\"**",
     "Platforms and messaging apps strip metadata routinely. It usually just means the file was shared."
    ],
    [
     "**\"ELA showed bright areas, so it's edited.\"**",
     "Edges, text and textures always look brighter in ELA. It's a pointer, not proof."
    ],
    [
     "**\"It's real footage, so the post is true.\"**",
     "Genuine media is often shared with a false date, place or event."
    ],
    [
     "**\"Deepfakes don't blink.\"**",
     "That was true of early fakes. Newer tools blink normally."
    ],
    [
     "**\"TinEye's oldest result is where the image came from.\"**",
     "It's the earliest copy TinEye found, not necessarily the first one online."
    ],
    [
     "**\"If the picture looks clean, the audio must be real too.\"**",
     "Hybrid fakes pair real video with a cloned voice. Check both."
    ]
   ],
   "head": [
    "Myth",
    "Fact"
   ]
  },
  {
   "type": "details",
   "title": "Sources and verification log",
   "blocks": [
    {
     "type": "p",
     "text": "Every factual claim in this workbook was checked against at least two sources, with the tool's own documentation used wherever it exists."
    },
    {
     "type": "table",
     "rows": [
      [
       "**ELA: edges and textures look brighter; flat surfaces look similar; re-saves reach a minimum error level**",
       "FotoForensics ELA tutorial",
       "FotoForensics common mistakes; Wikipedia: Error level analysis"
      ],
      [
       "**ELA is not meaningful on PNG or few-colour images; experts warn it misleads**",
       "FotoForensics common mistakes",
       "Wikipedia: Error level analysis"
      ],
      [
       "**InVID-WeVerify extracts keyframes and reverse- searches them on several engines**",
       "InVID project: verification plugin",
       "Bellingcat toolkit; RSF guide"
      ],
      [
       "**TinEye \"oldest\" is the earliest crawled copy, not the first appearance online**",
       "TinEye Help: sorting results",
       "TinEye blog"
      ],
      [
       "**Yandex often finds matches others miss, especially faces**",
       "Bellingcat: Guide to reverse image search",
       "WITNESS Citizen Evidence Lab; SaveDelete comparison"
      ],
      [
       "**Platforms and WhatsApp strip photo metadata**",
       "WITNESS Citizen Evidence Lab",
       "Flavio Copes: EXIF and privacy; Fast.io platform comparison"
      ],
      [
       "**Content credentials (C2PA) are commonly stripped by platforms**",
       "Content Authenticity Initiative",
       "PetaPixel"
      ],
      [
       "**SynthID survives filters, colour changes and lossy compression**",
       "Google DeepMind blog (29 Aug 2023)",
       "TechCrunch"
      ],
      [
       "**People blink about 17 times a minute; early deepfakes didn't blink (2018)**",
       "Li, Chang and Lyu, arXiv 1806.02877 (2018)",
       "The Register; MIT Technology Review"
      ],
      [
       "**Sievers case: September 2023, Facebook, fake investment pitch, opened like a real heute journal broadcast, Sievers warned on X; Schünke targeted earlier**",
       "t-online",
       "The Decoder (23 Sep 2023); Trend Micro; OMR"
      ]
     ],
     "head": [
      "Claim in this workbook",
      "Primary source",
      "Cross-checked with"
     ]
    },
    {
     "type": "p",
     "text": "Checklist IDs (I1–I6, V1–V6, A1–A5), the five manipulation types, the survival table and the pass marks follow the client-approved program outline."
    }
   ]
  }
 ]
};
