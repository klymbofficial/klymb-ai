// Generated from the Module 1 learner workbook (PDF, client Drive folder, 17 Dec 2026). Edit the
// text here; the workbook's empty figure placeholders were left out.
import type { ModuleLessons } from "@/data/trust-ops/lesson-types";

export const lessons1: ModuleLessons = {
 "overview": [],
 "lessons": [
  {
   "no": "1.1",
   "title": "Welcome, and the 5-minute triage",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "Why this module exists"
    },
    {
     "type": "p",
     "text": "Every method for faking a photo, voice or video breaks in its own predictable way. A face swap struggles where the borrowed face meets the real head. An image model struggles with spelling and fingers. A voice clone often forgets to breathe. Once you know *how* something was made, you know *where* to look, and you stop scanning a file at random."
    },
    {
     "type": "p",
     "text": "That is the whole idea of Module 1. Module 2 then gives you numbered checklists and teaches you to check where media really came from."
    },
    {
     "type": "h",
     "text": "What you'll be able to do by the end"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Name the likely method behind a fake: GAN, diffusion, face swap, lip-sync, text-to-video or voice clone**",
       "10 items in the assessment",
       "7 of 10"
      ],
      [
       "**List the typical clues each method leaves**",
       "Your lab sheet",
       "All six methods attempted"
      ],
      [
       "**Sort content into authentic, crude edit, AI-edited or fully synthetic, with a confidence rating**",
       "20 items in the assessment",
       "15 of 20"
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
     "text": "How certification works"
    },
    {
     "type": "ul",
     "items": [
      "**To be certified,** pass every module assessment and the Module 8 election-night simulation.",
      "**Miss a module?** Repeat it within 30 days.",
      "**Once certified,** you receive the Pocket Shift Job Aid: the 5-minute triage, the checklists, evidence levels, error codes and the decision-record template on one sheet.",
      "**3 to 4 weeks later,** facilitators review 10 to 15 of your live queue decisions with you, to keep the habits sharp under real pressure."
     ]
    },
    {
     "type": "h",
     "text": "The four buckets"
    },
    {
     "type": "p",
     "text": "Every item you review ends up in one of these. Learn the words now; you'll use them for the rest of the program."
    },
    {
     "type": "ul",
     "items": [
      "**Authentic.** Captured by a real camera or microphone and not meaningfully changed. Compression, cropping and ordinary filters don't change this.",
      "**Crude edit.** Changed with normal editing tools, no AI: a splice, a cut, slowed-down audio, a cloned-out object. People also call these cheapfakes.",
      "**AI-edited.** A real recording where AI changed part of it: a swapped face, a re-synced mouth, an inpainted object, a cloned voice laid over real video.",
      "**Fully synthetic.** Nothing underneath was ever recorded. Every pixel or every sound was generated."
     ]
    },
    {
     "type": "p",
     "text": "Always add a **confidence rating** (High, Medium or Low) and one line naming the clue you saw. \"Low confidence\" is an honest answer, not a wrong one."
    },
    {
     "type": "h",
     "text": "The 5-minute triage"
    },
    {
     "type": "p",
     "text": "Every case, every time, starts with the same five steps. It's printed on your Pocket Shift Job Aid."
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "**Stop and check harm.** Is this something only a human may decide: intimate deepfakes, minors, elections, imminent harm? If so, escalate now. You can still verify, but you don't close it alone.",
      "**Source and context.** Who posted it first, when, and where? Look for earlier copies. Do the date, place and event match what's being claimed?",
      "**Digital passport and watermark.** Check for content credentials (C2PA) and a hidden watermark. Write down what you found and what's missing. Missing credentials never mean content is fake; most genuine media has none.",
      "**Checklist scan.** Run the image, video or audio checklist (you'll get these in Module 2) and note the clue IDs.",
      "**Detector and decide.** Treat a detector score as a hint, never as proof on its own. Set the evidence level and route the case: decide, label, escalate, or send for native-language review."
     ]
    },
    {
     "type": "h",
     "text": "Evidence levels: start using them today"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Confirmed**",
       "A valid passport or watermark match, plus the original source or the creator's admission"
      ],
      [
       "**Strong**",
       "Two or more independent signals agree"
      ],
      [
       "**Moderate**",
       "One reliable signal plus context that fits"
      ],
      [
       "**Inconclusive**",
       "Signals conflict, or the only signal comes from outside the tool's tested range"
      ],
      [
       "**No evidence**",
       "You ran the full checklist and found nothing"
      ]
     ],
     "head": [
      "Level",
      "What it takes"
     ]
    },
    {
     "type": "p",
     "text": "\"No evidence\" is not the same as \"authentic\". It means you looked properly and found nothing. That difference matters when a decision is appealed."
    },
    {
     "type": "h",
     "text": "Writing it down"
    },
    {
     "type": "p",
     "text": "A good case-log line is short and specific. Here's one:"
    },
    {
     "type": "code",
     "text": "Case 0417 · Video · Suspected face swap · Clues: blending at jawline on head turn; lip drift on p/b/m · Source: account 2 days old, no earlier copy found · C2PA: none · Watermark: not detected · Detector: 0.82 (Vendor A) · Evidence level: Strong · Route: escalate (election content)"
    },
    {
     "type": "kc",
     "no": "1.1",
     "questions": [
      {
       "q": "A file has no content credentials. What does that tell you on its own?",
       "a": "Nothing on its own. Most genuine media carries no credentials."
      },
      {
       "q": "A detector gives a clip 0.94. Can you remove it on that basis alone? Why or why not?",
       "a": "No. A detector score is a hint, never proof on its own. You need other signals and an evidence level."
      },
      {
       "q": "A real photo has had its colours adjusted and been cropped. Which bucket does it go in?",
       "a": "Authentic. Cropping and colour changes are ordinary edits."
      },
      {
       "q": "Which step of the triage comes before you look at a single pixel?",
       "a": "Step 1, stop and check harm."
      }
     ]
    }
   ]
  },
  {
   "no": "1.2",
   "title": "Case study: the Arup deepfake video call",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "What happened"
    },
    {
     "type": "p",
     "text": "In January 2024, a finance employee in the Hong Kong office of Arup, the British engineering firm, received a message that appeared to come from the company's UK-based chief financial officer. It mentioned a confidential transaction. He was suspicious."
    },
    {
     "type": "p",
     "text": "Then came a video call. On it he saw the CFO and several colleagues he recognised. They looked right and sounded right, so he set his doubts aside. Following their instructions, he made 15 transfers to five Hong Kong bank accounts, about HK$200 million (roughly US$25.6 million) in total."
    },
    {
     "type": "p",
     "text": "The fraud only came to light when he checked with head office. Every other person on that call had been a deepfake, built from video and audio that was already publicly available. Hong Kong police described the case in February 2024 without naming the company; Arup was confirmed as the victim in May 2024."
    },
    {
     "type": "h",
     "text": "Why it worked"
    },
    {
     "type": "p",
     "text": "Three things made the call convincing, and none of them is really about pixels:"
    },
    {
     "type": "ul",
     "items": [
      "**Familiar faces and voices.** Not one fake person, but several known colleagues at once. Hong Kong police described this as a form of peer pressure: when everyone on the call looks real, nobody wants to be the one who questions it.",
      "**Urgency.** The money had to move.",
      "**Confidentiality.** \"Keep this to yourself\" quietly blocks the one step that would have exposed it: checking with someone else."
     ]
    },
    {
     "type": "h",
     "text": "Why the clues were hard to see"
    },
    {
     "type": "p",
     "text": "There may well have been visual or audio clues: soft edges around the jaw, faces that didn't react quite naturally, lips a fraction off the sound, voices that were flat or too clean. But a live video call hides almost all of them. The call is compressed, the faces are small, you can't pause or replay, and your attention is on the conversation, not on inspecting it."
    },
    {
     "type": "p",
     "text": "The honest lesson: even a trained reviewer would struggle on a live call. Spotting clues is only half the defence."
    },
    {
     "type": "h",
     "text": "The check that would have stopped it"
    },
    {
     "type": "p",
     "text": "**A call-back on a known number.** Hang up, and call the person back on a number you already had: the company directory, not a number given in the message or the meeting. It takes thirty seconds."
    },
    {
     "type": "p",
     "text": "A useful contrast: in 2024, an executive at Ferrari is reported to have stopped a similar voice-impersonation attempt by asking the \"CEO\" a personal question only the real person would know, about a book he had recently recommended. Different check, same principle: verify through something the attacker can't fake."
    },
    {
     "type": "p",
     "text": "In Module 2 this becomes audio checklist item **A5**: any audio asking for money, access or urgent action gets a call-back."
    },
    {
     "type": "h",
     "text": "Reflection"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "Where in your organisation could a fake video call or voice note cause real damage?",
      "Is there a call-back rule today? Who would you call, and on what number?",
      "Would you feel comfortable challenging a senior leader on a call? What would make that easier?"
     ]
    },
    {
     "type": "kc",
     "no": "1.2",
     "questions": [
      {
       "q": "Apart from the employee, how many people on the Arup call were real?",
       "a": "None. Every other person on the call was a deepfake."
      },
      {
       "q": "Name the three things that made the call convincing.",
       "a": "Familiar faces and voices, urgency, and confidentiality."
      },
      {
       "q": "Why are visual clues hard to use on a live video call?",
       "a": "The video is compressed, faces are small, you can't pause or replay, and your attention is on the conversation."
      },
      {
       "q": "What single process check would have stopped the fraud?",
       "a": "A call-back on a number you already had."
      }
     ]
    }
   ]
  },
  {
   "no": "1.3",
   "title": "How GANs and diffusion models make images",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "There are three ways AI images get made that you'll meet in your queue. Each leaves its own fingerprints."
    },
    {
     "type": "h",
     "text": "GANs: the forger and the inspector"
    },
    {
     "type": "p",
     "text": "A GAN (generative adversarial network) is two AI models in competition. One, the **generator**, makes images. The other, the **discriminator**, tries to tell those images apart from real photos. Each time the discriminator catches a fake, the generator learns from it. After millions of rounds, the fakes start getting past. The idea was introduced by Ian Goodfellow and colleagues in 2014; NVIDIA's StyleGAN later made the famous \"person who doesn't exist\" faces."
    },
    {
     "type": "p",
     "text": "**Where the clues come from.** A GAN builds a large, sharp image up from a small one. That upscaling step is known to leave faint repeating, grid-like patterns when you zoom right in. Researchers described these as \"checkerboard artifacts\" back in 2016. GANs also learn faces well but struggle with the bits *around* faces."
    },
    {
     "type": "p",
     "text": "**Where you'll see them:** profile photos on fake or bot accounts."
    },
    {
     "type": "p",
     "text": "**Clues GANs tend to leave:**"
    },
    {
     "type": "ul",
     "items": [
      "Repeating patterns in fine detail (hair, skin, fabric) when you zoom in",
      "Mismatched earrings, or glasses whose two sides don't match",
      "Warped or melting backgrounds, especially at the edge of the frame"
     ]
    },
    {
     "type": "h",
     "text": "Diffusion models: sculpting from static"
    },
    {
     "type": "p",
     "text": "Diffusion works the other way round. It starts from pure random noise, like TV static, and removes that noise step by step, guided by a text prompt, until a picture appears. Researchers at UC Berkeley showed in 2020 that this approach could produce high-quality images; it now sits behind most popular image generators."
    },
    {
     "type": "p",
     "text": "**Where the clues come from.** Diffusion is excellent at the *overall* look: mood, lighting, composition. It's weaker at anything that follows strict rules. Text has to be spelled correctly. Hands have five fingers. Shadows obey physics. The model learned what these things *look like*, not the rules behind them."
    },
    {
     "type": "p",
     "text": "**Clues diffusion models tend to leave:**"
    },
    {
     "type": "ul",
     "items": [
      "Plastic-smooth, poreless skin",
      "Garbled text and logos: letter-shaped marks that don't spell anything",
      "Extra, missing or merged fingers",
      "Lighting that looks attractive but is physically wrong (shadows going different ways, reflections that don't match the scene)"
     ]
    },
    {
     "type": "h",
     "text": "Inpainting: fixing one patch"
    },
    {
     "type": "p",
     "text": "Inpainting regenerates just one region of a real image: remove a person, add a weapon, change the words on a sign. Everything else in the photo is genuine. So the clue is at the border, where new meets old. The grain, noise and sharpness of the new patch rarely match the rest of the picture."
    },
    {
     "type": "p",
     "text": "**Clues inpainting tends to leave:**"
    },
    {
     "type": "ul",
     "items": [
      "A visible seam or halo around the edited area",
      "A patch that's noticeably sharper, softer, cleaner or noisier than its surroundings"
     ]
    },
    {
     "type": "p",
     "text": "An inpainted image is **AI-edited**, not fully synthetic. Most of it really happened."
    },
    {
     "type": "h",
     "text": "One caution"
    },
    {
     "type": "p",
     "text": "Newer models make fewer of these mistakes. Hands and text in particular have improved a lot. So don't memorise only today's list. Remember the principle: **generators are good at looks and bad at rules.**"
    },
    {
     "type": "p",
     "text": "Whatever rules exist in a scene (spelling, anatomy, physics, reflections), that's where to look. And one odd detail is a hint; two independent ones start to make a pattern."
    },
    {
     "type": "kc",
     "no": "1.3",
     "questions": [
      {
       "q": "You zoom into a profile photo and see a faint grid-like texture in the hair. Which method does that point to?",
       "a": "A GAN (repeating patterns from upscaling)."
      },
      {
       "q": "A poster shows a protest banner whose words don't spell anything. Which method is most likely?",
       "a": "A diffusion model (garbled text)."
      },
      {
       "q": "A real street photo has one shop sign that looks unusually clean and sharp. What method, and which bucket?",
       "a": "Inpainting. AI-edited."
      },
      {
       "q": "Why are hands and text hard for diffusion models?",
       "a": "The model learned what hands and text *look like*, not the rules behind them (five fingers, correct spelling)."
      }
     ]
    }
   ]
  },
  {
   "no": "1.4",
   "title": "Face swap, lip-sync and text-to-video",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "The easiest way to tell these three apart is to ask one question: **how much of this video was**"
    },
    {
     "type": "h3",
     "text": "generated?"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Face swap**",
       "The face",
       "Body, room, lighting, movement",
       "AI-edited"
      ],
      [
       "**Lip-sync**",
       "Only the mouth",
       "Everything else, including the face",
       "AI-edited"
      ],
      [
       "**Text-to-video**",
       "Every frame",
       "Nothing",
       "Fully synthetic"
      ]
     ],
     "head": [
      "Method",
      "What's generated",
      "What's real",
      "Bucket"
     ]
    },
    {
     "type": "p",
     "text": "Think of it as a dial running from \"replace one small part\" to \"replace everything\". Where a method sits on that dial tells you where it's likely to break."
    },
    {
     "type": "h",
     "text": "Face swap"
    },
    {
     "type": "p",
     "text": "A target person's face is mapped onto someone else's head and movements. The body, the room and the gestures are all real; only the face is borrowed."
    },
    {
     "type": "p",
     "text": "The weak point is the **seam**. The new face has to be blended into a real head, frame after frame, and that blend tends to show along the jawline and hairline. It also breaks when something unexpected happens: a hand passes in front of the face, the head turns to profile, glasses catch the light. Face-swap models are mostly trained on faces looking at the camera, so unusual angles and objects in front of the face are hard for them."
    },
    {
     "type": "p",
     "text": "**Clues face swaps tend to leave:**"
    },
    {
     "type": "ul",
     "items": [
      "A blending line or soft edge along the jaw and hairline",
      "Flicker or distortion when a hand crosses the face",
      "The face \"slipping\" or smearing when the head turns"
     ]
    },
    {
     "type": "h",
     "text": "Lip-sync"
    },
    {
     "type": "p",
     "text": "Only the mouth is regenerated, to match new audio. Everything else in the video is genuine, which is exactly why lip-sync works so well for putting words in someone's mouth."
    },
    {
     "type": "p",
     "text": "So look at the mouth. Is it softer or blurrier than the rest of the face? Do the teeth look strange, like one smooth white strip instead of separate teeth? Then listen to the **p, b and m** sounds. To make them, your lips must close completely. Try it now: say \"put the bag by the map\" and feel your lips press shut each time. Lip-sync models often miss that full closure, so the lips drift."
    },
    {
     "type": "p",
     "text": "**Clues lip-sync tends to leave:**"
    },
    {
     "type": "ul",
     "items": [
      "A mouth area that's blurrier than the rest of the face",
      "Odd-looking teeth or tongue",
      "Lips not fully closing on p, b and m"
     ]
    },
    {
     "type": "h",
     "text": "Text-to-video"
    },
    {
     "type": "p",
     "text": "Every frame is generated from a prompt; nothing was ever filmed. Single frames can look stunning. The hard part is **time**: the model has to remember, frame after frame, that the cup is on the table, that the person wears a ring on their left hand, that water flows downward."
    },
    {
     "type": "p",
     "text": "Even the developers say so. When OpenAI introduced its Sora video model in 2024, it acknowledged that the model can struggle with the physics of complex scenes and with cause and effect. Its own example was a person biting a cookie, after which the cookie may show no bite mark."
    },
    {
     "type": "p",
     "text": "**Clues text-to-video tends to leave:**"
    },
    {
     "type": "ul",
     "items": [
      "Objects that appear, vanish or change shape between frames",
      "Impossible physics: liquids, collisions, gravity, cause and effect",
      "Flicker or shimmering textures from one frame to the next"
     ]
    },
    {
     "type": "h",
     "text": "Tip: slow it down"
    },
    {
     "type": "p",
     "text": "Most of these clues are almost invisible at normal speed and obvious at quarter speed. If something matters, never judge it at normal speed. Slow it down, and step frame by frame through moments where something passes in front of the face or the head turns."
    },
    {
     "type": "kc",
     "no": "1.4",
     "questions": [
      {
       "q": "A video of a CEO shows the real office, real body language, and a face that blurs when he scratches his nose. Method and bucket?",
       "a": "Face swap. AI-edited."
      },
      {
       "q": "A real interview clip where only the mouth looks soft, and his lips never close on \"budget\". Method?",
       "a": "Lip-sync."
      },
      {
       "q": "A clip of a crowd where two people merge into one as they walk past each other. Method and bucket?",
       "a": "Text-to-video. Fully synthetic."
      },
      {
       "q": "Why do face swaps often break when the head turns to the side?",
       "a": "Face-swap models mostly learn from faces looking at the camera, so side views are hard to blend."
      }
     ]
    }
   ]
  },
  {
   "no": "1.5",
   "title": "Voice cloning and text-to-speech",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "Two ways to fake a voice"
    },
    {
     "type": "ul",
     "items": [
      "**Text-to-speech (TTS).** You type new words and the system speaks them in a voice it has learned. Because the emotion and timing are invented, results can sound flat or oddly paced.",
      "**Voice conversion.** A real person speaks, and the system changes their voice into someone else's while keeping the original timing and emotion. Because a real human did the performance underneath, it can sound very natural."
     ]
    },
    {
     "type": "h",
     "text": "How little it takes"
    },
    {
     "type": "p",
     "text": "A short sample of public speech can be enough. In January 2023, Microsoft researchers described a model called VALL-E that could imitate a voice from a three-second sample. That was a research system, but commercial tools have moved quickly since. If someone has given a speech, recorded a podcast or posted a video, assume their voice can be cloned."
    },
    {
     "type": "h",
     "text": "Why your ears aren't enough"
    },
    {
     "type": "p",
     "text": "In a 2023 study from University College London, 529 people listened to real and AI-generated speech in English and Mandarin. They spotted the fakes only 73% of the time, and training them first improved that only slightly. That's why the call-back check matters so much for anything involving money or access: you shouldn't have to win a listening contest to stay safe."
    },
    {
     "type": "p",
     "text": "Voice fakes are already used in real attacks. In May 2025, the FBI warned of a campaign that used AI- generated voice messages impersonating senior US officials to build trust and get into people's accounts. Its advice was to verify any such message through contact details you already have."
    },
    {
     "type": "h",
     "text": "What to listen for"
    },
    {
     "type": "ul",
     "items": [
      "**Missing breaths and mouth sounds.** Real people breathe before long sentences, click their tongue, swallow. Clones often skip all of it.",
      "**Flat or misplaced emphasis.** The stress lands on the wrong word, or every word gets the same weight.",
      "**Unnaturally clean or constant room sound.** A real call has background sound that shifts as the speaker moves. A clone often sits in a perfectly still, perfectly quiet space.",
      "**Cut-off high frequencies.** Many voice models produce audio with the top end missing. You can see this more easily than hear it."
     ]
    },
    {
     "type": "h",
     "text": "Reading a spectrogram in 30 seconds"
    },
    {
     "type": "p",
     "text": "A spectrogram is a picture of sound:"
    },
    {
     "type": "ul",
     "items": [
      "**Left to right** is time.",
      "**Bottom to top** is pitch, from low to high."
     ]
    },
    {
     "type": "ul",
     "items": [
      "**Brightness** is loudness."
     ]
    },
    {
     "type": "p",
     "text": "When you compare a real voice with a clone, look for two things. First, the **top edge**: many clones stop in a flat horizontal line, as if they hit a ceiling, while a real voice keeps going upward. Second, the **gaps between phrases**: a real voice usually shows small bursts where the speaker breathes, while a clone is often just silent."
    },
    {
     "type": "p",
     "text": "**Careful:** heavy phone or messaging-app compression also removes high frequencies from genuine audio. A flat ceiling on its own is a hint, not proof."
    },
    {
     "type": "kc",
     "no": "1.5",
     "questions": [
      {
       "q": "What's the difference between text-to-speech and voice conversion?",
       "a": "TTS speaks new typed words in a learned voice. Voice conversion changes a real speaker's voice into someone else's, keeping their timing and emotion."
      },
      {
       "q": "A voice note from your \"manager\" asks you to share a login urgently. The voice sounds exactly right. What do you do?",
       "a": "Don't act on it. Call the manager back on a number you already have."
      },
      {
       "q": "On a spectrogram, what does a flat line across the top suggest, and why isn't it proof on its own?",
       "a": "That the top frequencies may have been cut off, a common clone clue. Phone or app compression can cause the same thing in genuine audio."
      },
      {
       "q": "According to the UCL study, how often did listeners correctly spot fake speech?",
       "a": "About 73% of the time."
      }
     ]
    }
   ]
  },
  {
   "no": "1.6",
   "title": "Lab worksheet: generate and inspect",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "You'll work in pairs, inside a closed sandbox. Making a fake yourself is the fastest way to learn where it breaks."
    },
    {
     "type": "h3",
     "text": "Ground rules"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "Use only the subjects and files provided in the sandbox.",
      "No public figures, no colleagues who haven't consented, no minors, nothing sexual, nothing violent.",
      "Everything you make is deleted at the end of the session.",
      "If anything makes you uncomfortable, stop and tell a facilitator. You don't need to explain why."
     ]
    },
    {
     "type": "h",
     "text": "Step 1 – Make one sample per method, then mark your own clues"
    },
    {
     "type": "table",
     "rows": [
      [
       "**S1**",
       "GAN face",
       "",
       ""
      ],
      [
       "**S2**",
       "Diffusion image",
       "",
       ""
      ],
      [
       "**S3**",
       "Inpainting",
       "",
       ""
      ],
      [
       "**S4**",
       "Face swap",
       "",
       ""
      ],
      [
       "**S5**",
       "Lip-sync",
       "",
       ""
      ],
      [
       "**S6**",
       "Voice clone",
       "",
       ""
      ]
     ],
     "head": [
      "Sample",
      "Method",
      "Clues I found (where and what)",
      "Clues I expected but didn't find"
     ]
    },
    {
     "type": "p",
     "text": "The last column matters. Noticing which clues a method *didn't* leave this time stops you over-trusting the list."
    },
    {
     "type": "h",
     "text": "Step 2 – Swap and hunt"
    },
    {
     "type": "p",
     "text": "Swap samples with another pair. Labels are removed and the order is shuffled."
    },
    {
     "type": "table",
     "rows": [
      [
       "**1**",
       "",
       "",
       "",
       ""
      ],
      [
       "**2**",
       "",
       "",
       "",
       ""
      ],
      [
       "**3**",
       "",
       "",
       "",
       ""
      ],
      [
       "**4**",
       "",
       "",
       "",
       ""
      ],
      [
       "**5**",
       "",
       "",
       "",
       ""
      ],
      [
       "**6**",
       "",
       "",
       "",
       ""
      ]
     ],
     "head": [
      "Their sample",
      "Method I think it is",
      "The clue that told me",
      "Confidence (H / M / L)",
      "Right?"
     ]
    },
    {
     "type": "h",
     "text": "Step 3 – Debrief"
    },
    {
     "type": "ul",
     "items": [
      "Which method was hardest to spot, and why?",
      "Did you find a clue that isn't on our list? Share it with the room.",
      "If this file were forwarded on WhatsApp and screenshotted, which of your clues would survive? (Keep this question for Module 2.)"
     ]
    }
   ]
  },
  {
   "no": "1.7",
   "title": "Preparing for the module assessment",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "**Format:** 25 minutes, on your own."
    },
    {
     "type": "ul",
     "items": [
      "**Part A:** sort 20 items into authentic, crude edit, AI-edited or fully synthetic, with a confidence rating. Pass mark: 15 of 20.",
      "**Part B:** name the method for 10 synthetic items (GAN, diffusion, face swap, lip-sync, text-to-video, voice clone). Pass mark: 7 of 10."
     ]
    },
    {
     "type": "p",
     "text": "You need to pass both parts. You can pause, zoom and play at quarter speed. Detectors and reverse search aren't allowed: this one tests your eyes and ears."
    },
    {
     "type": "h3",
     "text": "How to approach each item"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "Ask first: how much of this could be generated? One part, or everything?",
      "Go to the method's weak spot: edges, mouth, hands, text, physics, breaths.",
      "Look for two independent clues before calling something fake.",
      "Write one line naming the clue, and choose your confidence honestly."
     ]
    },
    {
     "type": "h3",
     "text": "Three traps to avoid"
    },
    {
     "type": "ul",
     "items": [
      "**Calling compressed or low-light real footage fake.** Blockiness and noise that are even across the whole frame are normal.",
      "**Calling a beauty filter AI.** Smooth skin alone isn't enough. Check the hands, text and shadows too.",
      "**Calling a face swap fully synthetic.** If the room, body and voice are real, it's AI-edited."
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
   "text": "Quick reference: method to clue"
  },
  {
   "type": "table",
   "rows": [
    [
     "**GAN face**",
     "Fine detail, accessories, background",
     "Repeating patterns, mismatched earrings or glasses, warped background",
     "Fully synthetic"
    ],
    [
     "**Diffusion image**",
     "Text, hands, shadows",
     "Plastic skin, garbled text and logos, extra or merged fingers, wrong lighting",
     "Fully synthetic"
    ],
    [
     "**Inpainting**",
     "Edges of the changed area",
     "Seams; noise and sharpness that don't match",
     "AI-edited"
    ],
    [
     "**Face swap**",
     "Jawline, hairline, head turns",
     "Blending line; breaks when a hand crosses or the head turns",
     "AI-edited"
    ],
    [
     "**Lip-sync**",
     "Mouth, teeth, p/b/m sounds",
     "Blurry mouth, odd teeth, lip drift",
     "AI-edited"
    ],
    [
     "**Text-to- video**",
     "Consistency over time",
     "Objects appear or vanish, impossible physics, flicker",
     "Fully synthetic"
    ],
    [
     "**Voice clone**",
     "Breaths, emphasis, top of the spectrogram",
     "Missing breaths, flat emphasis, too-clean room sound, cut-off highs",
     "Fully synthetic (AI-edited if dubbed over real video)"
    ]
   ],
   "head": [
    "Method",
    "Where to look first",
    "Clues it tends to leave",
    "Bucket"
   ]
  },
  {
   "type": "h",
   "text": "Key takeaways"
  },
  {
   "type": "ol",
   "start": 1,
   "items": [
    "Every method breaks in its own way. Know the method, and you know where to look.",
    "Generators are good at looks and bad at rules: spelling, anatomy, physics, reflections.",
    "One clue is a hint. Two independent clues make a pattern.",
    "Slow video down. Most clues show up at quarter speed.",
    "People catch fake speech only about three times in four, so anything asking for money, access or urgent action gets a call-back on a known number.",
    "Missing credentials never mean fake, and a detector score is never proof on its own.",
    "Write down the clue and an evidence level every time."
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
     "**\"Deepfakes always have six fingers.\"**",
     "Newer models often get hands right. Look for any broken rule, not one famous mistake."
    ],
    [
     "**\"If it has no content credentials, it's fake.\"**",
     "Most genuine media has none. Missing credentials tell you nothing on their own."
    ],
    [
     "**\"A real-looking video call can't be faked.\"**",
     "The Arup call put several fake colleagues on one call at the same time."
    ],
    [
     "**\"I'd recognise my boss's voice.\"**",
     "Listeners in the UCL study missed about a quarter of fake voices, even after training."
    ],
    [
     "**\"Blurry or low-quality means fake.\"**",
     "Compression and low light make genuine footage look rough too. Look for generation clues, not just poor quality."
    ],
    [
     "**\"A face swap is a fully synthetic video.\"**",
     "If the body, room and voice are real, it's AI-edited."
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
     "text": "Every factual claim in this workbook was checked against at least two sources. Primary sources (official statements, original research papers, the developers themselves) came first."
    },
    {
     "type": "table",
     "rows": [
      [
       "**Arup case: Hong Kong employee, fake CFO and colleagues on a video call, HK$200 million (about US$25.6 million); police described it in Feb 2024; Arup confirmed as the victim in May 2024**",
       "CNN, Feb 2024 (Hong Kong police briefing); South China Morning Post, May 2024 (Arup confirms)",
       "Fortune; CFO.com; The Register"
      ],
      [
       "**Ferrari, July 2024: an executive stopped a deepfake voice call by asking about a book the CEO had recommended**",
       "Bloomberg, 26 Jul 2024",
       "MIT Sloan Management Review; Fortune"
      ],
      [
       "**FBI warning, May 2025: AI-generated voice messages impersonating senior US officials; verify through known contact details**",
       "FBI IC3 Public Service Announcement, 15 May 2025",
       "BleepingComputer; The Register"
      ],
      [
       "**GANs introduced by Goodfellow and colleagues in 2014; NVIDIA's StyleGAN made the \"person who doesn't exist\" faces**",
       "Goodfellow et al., arXiv 1406.2661 (2014); Karras, Laine and Aila (NVIDIA), StyleGAN, arXiv 1812.04948",
       "TechCrunch; Built In"
      ],
      [
       "**Upscaling in GANs leaves grid-like \"checkerboard artifacts\" (described in 2016)**",
       "Odena, Dumoulin and Olah, Distill (2016)",
       "Frank et al., ICML 2020: GAN upsampling leaves artifacts"
      ],
      [
       "**Diffusion models: UC Berkeley researchers showed high-quality image generation in 2020**",
       "Ho, Jain and Abbeel, arXiv 2006.11239",
       "NeurIPS 2020 proceedings"
      ],
      [
       "**OpenAI said Sora can struggle with physics and cause and effect (the bitten- cookie example)**",
       "OpenAI: Sora announcement (Feb 2024)",
       "Benzinga; Windows Central"
      ],
      [
       "**Microsoft's VALL-E (Jan 2023) imitated a voice from a three-second sample**",
       "Wang et al. (Microsoft), arXiv 2301.02111",
       "Microsoft Research: VALL-E project; The Register"
      ],
      [
       "**UCL study (2023): 529 listeners spotted fake speech only 73% of the time; training helped only slightly**",
       "Mai et al., PLOS ONE (2023)",
       "UCL news release via EurekAlert; ScienceDaily"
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
     "text": "Checklist structure, lesson timings and pass marks follow the client-approved programme outline."
    }
   ]
  }
 ]
};
