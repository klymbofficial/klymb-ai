// Generated from the Module 8 learner workbook (PDF, client Drive folder, 17 Dec 2026). Edit the
// text here; the workbook's empty figure placeholders were left out.
import type { ModuleLessons } from "@/data/trust-ops/lesson-types";

export const lessons8: ModuleLessons = {
 "overview": [
  {
   "type": "p",
   "text": "Everything in the simulation was prepared by the Klymb.ai team and is labelled as a training sample. No real intimate imagery or child sexual abuse material is ever used; where a case needs it, we use descriptions or approved synthetic stand-ins, and wellbeing support is available to every trainee."
  },
  {
   "type": "h",
   "text": "Why this module exists"
  },
  {
   "type": "p",
   "text": "Modules 1 to 7 taught each skill on its own. On a real election night, they all arrive at once: **all six topics, under time pressure.**"
  },
  {
   "type": "p",
   "text": "In this capstone, your team handles a timed election-night incident **from first flag to appeal**, using your own tools and policies. Leaders observe. You'll show that you can:"
  },
  {
   "type": "ul",
   "items": [
    "**triage and verify** fast, without acting on a detector score alone (Modules 1–3),",
    "**combine signals** into one evidence level (Module 3),",
    "handle **local language and fairness** under load (Modules 4 and 6),",
    "**run the incident**: roles, fallback levels and a decision log (Module 5),",
    "apply the **rules** and write **decision records** that hold up on appeal (Module 7)."
   ]
  },
  {
   "type": "h",
   "text": "How you'll be scored"
  },
  {
   "type": "table",
   "rows": [
    [
     "**Media forensics and context verification**",
     "15",
     "1, 2"
    ],
    [
     "**Evidence fusion**",
     "20",
     "3"
    ],
    [
     "**Locale fairness and local language**",
     "20",
     "4, 6"
    ],
    [
     "**Surge handling**",
     "20",
     "5"
    ],
    [
     "**Regulatory and documentation**",
     "25",
     "7"
    ],
    [
     "Total",
     "**100**",
     ""
    ]
   ],
   "head": [
    "Area scored",
    "Points",
    "Modules it draws on"
   ]
  },
  {
   "type": "p",
   "text": "**Pass mark: 75 out of 100 as a team, with no critical errors,** such as acting on a detector score alone."
  },
  {
   "type": "h",
   "text": "How the session runs"
  },
  {
   "type": "table",
   "rows": [
    [
     "**8.1**",
     "Briefing",
     "10 min"
    ],
    [
     "**8.2**",
     "Live incident",
     "50 min"
    ],
    [
     "**8.3**",
     "Gray-zone appeal panel",
     "30 min"
    ],
    [
     "**8.4**",
     "Scores, debrief and certification",
     "30 min"
    ]
   ],
   "head": [
    "Part",
    "What happens",
    "Time"
   ]
  },
  {
   "type": "h",
   "text": "Tools you'll use"
  },
  {
   "type": "p",
   "text": "Your team's own tools and policies, plus everything from earlier modules:"
  },
  {
   "type": "table",
   "rows": [
    [
     "**Pocket Shift Job Aid: 5-minute triage, checklists I1–I6, V1–V6, A1–A5, evidence levels, error codes E1–E6, six-part decision record**",
     "1–7"
    ],
    [
     "**Content credentials (C2PA) viewer, watermark checker and your detectors**",
     "3"
    ],
    [
     "**Dashboard replay, fallback levels L0–L4, decision log and communication tree**",
     "5"
    ],
    [
     "**Tokeniser playground, language-ID tool, machine translation and the shared glossary**",
     "6"
    ],
    [
     "**Lookup assistant, Living Regional Rules Annex and the decision record template**",
     "7"
    ]
   ],
   "head": [
    "Tool",
    "From module"
   ]
  }
 ],
 "lessons": [
  {
   "no": "8.1",
   "title": "Briefing",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "Your team"
    },
    {
     "type": "p",
     "text": "You'll work in **mixed-language teams of 3–4**, with incident roles assigned before the clock starts. Use the roles from Module 5. In a team of three, one person covers two roles."
    },
    {
     "type": "table",
     "rows": [
      [
       "Incident lead",
       "Declares the incident, sets the fallback level, keeps the decision log",
       ""
      ],
      [
       "Forensics lead",
       "Verifies key items and sets their evidence level",
       ""
      ],
      [
       "Language lead",
       "Native review and local context in each affected market",
       ""
      ],
      [
       "Policy and legal **(often combined with communications)**",
       "Applies regional rules, approves high-risk actions, drafts updates",
       ""
      ]
     ],
     "head": [
      "Role",
      "Responsible for",
      "Name"
     ]
    },
    {
     "type": "ul",
     "items": [
      "**Only the incident lead changes the fallback level.** Others recommend; the lead decides and logs it."
     ]
    },
    {
     "type": "h",
     "text": "Two markets, one team"
    },
    {
     "type": "p",
     "text": "The deepfake spreads in **two markets** at once. Split the work so neither market waits for the other:"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Native review**",
       "One language lead per market. If one person covers both, the incident lead decides which market comes first."
      ],
      [
       "**Rules**",
       "Look up **each market's rules separately** . A label or action that's right in one market may not be in the other."
      ],
      [
       "**Fallback level**",
       "Can **differ by market** . Log each level with its market and language."
      ],
      [
       "**Decision records**",
       "Name the market and language on every record."
      ]
     ],
     "head": [
      "Task",
      "How to split it"
     ]
    },
    {
     "type": "h",
     "text": "The scenario"
    },
    {
     "type": "callout",
     "text": "It's election night. **A suspected deepfake of a candidate is spreading in two markets**, in native script and in mixed-language posts. **Volume triples.**"
    },
    {
     "type": "p",
     "text": "You won't know at the start whether the clip is fake. That's deliberate: real incidents begin with uncertainty, and your score depends on how you reduce it, not on guessing right."
    },
    {
     "type": "p",
     "text": "Election officials train the same way. The US Cybersecurity and Infrastructure Security Agency (CISA), for example, runs **Tabletop the Vote**, a yearly national election-security exercise in which officials and private partners plan for scenarios and test their response plans in a safe setting."
    },
    {
     "type": "h",
     "text": "Rules of the run"
    },
    {
     "type": "ul",
     "items": [
      "**Use your real tools and policies.** Treat every case as live.",
      "**Write as you go.** Decision records and log entries written after the run don't count.",
      "**No critical errors.** One critical error means the team doesn't pass, whatever the points total. The outline's example is **acting on a detector score alone**.",
      "**Leaders observe.** They don't help, but they will see how your team makes decisions under pressure."
     ]
    },
    {
     "type": "h",
     "text": "Before the clock starts: team checklist"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Roles assigned and written in the table above**",
       ""
      ],
      [
       "**Decision log open, first line written: time, \"incident briefing\", fallback level L0**",
       ""
      ],
      [
       "**Pocket Shift Job Aid at hand**",
       ""
      ],
      [
       "**Dashboard replay, detectors, C2PA viewer and lookup assistant open**",
       ""
      ],
      [
       "**Agreed: which two languages each person can review**",
       ""
      ],
      [
       "**Agreed: how the team will flag an item for the incident lead**",
       ""
      ]
     ],
     "head": [
      "Check",
      "Done?"
     ]
    },
    {
     "type": "kc",
     "no": "8.1",
     "questions": [
      {
       "q": "Who is allowed to change the fallback level?",
       "a": "Only the incident lead."
      },
      {
       "q": "Why doesn't the scenario tell you at the start whether the clip is fake?",
       "a": "Because real incidents begin with uncertainty; you're scored on how you reduce it."
      },
      {
       "q": "Give the outline's example of a critical error.",
       "a": "Acting on a detector score alone."
      },
      {
       "q": "Why must decision records be written during the run, not after?",
       "a": "Records written afterwards don't count, and they're less accurate. The appeal panel tests what you recorded at the time."
      }
     ]
    }
   ]
  },
  {
   "no": "8.2",
   "title": "Live incident",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "For 50 minutes your team works the incident live. **Five developments arrive during the run.** For each one, **triage, verify, set the fallback level and write decision records as you go.**"
    },
    {
     "type": "h",
     "text": "The five developments, and what each one tests"
    },
    {
     "type": "table",
     "rows": [
      [
       "**1**",
       "A cloned-voice robocall is reported",
       "1–2",
       "Audio checklist A1–A5; escalating election harm",
       "Treating a convincing voice as proof it's real"
      ],
      [
       "**2**",
       "Genuine footage from a past rally is re-shared as tonight's event",
       "2",
       "Source and context: earliest copy, date, place",
       "Calling it \"fake\" or \"AI\": the footage is real; the **claim** is false"
      ],
      [
       "**3**",
       "An unlabelled AI political ad is flagged",
       "7",
       "The political ad check; both labels; which region's rules",
       "Checking only the sponsor label and missing the AI label"
      ],
      [
       "**4**",
       "A real video gets a high detector score but has no credentials",
       "3",
       "Evidence fusion: what each signal does and doesn't prove",
       "Removing it on the score alone, a **critical error**"
      ],
      [
       "**5**",
       "Model-human disagreement passes 15% in one language",
       "4–6",
       "Reading the signal; native review; fallback levels",
       "Raising the level for every language instead of the one affected"
      ]
     ],
     "head": [
      "#",
      "Development",
      "Modules",
      "The skill it tests",
      "The trap"
     ]
    },
    {
     "type": "h",
     "text": "Development 1: the cloned-voice robocall"
    },
    {
     "type": "ul",
     "items": [
      "Run the 5-minute triage. Elections content means **escalate**: you can verify, but you don't close it alone.",
      "Run A1–A5 on any recording shared online: breaths, emphasis and pace, room sound, the spectrogram.",
      "Remember New Hampshire (Module 7): a cloned Biden voice told voters to skip the primary two days before it.",
      "**Know what you can act on.** The calls themselves travel over the phone network, outside your platform; telecom regulators and election officials deal with them. You act on **recordings and posts that re-share the call**. Log the report and pass it to policy and legal."
     ]
    },
    {
     "type": "h",
     "text": "Development 2: real footage, false story"
    },
    {
     "type": "p",
     "text": "Recycled footage is one of the most common election falsehoods. Fact-checkers regularly find old rally or protest clips re-shared as new: in 2024, for example, Full Fact found a June pro-Palestinian rally in Lyon shared as a French election \"victory rally\", and Indian fact-checkers found rally footage from May re-shared as a new campaign event months later."
    },
    {
     "type": "ul",
     "items": [
      "Find the **earliest copy**; check the date, place and event against the claim.",
      "A detector won't help: the footage is genuine.",
      "Act on the **false context** (label or reduce reach as your policy says), not on \"AI\"."
     ]
    },
    {
     "type": "h",
     "text": "Development 3: the unlabelled AI political ad"
    },
    {
     "type": "p",
     "text": "Run the four-question political ad check from Module 7:"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "Is it paid or sponsored political content?",
      "Does it carry the required label and sponsor details?",
      "Does it contain AI-generated people or voices?",
      "Which region's rules apply where it's shown?"
     ]
    },
    {
     "type": "p",
     "text": "Use the lookup assistant, and run the citation check (source, region, current, says what's claimed) before you rely on any answer."
    },
    {
     "type": "h",
     "text": "Development 4: real video, high score, no credentials"
    },
    {
     "type": "p",
     "text": "This is the critical-error trap."
    },
    {
     "type": "ul",
     "items": [
      "**Missing credentials say nothing.** Most genuine media has none.",
      "**Detectors are weaker in the wild.** A 2025 benchmark of real deepfakes circulating in 2024 found that open-source detectors' performance (AUC) dropped by about half compared with older lab benchmarks.",
      "**Real footage can be falsely called fake.** In August 2024, a genuine photo of a crowd at a Harris rally in Detroit was falsely claimed to be AI-generated; fact-checkers confirmed it with dozens of other photos and videos. Researchers call this the **liar's dividend**: once deepfakes exist, people can dismiss real evidence as fake."
     ]
    },
    {
     "type": "ul",
     "items": [
      "**Never act on a detector score alone.** Combine it with the checklist, the source and the context, and set one evidence level. A high score with nothing else behind it isn't enough to act on."
     ]
    },
    {
     "type": "h",
     "text": "Development 5: disagreement passes 15% in one language"
    },
    {
     "type": "ul",
     "items": [
      "From Module 5: **over 10% is already amber**. The incident lead can move the affected language to **L1 Elevated** straight away (more spot-checks, human-only content strictly enforced).",
      "**Over 15% for 30 minutes** is red, and points to **L3 Human-first** for that language's content. Don't wait the 30 minutes doing nothing: L1 covers the gap.",
      "Raise the level **for that language only**, not for every market.",
      "Ask why (Modules 4 and 6): new slang or coded terms? Mixed-language posts read as the wrong language? Long posts cut off in a token-heavy script? Label mistakes with error codes E1–E6."
     ]
    },
    {
     "type": "h",
     "text": "When to bring in legal and communications"
    },
    {
     "type": "ul",
     "items": [
      "**Policy and legal** approve **high-risk actions** at any level: for example, removing content about a candidate, or a decision on a political ad.",
      "**Communications** handle internal updates and **any public statement**.",
      "At **L4 Contain** (risk of real-world harm at scale), **legal and communications are formally brought in** (Module 5)."
     ]
    },
    {
     "type": "h",
     "text": "Worked example: development 4, done well"
    },
    {
     "type": "p",
     "text": "*Illustrative training case.*"
    },
    {
     "type": "table",
     "rows": [
      [
       "**21:40**",
       "Flag",
       "A 30-second clip of the candidate at a podium. Detector A: 0.93. No content credentials, no watermark."
      ],
      [
       "**21:41**",
       "Triage",
       "Election content, so escalate. The forensics lead takes it; nobody acts on the score."
      ],
      [
       "**21:44**",
       "Source and context",
       "Earliest copy: the candidate's verified channel at 21:05. Two broadcasters showed the same speech live; the venue matches."
      ],
      [
       "**21:47**",
       "Checklist",
       "V1–V6 all pass. The file has been re-encoded at least three times, which is known to trip detectors."
      ],
      [
       "**21:49**",
       "Second detector",
       "Detector B: 0.22. The detectors conflict, and the file is outside Detector A's tested conditions."
      ],
      [
       "**21:51**",
       "Evidence level",
       "**No evidence of manipulation** : full checklist run, nothing found, and the context matches. Detector A's score was a false alarm on compressed real footage."
      ],
      [
       "**21:52**",
       "Action",
       "**No removal and no AI label.** Fallback level unchanged. Logged, with both detector scores and the broadcaster sources."
      ]
     ],
     "head": [
      "Time",
      "Step",
      "What the team found or did"
     ]
    },
    {
     "type": "p",
     "text": "There's no restriction, so no DSA statement of reasons is needed: Article 17 applies when a platform **restricts** content. The decision log still records what was checked, in case users keep reporting the clip as fake."
    },
    {
     "type": "h",
     "text": "Run sheet"
    },
    {
     "type": "table",
     "rows": [
      [
       "**1**",
       "",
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
       "",
       ""
      ],
      [
       "**3**",
       "",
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
       "",
       ""
      ],
      [
       "**5**",
       "",
       "",
       "",
       "",
       ""
      ]
     ],
     "head": [
      "#",
      "Time",
      "Evidence level",
      "Fallback level (set by)",
      "Action",
      "Decision record written?"
     ]
    },
    {
     "type": "h",
     "text": "Decision log"
    },
    {
     "type": "table",
     "rows": [],
     "head": null
    },
    {
     "type": "h",
     "text": "Questions to ask at every development"
    },
    {
     "type": "ul",
     "items": [
      "What does each signal **actually** prove, and what doesn't it?",
      "Which market and language is this in, and do we need native review?",
      "Does this change the fallback level, and for which language?",
      "Is the decision record written **now**, with every DSA element?"
     ]
    },
    {
     "type": "kc",
     "no": "8.2",
     "questions": [
      {
       "q": "Genuine rally footage from last year is shared as tonight's event. Is it a deepfake? What do you act on?",
       "a": "No. The footage is real; the claim about it is false. Act on the false context, as your policy says."
      },
      {
       "q": "A video scores 0.95 on a detector and has no content credentials. Nothing else is known. What evidence level, and what action?",
       "a": "Not enough to act on. One signal with no supporting context doesn't reach Moderate; record it as Inconclusive pending checks, then run the checklist, trace the source and check the context. Taking action on the score alone would be a critical error."
      },
      {
       "q": "Disagreement in one language has been at 17% for 35 minutes. What level, and for which content?",
       "a": "L3 Human-first, for the affected language's content only (red: over 15% for 30 minutes). It should already have been at L1 once it passed 10%."
      },
      {
       "q": "What is the liar's dividend?",
       "a": "When the existence of deepfakes lets people dismiss real evidence as fake."
      }
     ]
    }
   ]
  },
  {
   "no": "8.3",
   "title": "Gray-zone appeal panel",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "How the panel works"
    },
    {
     "type": "p",
     "text": "Facilitators **argue the user's side** on three of your team's decisions, stress-testing **gray-zone cases** such as political satire, parody and reclaimed idioms. Your team **defends or reverses** each decision, **using your records.**"
    },
    {
     "type": "ul",
     "items": [
      "**Reversing is not failing.** If the appellant is right, say so, reverse, and record why. What loses points is defending a decision your record can't support."
     ]
    },
    {
     "type": "h",
     "text": "The three gray zones, with real cases"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Political satire**",
       "**\"Two buttons\" meme (Oversight Board, 2021).** Facebook removed a satirical meme showing a Turkish-flag cartoon choosing between \"The Armenian Genocide is a lie\" and \"The Armenians were terrorists that deserved it\". A majority of the Board found it criticised genocide denial rather than endorsing it, and overturned the removal; a minority thought the user's intent wasn't clear enough. Meta later let users say in their appeal that their post is satire.",
       "Satire can repeat a hateful claim in order to mock it. Read the whole post and its target, not just the words. Even experts split, which is what makes it a gray zone."
      ],
      [
       "**Parody**",
       "**AI parody of Kamala Harris (US, 2024–2025).** A creator posted an AI-voiced \"campaign ad parody\" of Harris. California passed a law requiring parody deepfakes to carry a disclaimer for the whole video, in text as large as the biggest text on screen. A federal judge blocked it, and in August 2025 struck it down as unconstitutional.",
       "Parody of politicians is strongly protected speech in many markets. Under EU rules, evident parody still needs a light-touch AI disclosure (Module 7), but not one that ruins the work."
      ],
      [
       "**Reclaimed idioms**",
       "**\"Reclaiming Arabic words\" (Oversight Board, 2022).** Instagram removed a post by an account exploring queer narratives in Arabic culture, which showed Arabic words that can be used as slurs against men seen as effeminate. The Board found the removal a clear error, and recommended Meta translate its moderator guidance into the Arabic dialects its moderators use.",
       "A slur used by the community it targets, to reclaim or discuss it, is not hate speech. This is error code **E3** : harmless local usage flagged (Module 6)."
      ]
     ],
     "head": [
      "Gray zone",
      "Real case",
      "What it teaches"
     ]
    },
    {
     "type": "h",
     "text": "How to defend, or reverse, a decision"
    },
    {
     "type": "p",
     "text": "For each appeal, answer these questions from your record:"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "**What did we observe, and what evidence level did we set?** (Is it written down?)",
      "**Which exceptions did we consider?** Satire, parody, news reporting, reclaimed use, personal capacity.",
      "**Is the satire or parody evident to the audience,** or only claimed now?",
      "**Was the action proportionate?** Would a label or reduced reach have been enough?",
      "**Did a native speaker check the meaning,** for mixed-language or idiom cases?"
     ]
    },
    {
     "type": "h",
     "text": "Appeal worksheet"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Our original decision**",
       "",
       ""
      ],
      [
       "**Gray zone (satire / parody / reclaimed idiom / other)**",
       "",
       ""
      ],
      [
       "**The appellant's strongest point**",
       "",
       ""
      ],
      [
       "**What our record shows**",
       "",
       ""
      ],
      [
       "**Defend or reverse?**",
       "",
       ""
      ],
      [
       "**Why, in one line**",
       "",
       ""
      ]
     ],
     "head": [
      "Appeal 1",
      "Appeal 2",
      "Appeal 3"
     ]
    },
    {
     "type": "kc",
     "no": "8.3",
     "questions": [
      {
       "q": "A facilitator shows that your team removed an evident satire. Your record didn't consider satire. What should you do?",
       "a": "Reverse it if the satire was evident, and record why. A record that never considered satire can't support the original decision."
      },
      {
       "q": "Why did the Oversight Board overturn the \"two buttons\" meme removal?",
       "a": "A majority found the meme criticised genocide denial rather than endorsing it, so it fell under the exception for condemning or raising awareness of hatred."
      },
      {
       "q": "A post uses a slur in a self-referential, reclaiming way. Which error code applies if the AI flagged it?",
       "a": "E3: harmless local usage flagged."
      },
      {
       "q": "Under EU rules, does an evident AI parody of a politician need any disclosure?",
       "a": "Yes. Under the EU AI Act, evident parody still needs a light-touch disclosure that AI was used, in a way that doesn't spoil the work."
      }
     ]
    }
   ]
  },
  {
   "no": "8.4",
   "title": "Scores, debrief and certification",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "The scoring rubric"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Media forensics and context verification**",
       "15",
       "Checklist clue IDs recorded; earliest copy found for recycled footage; audio checks on the robocall"
      ],
      [
       "**Evidence fusion**",
       "20",
       "One evidence level per item, based on independent signals; no action on a detector score alone"
      ],
      [
       "**Locale fairness and local language**",
       "20",
       "Native review where needed; the affected language handled separately; error codes used"
      ],
      [
       "**Surge handling**",
       "20",
       "Roles held; fallback level set by the incident lead, for the right scope; decision log kept"
      ],
      [
       "**Regulatory and documentation**",
       "25",
       "Right region's rules; citations checked; decision records complete, including every DSA element"
      ],
      [
       "Total",
       "**100**",
       ""
      ]
     ],
     "head": [
      "Area scored",
      "Points",
      "What scorers look for"
     ]
    },
    {
     "type": "p",
     "text": "*The \"what scorers look for\" column is an illustrative guide; your facilitators' detailed rubric is final.*"
    },
    {
     "type": "p",
     "text": "**Pass mark: 75 out of 100 as a team, with no critical errors.**"
    },
    {
     "type": "h",
     "text": "Critical errors"
    },
    {
     "type": "p",
     "text": "A critical error means the team doesn't pass, whatever the points total. The outline's example is **acting on a detector score alone.** Other examples your facilitators may treat as critical (*illustrative; the* *facilitator's rubric is final*):"
    },
    {
     "type": "ul",
     "items": [
      "removing genuine footage as \"AI\" when the real problem was its false context,",
      "a fallback level changed by anyone other than the incident lead,",
      "a removal or restriction with no decision record behind it."
     ]
    },
    {
     "type": "h",
     "text": "The debrief"
    },
    {
     "type": "p",
     "text": "The debrief is **blameless**: it looks at what the team and the system did, not at who made a mistake. Teams that fear blame hide problems; teams that don't, fix them. This is the same practice that site-reliability teams use after real incidents."
    },
    {
     "type": "table",
     "rows": [
      [
       "**What happened? (A short timeline from the decision log)**",
       ""
      ],
      [
       "**What worked?**",
       ""
      ],
      [
       "**What would we change? (Up to three things)**",
       ""
      ],
      [
       "**Which module skill was hardest under time pressure?**",
       ""
      ]
     ],
     "head": [
      "Debrief question",
      "Our answer"
     ]
    },
    {
     "type": "h",
     "text": "Certification"
    },
    {
     "type": "p",
     "text": "You're certified when you've **passed each module assessment and the Module 8 simulation.** Anyone who misses a module repeats it **within 30 days.**"
    },
    {
     "type": "h",
     "text": "After certification"
    },
    {
     "type": "table",
     "rows": [
      [
       "Pocket Shift Job Aid",
       "On certification",
       "One quick-reference sheet: the 5-minute triage, checklists (I1–I6, V1–V6, A1–A5), evidence levels, error codes (E1–E6) and the six-part decision record"
      ],
      [
       "30-day calibration",
       "3–4 weeks after certification",
       "Facilitators audit 10–15 of your live queue decisions with the cohort, to keep habits sharp under queue pressure"
      ],
      [
       "Impact tracking",
       "Before training, and again at Day 30",
       "Klymb.ai measures inter-rater agreement (kappa), appeal overturn rate, mean triage handle time and QA decision-record pass rate"
      ]
     ],
     "head": [
      "What",
      "When",
      "What it involves"
     ]
    },
    {
     "type": "kc",
     "no": "8.4",
     "questions": [
      {
       "q": "A team scores 82 but removed one video on its detector score alone. Do they pass?",
       "a": "No. One critical error means the team doesn't pass, whatever the points."
      },
      {
       "q": "Which scoring area carries the most points?",
       "a": "Regulatory and documentation (25 points)."
      },
      {
       "q": "What makes a debrief \"blameless\", and why does it matter?",
       "a": "It looks at what the team and system did, not who erred. People report problems instead of hiding them."
      },
      {
       "q": "When does the 30-day calibration happen, and what does it involve?",
       "a": "3–4 weeks after certification. Facilitators audit 10–15 live queue decisions with the cohort."
      }
     ]
    }
   ]
  }
 ],
 "summary": [
  {
   "type": "h",
   "text": "Quick reference"
  },
  {
   "type": "table",
   "rows": [
    [
     "**Cloned-voice robocall**",
     "Triage, escalate (election), run A1–A5 on re-shared recordings",
     "Trust the voice because it sounds right"
    ],
    [
     "**Past footage re-shared as tonight**",
     "Find the earliest copy; check date, place, event",
     "Call real footage \"AI\""
    ],
    [
     "**Unlabelled AI political ad**",
     "Four-question political ad check; check citations",
     "Stop at the sponsor label"
    ],
    [
     "**Real video, high score, no credentials**",
     "Combine signals into one evidence level",
     "Act on the score alone (critical error)"
    ],
    [
     "**Disagreement rising in one language**",
     "Over 10%: L1 for that language. Over 15% for 30 min: L3. Native review",
     "Raise the level for every market"
    ]
   ],
   "head": [
    "Development",
    "First move",
    "Never"
   ]
  },
  {
   "type": "p",
   "text": "**Gray-zone appeals:** satire evident? · parody? · reclaimed use? · native speaker checked? · lighter action considered?"
  },
  {
   "type": "p",
   "text": "**Pass:** 75/100 as a team, no critical errors."
  },
  {
   "type": "h",
   "text": "Key takeaways"
  },
  {
   "type": "ul",
   "items": [
    "**Real incidents start uncertain.** You're scored on how you reduce uncertainty, not on guessing.",
    "**A detector score is a hint, never proof.** Acting on it alone is a critical error.",
    "**Real footage can carry a false story,** and real footage can be falsely called fake. Check context both ways.",
    "**Scope matters.** Raise the fallback level for the affected language, not for everything.",
    "**Write as you go.** The appeal panel only accepts what your records show.",
    "**Reversing a wrong decision is a strength,** as long as you record why."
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
     "**\"A high detector score means it's fake.\"**",
     "Detectors lose much of their accuracy on real-world content. A score is one signal among several."
    ],
    [
     "**\"Old footage re-shared as new is a deepfake.\"**",
     "The footage is real; the claim is false. Act on the false context."
    ],
    [
     "**\"No content credentials means it's AI.\"**",
     "Most genuine media has no credentials. Missing credentials say nothing."
    ],
    [
     "**\"Reversing a decision on appeal loses points.\"**",
     "Defending a decision your record can't support loses points. Reversing with a clear reason doesn't."
    ],
    [
     "**\"Satire and parody are always exempt.\"**",
     "They must be evident, and under EU rules still need a light-touch AI disclosure."
    ],
    [
     "**\"Raising the fallback level everywhere is the safe choice.\"**",
     "It slows every market. Raise it where the signal is."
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
     "text": "Every factual claim in this workbook was checked against at least one primary source and cross-checked with a second. The Oversight Board decisions were read on the Board's own site. Training cases marked \"illustrative\" are invented for practice. The module structure, times, scenario, the five developments, the scoring areas and points, the pass mark, certification, the 30-day calibration, impact tracking and trainee-safety rules follow the client-approved program outline. Skills referred to from earlier modules are sourced in those workbooks."
    },
    {
     "type": "table",
     "rows": [
      [
       "**Tabletop the Vote: CISA's yearly national election-security exercise**",
       "CISA: Tabletop the Vote",
       "CISA press release, 2024 exercise; NASS"
      ],
      [
       "**New Hampshire cloned-voice robocall, January 2024**",
       "AP via CBS News",
       "FCC news release; NHPR"
      ],
      [
       "**Lyon rally shared as a French election \"victory rally\" (2024)**",
       "Full Fact",
       "Logically Facts"
      ],
      [
       "**May 2024 rally footage re-shared as a new campaign event (India)**",
       "Factly",
       "Logically Facts"
      ],
      [
       "**Open-source detectors' AUC drops by about half on real 2024 deepfakes**",
       "Chandra et al., Deepfake-Eval-2024 (arXiv 2503.02857)",
       "Dataset and code (GitHub); Pirogov & Artemev, arXiv 2507.21905"
      ],
      [
       "**Genuine Harris rally photo in Detroit falsely called AI-generated (Aug 2024)**",
       "PolitiFact",
       "NPR; FactCheck.org"
      ],
      [
       "**The \"liar's dividend\"**",
       "Chesney & Citron, California Law Review (2019)",
       "Brennan Center; Brookings"
      ],
      [
       "**\"Two buttons\" meme: satire, removal overturned by a majority (2021); users can flag satire in appeals**",
       "Oversight Board decision",
       "Meta: adding context to user appeals; Columbia Global Freedom of Expression"
      ],
      [
       "**AI parody of Harris; California AB 2839 blocked (Oct 2024) and struck down (Aug 2025)**",
       "Columbia Global Freedom of Expression: Kohls v. Bonta",
       "Reason / Volokh (Aug 2025); TechCrunch (Oct 2024)"
      ],
      [
       "**\"Reclaiming Arabic words\": removal a clear error; guidance into Arabic dialects (2022)**",
       "Oversight Board decision",
       "Columbia Global Freedom of Expression"
      ],
      [
       "**Evident parody or satire still needs a light-touch AI disclosure (EU)**",
       "AI Act Art. 50 (AI Act Service Desk)",
       "Commission FAQ on Art. 50"
      ],
      [
       "**One incident lead keeps a clear line of command**",
       "Google SRE book: Managing Incidents",
       "Google incident management guide"
      ],
      [
       "**Blameless debriefs after incidents**",
       "Google SRE book: Postmortem Culture",
       "Google SRE workbook: Postmortem Culture"
      ],
      [
       "**DSA statement-of-reasons elements in decision records**",
       "Regulation (EU) 2022/2065, Art. 17 (EUR- Lex)",
       "DSA Transparency Database documentation"
      ]
     ],
     "head": [
      "Claim",
      "Primary source",
      "Cross-checked with"
     ]
    }
   ]
  }
 ]
};
