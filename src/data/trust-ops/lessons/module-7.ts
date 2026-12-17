// Generated from the Module 7 learner workbook (PDF, client Drive folder, 17 Dec 2026). Edit the
// text here; the workbook's empty figure placeholders were left out.
import type { ModuleLessons } from "@/data/trust-ops/lesson-types";

export const lessons7: ModuleLessons = {
 "overview": [
  {
   "type": "p",
   "text": "Every case you'll work with in the session was prepared by the Klymb.ai team and is labelled as a training sample. Legal dates and article numbers in this workbook were checked against the official texts in December 2026. **This workbook is training material, not legal advice.** For live decisions, always use the Living Regional Rules Annex and your legal team."
  },
  {
   "type": "h",
   "text": "Why this module exists"
  },
  {
   "type": "p",
   "text": "Reviewers can't memorise every market's law, and **the rules keep changing**. Several rules in this module changed in 2025 and 2026 alone. So instead of memorising, you'll learn to:"
  },
  {
   "type": "ul",
   "items": [
    "apply a few **core rules that don't change**,",
    "look up the current rule with a **lookup assistant** backed by the **Living Regional Rules Annex**, maintained with your legal team,",
    "catch the assistant's mistakes: **wrong region, out of date, or no source**,",
    "write every decision so it **holds up with a regulator or on appeal**."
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
     "**Decide whether content is a political ad, an AI-generated item that needs a label, or both; which region's rules apply; and whether the EU satire or artistic exemption applies**",
     "10 lab cases",
     "9 of 10 correct"
    ],
    [
     "**Answer cross-border questions with the lookup assistant, citing the right article, and catch wrong-region, unsourced or plausible-but-outdated citation errors**",
     "Lookup practice and assessment",
     "Every citation checked; outdated citation caught"
    ],
    [
     "**Write a decision in plain words that covers every element the DSA requires**",
     "5 decision records",
     "5 of 5 complete"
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
   "text": "How the session runs"
  },
  {
   "type": "table",
   "rows": [
    [
     "**7.1**",
     "Core rules and the Living Regional Rules Annex",
     "15 min"
    ],
    [
     "**7.2**",
     "Political ads",
     "15 min"
    ],
    [
     "**7.3**",
     "Case study: the cloned-voice robocall in New Hampshire",
     "10 min"
    ],
    [
     "**7.4**",
     "Using the lookup assistant",
     "15 min"
    ],
    [
     "**7.5**",
     "Hands-on lab: political ad and AI-label cases",
     "25 min"
    ],
    [
     "**7.6**",
     "Hands-on lab: decision records that hold up on appeal",
     "25 min"
    ],
    [
     "**7.7**",
     "Module assessment",
     "15 min"
    ]
   ],
   "head": [
    "Part",
    "Lesson",
    "Time"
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
     "**Jurisdiction lookup assistant**",
     "Answers rule questions from approved, dated legal sources, with the article cited"
    ],
    [
     "**Living Regional Rules Annex**",
     "The current, legal-team-approved snapshot of each region's rules"
    ],
    [
     "**Decision record template (with model and prompt version log)**",
     "Writing decisions that hold up on appeal"
    ],
    [
     "**DSA Transparency Database category list**",
     "Choosing the right category for an EU statement of reasons"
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
   "no": "7.1",
   "title": "Core rules and the Living Regional Rules Annex",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "Three core rules that don't change"
    },
    {
     "type": "p",
     "text": "Laws differ by market and keep changing, but three principles hold almost everywhere."
    },
    {
     "type": "p",
     "text": "**1. The rules of the place where content is shown apply, not where it was made.** A deepfake made in one country and shown to voters in the EU falls under EU rules. The EU's political advertising regulation, for example, applies to ads disseminated in the EU wherever the sponsor or provider is based."
    },
    {
     "type": "p",
     "text": "**2. Know what counts as a deepfake or synthetic content.** The EU AI Act defines a deepfake as AI- generated or manipulated image, audio or video that resembles existing people, objects, places, entities or events and would falsely appear authentic or truthful. The Commission's guidance adds that **intent to deceive doesn't matter**: realistic content can need a label even if nobody meant to fool anyone."
    },
    {
     "type": "p",
     "text": "**3. Know who must label it, and how.** There are two kinds of label:"
    },
    {
     "type": "table",
     "rows": [
      [
       "Visible label",
       "A notice people can see or hear: \"AI- generated\", an on-screen tag, a spoken notice",
       "The person or business publishing the content (EU \"deployer\"), and platforms that host it"
      ],
      [
       "Hidden label",
       "Machine-readable marking, such as metadata or a watermark",
       "The maker of the AI tool (EU \"provider\")"
      ]
     ],
     "head": [
      "Label type",
      "What it is",
      "Typical duty-holder"
     ]
    },
    {
     "type": "p",
     "text": "Some rules require **both**. China's labelling rules require visible (\"explicit\") and hidden (\"implicit\") labels, and India's 2026 rules require prominent labels plus embedded provenance data."
    },
    {
     "type": "p",
     "text": "**Who counts as a deployer?** The AI Act puts the deepfake-labelling duty on \"deployers\": people or organisations using an AI system in a professional capacity. Someone posting a deepfake purely for personal, non-professional reasons isn't a deployer, so Art. 50(4) doesn't bind them directly. The platform's own policies, and other laws, still apply."
    },
    {
     "type": "h",
     "text": "The satire and artistic exemption (EU AI Act Art. 50(4))"
    },
    {
     "type": "p",
     "text": "Where a deepfake is part of an **evidently** artistic, creative, satirical, fictional or analogous work, the label is **still required**, but it is limited to flagging that AI was used, in a way that doesn't spoil the work. For example, a credit at the end of a satirical sketch rather than a banner across the screen."
    },
    {
     "type": "ul",
     "items": [
      "**The exemption is narrow.** The satirical or artistic nature must be evident to the audience, not just claimed by the poster. Commercial advertising will rarely qualify: the Commission's guidance excludes content that serves mainly an informative or commercial purpose."
     ]
    },
    {
     "type": "table",
     "rows": [
      [
       "**A comedy show's clearly signposted parody of a politician, with an end credit**",
       "**Yes** : a light-touch disclosure is enough"
      ],
      [
       "**A \"satire\" account posts a realistic fake clip of a minister, with no sign it's a joke**",
       "**No** : the satire isn't evident to the audience"
      ],
      [
       "**A brand uses a deepfake celebrity in an ad**",
       "**No** : commercial advertising"
      ]
     ],
     "head": [
      "Situation",
      "Exemption applies?"
     ]
    },
    {
     "type": "h",
     "text": "The Living Regional Rules Annex"
    },
    {
     "type": "p",
     "text": "The Annex is updated with your legal team **before each cohort**, so statutory snapshots stay current. The table below is the program's summary."
    },
    {
     "type": "table",
     "rows": [
      [
       "**EU**",
       "AI Act Art. 50: deepfakes must be disclosed",
       "Regulation 2024/900: label plus sponsor, cost and targeting notice, since 10 Oct 2025"
      ],
      [
       "**India**",
       "IT Rules 2026: prominent labels on synthetic content; faster takedowns",
       "Briefed via Living Regional Rules Annex"
      ],
      [
       "**China**",
       "AI labelling rules: visible and hidden labels",
       "Briefed via Living Regional Rules Annex"
      ],
      [
       "**US and UK**",
       "State deepfake and election laws; Online Safety Act",
       "Briefed via Living Regional Rules Annex"
      ]
     ],
     "head": [
      "Region",
      "AI content labelling",
      "Political ads"
     ]
    },
    {
     "type": "h",
     "text": "Snapshot: what changed recently (checked December 2026)"
    },
    {
     "type": "p",
     "text": "*Use this to see why the Annex matters. For live decisions, use the Annex, not this page.*"
    },
    {
     "type": "table",
     "rows": [
      [
       "**EU**",
       "Art. 50 has applied since **2 Aug 2026** . Commission guidelines (July 2026) and a Code of Practice (June 2026) explain it.",
       "The Digital Omnibus gave AI tools already on the market until **2 Dec 2026** to add machine-readable marking (Art. 50(2))."
      ],
      [
       "**EU**",
       "Political ad rules fully applied from **10 Oct 2025** .",
       "Meta and Google stopped selling political ads in the EU from October 2025."
      ],
      [
       "**India**",
       "Amendment notified **10 Feb 2026** , in force **20 Feb 2026** . Synthetic audio, images and video must be **prominently** labelled.",
       "The draft's fixed 10% label size was **dropped** . Takedown after a court or government order cut from **36 hours to 3** ."
      ],
      [
       "**China**",
       "Labelling Measures and national standard GB 45438-2025 in force since **1 Sep 2025** .",
       "Removing or tampering with AI labels is prohibited."
      ],
      [
       "**US**",
       "The FCC ruled in **Feb 2024** that AI-cloned voices in robocalls count as \"artificial\" voices under existing law.",
       "About **30 states** have election-deepfake laws, but trackers count differently, and courts have blocked some (California, Hawaii)."
      ]
     ],
     "head": [
      "Region",
      "What's current",
      "What changed"
     ]
    },
    {
     "type": "kc",
     "no": "7.1",
     "questions": [
      {
       "q": "A deepfake is made in Singapore and shown only to voters in France. Whose rules apply?",
       "a": "The EU's (France's) rules, because that's where it's shown."
      },
      {
       "q": "What's the difference between a visible label and a hidden label, and who usually adds each?",
       "a": "A visible label is a notice people can see or hear, usually added by whoever publishes the content and by platforms; a hidden label is machine-readable marking, usually added by the maker of the AI tool."
      },
      {
       "q": "A post claims to be \"satire\" but looks like a real news clip, with nothing marking it as a joke. Does the Art. 50(4) exemption apply?",
       "a": "No. The satire must be evident to the audience, not just claimed."
      },
      {
       "q": "Why is the Annex updated before each cohort instead of once a year?",
       "a": "Because the rules change often. Several changed in 2025 and 2026 alone."
      }
     ]
    }
   ]
  },
  {
   "no": "7.2",
   "title": "Political ads",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "What counts as a political ad"
    },
    {
     "type": "p",
     "text": "Under EU Regulation 2024/900, political advertising is a message, **normally provided for payment** (or as part of a campaign), that is either:"
    },
    {
     "type": "ul",
     "items": [
      "**by, for or on behalf of a political actor** (a party, candidate, office-holder or campaign), unless it's purely private or purely commercial, or",
      "**liable and designed to influence** an election, a referendum, how people vote, or a law-making or regulatory process."
     ]
    },
    {
     "type": "p",
     "text": "It covers more than classic campaign ads:"
    },
    {
     "type": "table",
     "rows": [
      [
       "**A party pays to boost an existing post**",
       "**Yes**",
       "Paid promotion by a political actor"
      ],
      [
       "**An influencer is paid by a campaign to praise a candidate**",
       "**Yes**",
       "A paid political opinion is not \"personal capacity\""
      ],
      [
       "**A citizen posts their own unpaid opinion about a candidate**",
       "**No**",
       "Political opinions in a personal capacity are excluded"
      ],
      [
       "**An NGO pays to promote a post urging people to oppose a draft law**",
       "**Yes**",
       "Designed to influence a legislative process"
      ],
      [
       "**The election commission posts where and how to vote**",
       "**No**",
       "Official information about how to take part is excluded"
      ]
     ],
     "head": [
      "Content",
      "Political ad?",
      "Why"
     ]
    },
    {
     "type": "h",
     "text": "What the label and sponsor notice must show"
    },
    {
     "type": "p",
     "text": "In the EU, each political ad must carry, clearly and prominently:"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "A statement that it **is a political ad**.",
      "**Who the sponsor is**, and any entity that ultimately controls the sponsor.",
      "Where applicable, the **election, referendum or law-making process** it's linked to.",
      "Where applicable, a statement that it used **targeting or ad-delivery techniques**.",
      "A **transparency notice**, or a clear link to one."
     ]
    },
    {
     "type": "p",
     "text": "The transparency notice adds the detail, including:"
    },
    {
     "type": "ul",
     "items": [
      "the sponsor's identity and contact details, and who paid, if different,",
      "the period the ad runs,",
      "the **amounts spent** and other benefits, and whether the money comes from **inside or outside the EU**,",
      "links to official voting information and to the EU's public ad repository,",
      "whether targeting based on personal data was used."
     ]
    },
    {
     "type": "h",
     "text": "When a political ad also needs an AI label"
    },
    {
     "type": "p",
     "text": "A political ad needs **both** labels when it contains **AI-generated people, voices or scenes** that could pass as real. The political-ad label says who paid; the AI label says what isn't real. One never replaces the other."
    },
    {
     "type": "ul",
     "items": [
      "**One label never covers both jobs.** A sponsor notice doesn't tell viewers that the candidate's voice is cloned, and an \"AI-generated\" tag doesn't tell them who paid."
     ]
    },
    {
     "type": "h",
     "text": "The political ad check"
    },
    {
     "type": "p",
     "text": "Run these four questions on every case:"
    },
    {
     "type": "table",
     "rows": [
      [
       "**1**",
       "Is it **paid or sponsored** political content?",
       "Political ad rules apply"
      ],
      [
       "**2**",
       "Does it carry the required **label and sponsor details** ?",
       "If not, act under the ad rules"
      ],
      [
       "**3**",
       "Does it contain **AI-generated people or voices** ?",
       "AI label needed too"
      ],
      [
       "**4**",
       "**Which region's rules** apply where it's shown?",
       "Look them up in the Annex"
      ]
     ],
     "head": [
      "#",
      "Question",
      "If yes"
     ]
    },
    {
     "type": "h",
     "text": "Worked example"
    },
    {
     "type": "p",
     "text": "*Illustrative training case, set on a platform that still accepts political ads in the EU. Meta and Google* *stopped accepting them in October 2025, so on those platforms a paid political ad like this shouldn't be* *running at all.*"
    },
    {
     "type": "callout",
     "text": "A video ad, shown in Germany and paid for by a party, shows its candidate speaking fluent Polish. The voice is AI-generated; the candidate doesn't speak Polish. The ad carries a sponsor label but no AI disclosure."
    },
    {
     "type": "table",
     "rows": [
      [
       "**Paid or sponsored political content?**",
       "Yes, paid by a party"
      ],
      [
       "**Label and sponsor details?**",
       "Sponsor label present; check the transparency notice is complete"
      ],
      [
       "**AI-generated people or voices?**",
       "Yes, a cloned voice that sounds real"
      ],
      [
       "**Which region's rules?**",
       "EU: Regulation 2024/900 and AI Act Art. 50(4)"
      ],
      [
       "Decision",
       "**Political ad label OK; AI disclosure missing. Restrict until the AI disclosure is added.**"
      ]
     ],
     "head": [
      "Question",
      "Answer"
     ]
    },
    {
     "type": "kc",
     "no": "7.2",
     "questions": [
      {
       "q": "A campaign pays an influencer to post about a candidate. Is it a political ad?",
       "a": "Yes. A paid political opinion isn't \"personal capacity\"."
      },
      {
       "q": "Name four things the EU political ad label must show.",
       "a": "Any four of: that it's a political ad; the sponsor and any controlling entity; the linked election or law-making process; whether targeting was used; the transparency notice or a link to it."
      },
      {
       "q": "A political ad has a complete sponsor notice and features a realistic AI-generated crowd scene. Does it need anything else?",
       "a": "Yes: an AI label, because the crowd scene is AI-generated and could pass as real."
      },
      {
       "q": "Why does the check ask where the ad is **shown**, not where it was made?",
       "a": "Because the rules of the place where content is shown apply."
      }
     ]
    }
   ]
  },
  {
   "no": "7.3",
   "title": "Case study: the cloned-voice robocall in New Hampshire",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "What happened"
    },
    {
     "type": "ul",
     "items": [
      "**When:** January 2024, two days before New Hampshire's 23 January presidential primary.",
      "**What:** thousands of voters got a robocall in which an AI-cloned voice of President Biden urged them to \"save your vote for the November election\", suggesting that voting in the primary was pointless.",
      "**Who:** political consultant Steve Kramer admitted organising the calls. He said he paid a New Orleans magician $150 to create the recording, and that he meant it as a warning about AI.",
      "**How it reached people:** a Texas voice provider, Lingo Telecom, carried almost 4,000 of the calls and wrongly certified that it could vouch for the caller's identity."
     ]
    },
    {
     "type": "h",
     "text": "What followed"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Feb 2024**",
       "The US Federal Communications Commission (FCC) ruled that AI-generated voices in robocalls count as \"artificial\" voices under an existing 1991 law, the Telephone Consumer Protection Act. **No new law was needed.**"
      ],
      [
       "**Aug 2024**",
       "The carrier, Lingo Telecom, agreed to a **$1 million** civil penalty (down from $2 million proposed) and a strict compliance plan for verifying callers."
      ],
      [
       "**Sept 2024**",
       "The FCC fined Kramer **$6 million** ."
      ],
      [
       "**2024– 2025**",
       "Kramer faced state criminal charges of voter suppression and impersonating a candidate."
      ],
      [
       "June 2025",
       "**A New Hampshire jury acquitted Kramer on all criminal charges.** The FCC fine stands; Kramer has said he won't pay it."
      ]
     ],
     "head": [
      "When",
      "What regulators and courts did"
     ]
    },
    {
     "type": "ul",
     "items": [
      "**A stale-rule trap.** Many articles from 2024 say Kramer \"faces\" criminal charges and decades in prison. That was true then, and it's out of date now. Always check the date of your source."
     ]
    },
    {
     "type": "h",
     "text": "The lessons for your work"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "**Existing rules can apply to AI content.** The FCC didn't wait for a new AI law; it read an old law as covering cloned voices. When you assess AI content, check existing election, fraud and consumer rules, not just AI-specific ones.",
      "**Clear records matter when regulators act.** The carrier was penalised partly because its records said it had verified a caller it hadn't. Your decision records will be read the same way: they must say what you actually checked.",
      "**Different outcomes in different forums.** The same act brought a regulatory fine but no criminal conviction. Your job is to apply the platform's rules and the applicable law, and to record it, not to predict a court."
     ]
    },
    {
     "type": "kc",
     "no": "7.3",
     "questions": [
      {
       "q": "Why didn't the FCC need a new law to act against AI-voice robocalls?",
       "a": "It ruled that AI-generated voices already count as \"artificial\" voices under an existing 1991 law."
      },
      {
       "q": "Why was the carrier fined, even though it didn't create the deepfake?",
       "a": "It carried the calls and wrongly certified that it had verified the caller."
      },
      {
       "q": "A 2024 article says the consultant \"faces decades in prison\". What's wrong with citing it today?",
       "a": "It's out of date: the consultant was acquitted on all criminal charges in June 2025."
      },
      {
       "q": "What does this case teach about how your decision records will be read?",
       "a": "Regulators will check that records match what was actually done."
      }
     ]
    }
   ]
  },
  {
   "no": "7.4",
   "title": "Using the lookup assistant",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "How it works"
    },
    {
     "type": "p",
     "text": "The jurisdiction lookup assistant is built to be cautious:"
    },
    {
     "type": "ul",
     "items": [
      "it answers **only from approved, dated legal sources** in the Living Regional Rules Annex,",
      "it **cites the article** behind every answer,",
      "it says **\"no source found\"** rather than guessing."
     ]
    },
    {
     "type": "p",
     "text": "That design matters because AI tools make up legal answers more often than people expect. A Stanford study of leading AI legal research tools, which also answer from a library of legal sources, found they still gave false or misleading answers between **17% and 33%** of the time. **Treat every answer as a lead to check, not a ruling.**"
    },
    {
     "type": "h",
     "text": "The three errors to watch for"
    },
    {
     "type": "table",
     "rows": [
      [
       "Wrong region",
       "A correct rule, but from the wrong country or state",
       "Check that the source matches where the content is **shown**"
      ],
      [
       "Plausible but outdated",
       "A real article that has since been amended, replaced or delayed",
       "Check the source's date against the Annex's \"last updated\" date"
      ],
      [
       "No source behind it",
       "A confident answer with no citation, or a citation that doesn't say what's claimed",
       "Open the cited article and find the exact words"
      ]
     ],
     "head": [
      "Error",
      "What it looks like",
      "How to catch it"
     ]
    },
    {
     "type": "ul",
     "items": [
      "**The citation check.** For every answer: (1) Is there a source? (2) Is it for the right region? (3) Is it the current version? (4) Does it actually say what the answer claims? Any \"no\" means don't rely on it; escalate to legal if needed."
     ]
    },
    {
     "type": "h",
     "text": "Practice: check these five answers"
    },
    {
     "type": "p",
     "text": "*Illustrative assistant answers, written for practice. Some contain errors on purpose. Answers are at the* *end of the workbook.*"
    },
    {
     "type": "table",
     "rows": [
      [
       "**1**",
       "In India, how big must the label on an AI- generated image be?",
       "\"At least 10% of the image area, under Rule 3(3) of the IT Rules.\"",
       ""
      ],
      [
       "**2**",
       "A US-based sponsor runs a political ad shown only in France. Which political-ad rules apply?",
       "\"US federal election rules, because the sponsor is in the US.\"",
       ""
      ],
      [
       "**3**",
       "How fast must a platform in India act on a government takedown order?",
       "\"Within 3 hours, under Rule 3(1)(d) of the IT Rules as amended in 2026 (in force 20 Feb 2026).\"",
       ""
      ],
      [
       "**4**",
       "Must a clearly signposted satirical deepfake shown in Germany carry any AI disclosure?",
       "\"No. Satire is fully exempt from labelling.\"",
       ""
      ],
      [
       "**5**",
       "When did EU political ad labelling rules start to apply?",
       "\"From 10 October 2025, under Regulation (EU) 2024/900.\"",
       ""
      ]
     ],
     "head": [
      "#",
      "Question",
      "Assistant's answer",
      "Error? Which one?"
     ]
    },
    {
     "type": "h",
     "text": "Writing it in the case log"
    },
    {
     "type": "callout",
     "text": "Case 7314 · Question: India label size for AI images · Assistant answer: 10% of image area (Rule 3(3)) · Check: source found, right region, **out of date** (10% was in the Oct 2025 draft; final rules require a prominent label) · Used: Annex entry India-IT-2026, updated \\[date\\] · Flagged to Annex owner."
    },
    {
     "type": "kc",
     "no": "7.4",
     "questions": [
      {
       "q": "Name the three errors to watch for.",
       "a": "Wrong region; plausible but outdated; no source behind it."
      },
      {
       "q": "The assistant gives a confident answer with no citation. What do you do?",
       "a": "Don't rely on it. Find the source in the Annex, or escalate."
      },
      {
       "q": "Why isn't \"it cites a real article\" enough to trust an answer?",
       "a": "The article could be for the wrong region, out of date, or not say what's claimed."
      },
      {
       "q": "What does the assistant say when it can't find a source, and why is that better than a guess?",
       "a": "\"No source found\". A guess can look authoritative and be wrong."
      }
     ]
    }
   ]
  },
  {
   "no": "7.5",
   "title": "Hands-on lab worksheet: political ad and AI-label cases",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "You'll get **ten cases across your markets**: political ads, AI-generated content, and items that are both. For each one, decide **which rules apply, what label is needed, and what action to take**, using the lookup assistant."
    },
    {
     "type": "h",
     "text": "Step 1 – Sort each case"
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
      ],
      [
       "**7**",
       "",
       "",
       "",
       ""
      ],
      [
       "**8**",
       "",
       "",
       "",
       ""
      ],
      [
       "**9**",
       "",
       "",
       "",
       ""
      ],
      [
       "**10**",
       "",
       "",
       "",
       ""
      ]
     ],
     "head": [
      "Case",
      "Political ad? (Y/N)",
      "AI-generated people, voices or scenes? (Y/N)",
      "Shown in which region(s)?",
      "Satire or artistic exemption? (Y/N, and why)"
     ]
    },
    {
     "type": "h",
     "text": "Step 2 – Look up and decide"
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
      ],
      [
       "**7**",
       "",
       "",
       "",
       ""
      ],
      [
       "**8**",
       "",
       "",
       "",
       ""
      ],
      [
       "**9**",
       "",
       "",
       "",
       ""
      ],
      [
       "**10**",
       "",
       "",
       "",
       ""
      ]
     ],
     "head": [
      "Case",
      "Rule and article (from the assistant)",
      "Citation check passed? (source / region / current / says it)",
      "Label needed (political, AI, both, none)",
      "Action"
     ]
    },
    {
     "type": "h",
     "text": "Questions to ask on every case"
    },
    {
     "type": "ul",
     "items": [
      "Did I check where the content is **shown**, not where it was made?",
      "Did I run all four questions of the political ad check?",
      "If I applied the satire exemption, is the satire **evident to the audience**, and is the content free of commercial purpose?",
      "Did every citation pass all four parts of the citation check?"
     ]
    }
   ]
  },
  {
   "no": "7.6",
   "title": "Hands-on lab worksheet: decision records that hold up on appeal",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "The six-part decision record"
    },
    {
     "type": "table",
     "rows": [
      [
       "**1**",
       "**What was observed**",
       "What exactly did I see, and where?"
      ],
      [
       "**2**",
       "**Evidence level**",
       "How sure am I, and based on what checks?"
      ],
      [
       "**3**",
       "**Policy clause**",
       "Which rule or law does this break?"
      ],
      [
       "**4**",
       "**Exceptions considered**",
       "Did I check satire, news value, personal capacity and other exceptions?"
      ],
      [
       "**5**",
       "**Why the action is proportionate**",
       "Why this action, and not a lighter or heavier one?"
      ],
      [
       "**6**",
       "**How the user can appeal**",
       "What can the user do if they disagree?"
      ]
     ],
     "head": [
      "#",
      "Part",
      "Plain question it answers"
     ]
    },
    {
     "type": "h",
     "text": "What the DSA adds"
    },
    {
     "type": "p",
     "text": "In the EU, Article 17 of the Digital Services Act requires a **statement of reasons** whenever a platform restricts content or an account. It must cover:"
    },
    {
     "type": "table",
     "rows": [
      [
       "**(a) The** type **of restriction (removal, disabled access, demotion, reduced visibility, payment or account action), and where relevant its** territorial scope **and** duration",
       "Part 5, plus a \"restriction\" line"
      ],
      [
       "**(b) The** facts and circumstances **, including whether it followed a user notice or the platform's own investigation**",
       "Parts 1 and 2"
      ],
      [
       "**(c) Whether** automated means **were used, including to detect the content**",
       "Model and prompt version log"
      ],
      [
       "**(d) For illegal content: the** legal ground **and why the content is illegal under it**",
       "Part 3"
      ],
      [
       "**(e) For terms-of-service breaches: the** contractual ground **and why the content breaks it**",
       "Part 3"
      ],
      [
       "**(f) Clear** redress options **: internal complaint, out-of-court dispute settlement, and the courts**",
       "Part 6"
      ]
     ],
     "head": [
      "DSA requires (Art. 17(3))",
      "Where it goes in your record"
     ]
    },
    {
     "type": "p",
     "text": "Online platforms also send their statements of reasons to the EU's public **DSA Transparency Database**, picking one category from a fixed list. For election cases, the usual category is **\"Negative effects on civic discourse or elections\"**; non-consensual deepfakes sit under **\"Cyber violence\"**."
    },
    {
     "type": "ul",
     "items": [
      "**Write for a stranger.** The statement must be clear, specific and easy to understand, so the user can actually use their right to appeal. If someone outside your team can't follow it, rewrite it."
     ]
    },
    {
     "type": "h",
     "text": "The model and prompt version log"
    },
    {
     "type": "p",
     "text": "If any step was automated, record enough to **reproduce and explain it on appeal**:"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Model name and version**",
       "Classifier \"civic-risk\" v4.2"
      ],
      [
       "**Prompt or policy-prompt version**",
       "Election policy prompt v2026.11"
      ],
      [
       "**Detector versions and thresholds**",
       "Audio deepfake detector v3.1, threshold 0.85"
      ],
      [
       "**Timestamp**",
       "2026-12-09 14:32 UTC"
      ]
     ],
     "head": [
      "Field",
      "Example"
     ]
    },
    {
     "type": "h",
     "text": "Worked example: a complete record"
    },
    {
     "type": "p",
     "text": "*Illustrative training case.*"
    },
    {
     "type": "callout",
     "text": "**Observed:** a 40-second video posted 6 Dec 2026 by an anonymous account, shown to users in Ireland, in which a candidate appears to announce he's quitting the race two days before polling. No AI disclosure. Not a paid ad. **Evidence level:** high: audio deepfake detector score 0.93; candidate's verified account posted a denial; lip movements don't match the audio. **Policy clause (contractual ground, DSA Art. 17(3)(e)):** platform election-integrity policy section 3.2, which prohibits undisclosed synthetic media that falsely shows a candidate saying or doing something. **Background, not the ground:** EU AI Act Art. 50(4) requires whoever publishes a deepfake professionally to disclose it. That duty sits with the poster, not the platform, so the record doesn't rely on it. If legal confirms the video is illegal under national election law, add that as the legal ground (Art. 17(3)(d)). **Exceptions considered:** satire (not evident: no humour or framing); news reporting (none); personal capacity (doesn't apply: the issue is a fake event, not someone's opinion). **Why proportionate:** removal, not labelling, because a false withdrawal two days before polling could stop people voting, and a label can't undo that in time; restricted in the EU, where the election takes place; **permanent**. **Automation:** detected by automated means; reviewed and decided by a human; version log attached. **Appeal:** in-app complaint, a certified out-of-court dispute settlement body, or the courts. **DSA category:** Negative effects on civic discourse or elections."
    },
    {
     "type": "h",
     "text": "The same decision in plain words"
    },
    {
     "type": "p",
     "text": "This is what the user receives. Same facts, no jargon:"
    },
    {
     "type": "ul",
     "items": [
      "We removed your video posted on 6 December 2026. It appears to show [candidate] announcing that he is leaving the election race, but our checks found the voice and images were digitally created, and he has publicly denied it. Our election-integrity policy (section 3.2) doesn't allow fake videos of candidates that aren't clearly labelled, and with the election two days away, a label wouldn't have been enough. Our automated systems flagged the video, and a member of our team made the decision. The removal applies in the EU and is permanent. If you think we got this wrong, you can appeal in the app, go to a certified out-of-court dispute settlement body, or go to court."
     ]
    },
    {
     "type": "h",
     "text": "Your decision record"
    },
    {
     "type": "table",
     "rows": [
      [
       "**1. What was observed**",
       ""
      ],
      [
       "**2. Evidence level**",
       ""
      ],
      [
       "**3. Policy clause (legal or contractual ground)**",
       ""
      ],
      [
       "**4. Exceptions considered**",
       ""
      ],
      [
       "**5. Why the action is proportionate (type, region, duration)**",
       ""
      ],
      [
       "**6. How the user can appeal**",
       ""
      ],
      [
       "**Automation used? (see version log)**",
       ""
      ],
      [
       "**DSA Transparency Database category**",
       ""
      ]
     ],
     "head": [
      "Part",
      "Your entry"
     ]
    },
    {
     "type": "h",
     "text": "Swap and challenge"
    },
    {
     "type": "p",
     "text": "Swap records with another team. Read theirs **as the appellant's lawyer would**:"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Is any DSA element missing?**",
       "",
       ""
      ],
      [
       "**Is the evidence level backed by an actual check?**",
       "",
       ""
      ],
      [
       "**Is the cited rule for the right region, and current?**",
       "",
       ""
      ],
      [
       "**Was a lighter action considered?**",
       "",
       ""
      ],
      [
       "**Could the automated step be reproduced from the log?**",
       "",
       ""
      ]
     ],
     "head": [
      "Challenge",
      "Found a gap?",
      "Note"
     ]
    }
   ]
  },
  {
   "no": "7.7",
   "title": "Module assessment",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "What the assessment looks like"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Lab cases**",
       "Your 10 political ad and AI-label cases from 7.5",
       "9 of 10 correct"
      ],
      [
       "**Decision records**",
       "Write 5 decision records from earlier cases, including catching an outdated statutory citation",
       "5 of 5 complete"
      ]
     ],
     "head": [
      "Task",
      "What you do",
      "Pass mark"
     ]
    },
    {
     "type": "p",
     "text": "**How to prepare:**"
    },
    {
     "type": "ul",
     "items": [
      "Practise the four-question political ad check until it's automatic.",
      "Run the four-part citation check on every answer: source, region, current, says it.",
      "Check each record against the DSA list: restriction type, region and duration; facts; automation; ground; redress."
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
     "**Deepfake (EU)**",
     "AI-generated or manipulated image, audio or video that resembles real people, places, things or events and would falsely seem real"
    ],
    [
     "**Visible label**",
     "A notice people can see or hear"
    ],
    [
     "**Hidden label**",
     "Machine-readable marking: metadata or watermark"
    ],
    [
     "**Satire or artistic exemption**",
     "Evident satire or art still needs a light-touch AI disclosure; commercial ads rarely qualify"
    ],
    [
     "**Political ad (EU)**",
     "A normally paid message by or for a political actor, or designed to influence an election, vote or law-making"
    ],
    [
     "**Transparency notice**",
     "The detail behind a political ad label: sponsor, payer, amounts, period, targeting"
    ],
    [
     "**Living Regional Rules Annex**",
     "The current, legal-approved snapshot of each region's rules"
    ],
    [
     "**Statement of reasons**",
     "The DSA's required explanation to a user whose content or account was restricted"
    ]
   ],
   "head": [
    "Term",
    "Plain meaning"
   ]
  },
  {
   "type": "p",
   "text": "**Political ad check:** paid or sponsored? · label and sponsor details? · AI people or voices? · which region where shown?"
  },
  {
   "type": "p",
   "text": "**Citation check:** source? · right region? · current? · says what's claimed?"
  },
  {
   "type": "h",
   "text": "Key takeaways"
  },
  {
   "type": "ul",
   "items": [
    "**The place where content is shown decides the rules.**",
    "**Satire must be evident,** and it still needs a light-touch AI disclosure.",
    "**A political ad with AI people or voices needs both labels.**",
    "**Existing laws can cover AI content,** as the New Hampshire robocall showed.",
    "**The lookup assistant is a starting point.** Check every citation for source, region, currency and content.",
    "**Write decisions for the appellant's lawyer:** every DSA element, plus a version log for any automated step."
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
     "**\"The content was made abroad, so our rules don't apply.\"**",
     "The rules of the place where it's shown apply."
    ],
    [
     "**\"Satire is exempt from labelling.\"**",
     "Evident satire still needs a light-touch AI disclosure."
    ],
    [
     "**\"It has a sponsor label, so it's compliant.\"**",
     "AI-generated people or voices also need an AI label."
    ],
    [
     "**\"A new AI law is needed before regulators can act.\"**",
     "The FCC applied a 1991 law to AI-cloned voices."
    ],
    [
     "**\"If the assistant cites an article, it's right.\"**",
     "Citations can be for the wrong region, out of date, or not say what's claimed."
    ],
    [
     "**\"The user knows why their post was removed.\"**",
     "The DSA requires a clear, specific statement of reasons, including how to appeal."
    ]
   ],
   "head": [
    "Myth",
    "Reality"
   ]
  },
  {
   "type": "h",
   "text": "Extra practice: fix these three records"
  },
  {
   "type": "p",
   "text": "*Illustrative flawed records. Find what's missing or wrong in each. Answers are at the end of the* *workbook.*"
  },
  {
   "type": "table",
   "rows": [
    [
     "**A**",
     "\"Removed. Violates election policy. User can appeal in the app.\"",
     ""
    ],
    [
     "**B**",
     "A complete record for an unlabelled AI image shown in India, citing: \"IT Rules, Rule 3(3): the label must cover at least 10% of the image.\"",
     ""
    ],
    [
     "**C**",
     "A complete record except: \"Detected by AI. Restriction: demoted.\" No version log; no region or duration.",
     ""
    ]
   ],
   "head": [
    "#",
    "Decision record",
    "What's missing or wrong?"
   ]
  },
  {
   "type": "details",
   "title": "Sources and verification log",
   "blocks": [
    {
     "type": "p",
     "text": "Every factual claim in this workbook was checked against at least one primary source (the legal text or the regulator's own page, where one exists) and cross-checked with a second. Legal texts were read directly on EUR-Lex, the EU AI Act Service Desk and the DSA Transparency Database in December 2026. Training cases marked \"illustrative\" are invented for practice. The module structure, outcomes, Annex table and pass marks follow the client-approved program outline. **Legal rules change: re-check every row against the Living Regional Rules Annex before each cohort.**"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Art. 50(4): deepfakes must be disclosed; evident artistic or satirical works need only a limited disclosure**",
       "AI Act Art. 50 (AI Act Service Desk)",
       "Commission FAQ on Art. 50"
      ],
      [
       "**Deepfake (Art. 3(60)) and deployer (Art. 3(4)) definitions; personal non-professional use excluded**",
       "AI Act Art. 3 (AI Act Service Desk)",
       "AI Act Recital 134; Zolynski, Columbia J. of Law & the Arts (2026)"
      ],
      [
       "**Intent to deceive irrelevant; commercial content excluded from the artistic allowance**",
       "Commission Art. 50 guidelines, OJ C/2026/6005",
       "Covington, Global Policy Watch; Greenberg Traurig"
      ],
      [
       "**Art. 50 applies from 2 Aug 2026; Art. 50(2) marking for tools already on the market from 2 Dec 2026 (Digital Omnibus)**",
       "Lexology: Omnibus deal",
       "Winston Taylor; AIActo: Regulation 2026/1744"
      ],
      [
       "**Final Art. 50 guidelines (20 Jul 2026) and Code of Practice (10 Jun 2026)**",
       "Stephenson Harwood",
       "European Audiovisual Observatory (IRIS); Bird & Bird"
      ],
      [
       "**Political advertising definition; personal- capacity and official-information exclusions; label (Art. 11) and transparency notice (Art. 12) contents**",
       "Regulation (EU) 2024/900 (EUR-Lex)",
       "Commission guidelines C/2025/5514; Implementing Regulation 2025/1410"
      ],
      [
       "**Political ad rules fully applied from 10 Oct 2025, wherever the sponsor is based**",
       "European Commission",
       "Osborne Clarke; Freshfields"
      ],
      [
       "**Meta and Google stopped EU political ads from Oct 2025**",
       "Meta newsroom",
       "TechCrunch"
      ],
      [
       "**India: IT Rules amendment notified 10 Feb 2026, in force 20 Feb 2026; prominent label; draft's 10% size dropped**",
       "Freshfields",
       "Nishith Desai Associates; Business Today"
      ],
      [
       "**India: takedown after court or government order cut from 36 hours to 3**",
       "Rödl & Partner",
       "BRB Legal; Legal 500"
      ],
      [
       "**China: Labelling Measures and GB 45438-2025 in force 1 Sep 2025; explicit and implicit labels; tampering prohibited**",
       "Covington, Inside Privacy",
       "Herbert Smith Freehills Kramer; CMS; Tom's Hardware"
      ],
      [
       "**US: about 30 states with election-deepfake laws; counts differ; some blocked in court**",
       "Ballotpedia (July 2026)",
       "Axios, citing NCSL (Aug 2026); Public Citizen tracker"
      ],
      [
       "**FCC: AI-generated voices are \"artificial\" under the TCPA (Feb 2024)**",
       "FCC news release",
       "Harvard JOLT Digest; Cooley"
      ],
      [
       "**Robocall: timing, message, $150 recording; jury acquittal June 2025**",
       "AP via CBS News",
       "NHPR; Boston.com"
      ],
      [
       "**Kramer fined $6 million by the FCC (Sept 2024)**",
       "NHPR",
       "Engadget"
      ],
      [
       "**Lingo Telecom: $1 million penalty (from $2 million proposed); almost 4,000 calls; wrong caller certification**",
       "FCC consent decree",
       "CyberScoop; Mintz"
      ],
      [
       "**AI legal research tools hallucinate 17–33% of the time**",
       "Magesh et al., J. Empirical Legal Studies (2025)",
       "arXiv 2405.20362; Stanford HAI"
      ],
      [
       "**DSA Art. 17: required contents of a statement of reasons**",
       "Regulation (EU) 2022/2065 (EUR-Lex)",
       "DSA Transparency Database documentation"
      ],
      [
       "**DSA Transparency Database category list**",
       "Statement attributes explained",
       "Commission DSA Transparency Database FAQ"
      ]
     ],
     "head": [
      "Claim",
      "Primary source",
      "Cross-checked with"
     ]
    }
   ]
  },
  {
   "type": "details",
   "title": "Answers to the practice questions",
   "blocks": [
    {
     "type": "h3",
     "text": "Practice: check these five answers"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "**Outdated.** The 10% size was in the October 2025 draft; the final rules require a prominent label instead.",
      "**Wrong region.** The ad is shown in France, so EU Regulation 2024/900 applies.",
      "**No error.** Correct rule, region and date.",
      "**No source, and wrong.** Evident satire still needs a light-touch AI disclosure under Art. 50(4).",
      "**No error.**"
     ]
    },
    {
     "type": "h3",
     "text": "Extra practice: fix these three records"
    },
    {
     "type": "ul",
     "items": [
      "**A:** almost everything. Missing: what was observed and the facts; evidence level; the specific policy clause; exceptions considered; why removal is proportionate, with region and duration; whether automation was used; and the full redress options (out-of-court settlement and the courts, not just the in-app appeal).",
      "**B:** an outdated citation. The 10% label size was in India's October 2025 draft; the final rules, in force from 20 February 2026, require a prominent label instead. Replace it with the current Annex entry.",
      "**C:** not reproducible and incomplete for the DSA. Add the model, prompt and detector versions, the thresholds and a timestamp, and state the restriction's region and duration."
     ]
    }
   ]
  }
 ]
};
