// Generated from the Module 5 learner workbook (PDF, client Drive folder, 17 Dec 2026). Edit the
// text here; the workbook's empty figure placeholders were left out.
import type { ModuleLessons } from "@/data/trust-ops/lesson-types";

export const lessons5: ModuleLessons = {
 "overview": [
  {
   "type": "h",
   "text": "Why this module exists"
  },
  {
   "type": "p",
   "text": "During an election or breaking news, everything happens at once. Volume jumps, new kinds of content appear, and bad actors move fast. AI systems under that pressure get **slower, costlier and less accurate, all at the same time.**"
  },
  {
   "type": "p",
   "text": "This module teaches you to:"
  },
  {
   "type": "ul",
   "items": [
    "**estimate** what a surge will cost and how many human reviewers it needs,",
    "**read a live dashboard** and spot early warning signs,",
    "**step down a pre-agreed fallback plan** instead of improvising,",
    "**know who does what**, and keep a decision log that stands up afterwards."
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
     "**Estimate hourly cost and human-review demand for a surge**",
     "Cost calculation",
     "Within ±10%"
    ],
    [
     "**Pick the right fallback level from a dashboard snapshot, including p95 latency and rate-limit signals**",
     "8 dashboard snapshots",
     "7 of 8 correct"
    ],
    [
     "**Spot when the model is drifting and name the likely cause**",
     "5 drift cases",
     "4 of 5 correct"
    ],
    [
     "**Keep a decision log**",
     "Tabletop decision log",
     "Rated complete by QA"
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
     "**5.1**",
     "How AI behaves under load",
     "15 min"
    ],
    [
     "**5.2**",
     "Case study: election-eve deepfake audio in Slovakia",
     "10 min"
    ],
    [
     "**5.3**",
     "Warning signs that the AI is struggling",
     "15 min"
    ],
    [
     "**5.4**",
     "Fallback levels and incident roles",
     "15 min"
    ],
    [
     "**5.5**",
     "Hands-on lab: election-night tabletop",
     "45 min"
    ],
    [
     "**5.6**",
     "Assessment and post-incident review",
     "20 min"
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
     "**Dashboard replay built from your metrics**",
     "Practising on realistic surge data"
    ],
    [
     "**Decision log template**",
     "Recording every decision, who made it and why"
    ],
    [
     "**Incident communication tree**",
     "Knowing who to tell, and in what order"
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
   "no": "5.1",
   "title": "How AI behaves under load",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "In a surge, three things go wrong together."
    },
    {
     "type": "h",
     "text": "Slower"
    },
    {
     "type": "p",
     "text": "More items arrive than the system can handle, so **queues build** and some requests **time out**. Many systems are set up to take a **default action** when an item times out, such as leaving it up or holding it back. Decide that default in advance, in calm conditions, because during a surge it will be applied to thousands of items."
    },
    {
     "type": "h",
     "text": "Costlier"
    },
    {
     "type": "p",
     "text": "New, unfamiliar content **lowers the model's confidence**, so more items fall below the threshold for automatic decisions and go to **human reviewers**. Human review is far more expensive than a model call, so costs rise much faster than volume. **In a typical surge, volume rises about 3x and cost about 7x, mostly from extra human review.**"
    },
    {
     "type": "h",
     "text": "More mistakes"
    },
    {
     "type": "p",
     "text": "New events, new slang and new generators fall outside what the model learned from, so its errors rise just when the stakes are highest. 5.3 covers how to spot this."
    },
    {
     "type": "h",
     "text": "Latency: p50 and p95"
    },
    {
     "type": "p",
     "text": "**Latency** is how long the system takes to answer."
    },
    {
     "type": "ul",
     "items": [
      "**p50** (the median) is the typical response time: half of requests are faster, half slower.",
      "**p95** is the time that 95% of requests beat. It describes the **slowest 5%**."
     ]
    },
    {
     "type": "p",
     "text": "Averages hide trouble because a few very slow requests barely move them. Site-reliability engineers at Google recommend tracking percentiles rather than averages for exactly this reason. **p95 climbs first, often well before the average moves, so it's your early warning.**"
    },
    {
     "type": "p",
     "text": "*Illustrative example:*"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Normal evening** 0.4 seconds",
       "1.2 seconds",
       "3 seconds"
      ],
      [
       "**First hour of a surge** 0.5 seconds",
       "3.8 seconds",
       "3 seconds"
      ]
     ],
     "head": [
      "p50 (typical)",
      "p95 (slowest 5%)",
      "Service level agreement (SLA)"
     ]
    },
    {
     "type": "p",
     "text": "The typical request barely changed. But the slowest 5% now breach the SLA: a growing tail of items is stuck."
    },
    {
     "type": "h",
     "text": "Rate limits"
    },
    {
     "type": "p",
     "text": "Model providers cap how much you can send them, for example **requests per minute (RPM)** and **tokens per minute (TPM)**. These are separate limits, and hitting either one is enough. When a cap is hit, calls are **rejected** (often with an error code 429, \"too many requests\") or **queued**. Items then stall, or fall to the default action."
    },
    {
     "type": "p",
     "text": "Two things make this worse in a surge:"
    },
    {
     "type": "ul",
     "items": [
      "**Retries add load.** Automatic retries after errors can multiply traffic and tip a struggling system over. Retries need limits and gradual back-off.",
      "**Limits are often shared.** Several teams or products may draw on the same quota."
     ]
    },
    {
     "type": "h",
     "text": "Working out hourly cost and reviewer demand"
    },
    {
     "type": "p",
     "text": "You need five numbers: items per hour, model cost per item, the share of items sent to humans, minutes per human review, and the hourly cost of a reviewer."
    },
    {
     "type": "p",
     "text": "*Illustrative example (rates are made up; use your own):*"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Items** 100,000",
       "300,000 (3x)"
      ],
      [
       "**Model cost (0.2 cents per item)** $200",
       "$600"
      ],
      [
       "**Share sent to human review** 2%",
       "5%"
      ],
      [
       "**Human reviews** 2,000",
       "15,000"
      ],
      [
       "**Reviewer hours (1 minute per review)** 33.3",
       "250"
      ],
      [
       "**Human review cost ($30 per reviewer hour)** $1,000",
       "$7,500"
      ],
      [
       "Total cost per hour **$1,200**",
       "**$8,100 (about 6.75x)**"
      ],
      [
       "**Reviewers on shift (at 80% productive time)** about 42",
       "about 313"
      ]
     ],
     "head": [
      "Normal hour",
      "Surge hour"
     ]
    },
    {
     "type": "p",
     "text": "**The method:**"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "Items × model cost per item = model cost.",
      "Items × share sent to humans = human reviews.",
      "Reviews × minutes per review ÷ 60 = reviewer hours.",
      "Reviewer hours × hourly rate = human cost.",
      "Model cost + human cost = total cost per hour.",
      "Reviewer hours ÷ productive share = reviewers you need on shift."
     ]
    },
    {
     "type": "p",
     "text": "Notice where the money goes: model cost tripled, but human review cost went up **7.5x**, because both volume and the share sent to humans rose."
    },
    {
     "type": "kc",
     "no": "5.1",
     "questions": [
      {
       "q": "Why do costs rise much faster than volume in a surge?",
       "a": "More items arrive **and** a bigger share goes to human review, which costs far more than a model call."
      },
      {
       "q": "What does p95 tell you that p50 doesn't?",
       "a": "It shows the slowest 5% of requests, which slow down first, often before the average or p50 moves."
      },
      {
       "q": "A provider has separate limits on requests and on tokens per minute. You're under the request limit. Can you still be rate-limited?",
       "a": "Yes. Token limits are separate; you can hit the token limit while under the request limit."
      },
      {
       "q": "Normal: 50,000 items an hour, 3% to humans, 1.5 minutes per review. How many reviewer hours is that per hour?",
       "a": "50,000 × 3% = 1,500 reviews; 1,500 × 1.5 minutes = 2,250 minutes = **37.5 reviewer hours per hour**."
      }
     ]
    }
   ]
  },
  {
   "no": "5.2",
   "title": "Case study: election-eve deepfake audio in Slovakia",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "What happened"
    },
    {
     "type": "ul",
     "items": [
      "**When:** 28 September 2023, two days before Slovakia's parliamentary election on 30 September.",
      "**What:** a fake audio clip in which Michal Šimečka, leader of the opposition party Progressive Slovakia, and Monika Tódová, a journalist at the daily Denník N, appeared to discuss rigging the election, partly by buying votes from the Roma minority.",
      "**Where it spread:** mainly Facebook, plus Telegram, TikTok and chain emails, gathering thousands of shares.",
      "**The response:** both Šimečka and Denník N immediately called it fake. AFP's fact-checkers said the audio showed signs of AI manipulation and that the voices sounded unnatural, while noting no tool could prove it with complete certainty. Shortly before, Šimečka had been the target of a similar fake clip about doubling beer prices after the election, which he called a hoax on 27 September."
     ]
    },
    {
     "type": "h",
     "text": "Why the timing made it so damaging"
    },
    {
     "type": "p",
     "text": "The clip landed during Slovakia's **48-hour pre-election \"moratorium\"**, when media and politicians are expected to stay silent about the election. That meant:"
    },
    {
     "type": "ul",
     "items": [
      "**The people best placed to rebut it couldn't do so loudly.** Candidates and news outlets were limited in what they could say.",
      "**There was almost no time.** Fact-checking AI audio is slow; Meta's Slovak fact-checking partner told reporters it had never had to check an AI-generated clip before.",
      "**It exploited a policy gap.** At the time, Meta's manipulated-media rule covered only faked **video**, not audio. The clips stayed up with a fact-check label and reduced reach."
     ]
    },
    {
     "type": "p",
     "text": "Robert Fico's party won the election. **Be careful with the conclusion, though:** researchers writing in the Harvard Kennedy School Misinformation Review argue that calling this \"the first election swung by deepfakes\" ignores deeper causes, such as low trust in media and long-running pro-Russian influence campaigns. The lesson for operations teams is about **timing and readiness**, not proof that one clip changed the result."
    },
    {
     "type": "p",
     "text": "The wider evidence points the same way, though the debate isn't settled. Looking across the 2024 elections, the Alan Turing Institute found no conclusive evidence that AI-generated content meaningfully changed results. On the other side, a 2025 journal article argues that AI misinformation may have helped mobilise Fico's voters, while admitting the evidence is limited."
    },
    {
     "type": "h",
     "text": "What a platform team could and could not do in those 48 hours"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Declare an incident and put a named lead in charge**",
       "Prove with certainty, in hours, that the audio was AI-made"
      ],
      [
       "**Get Slovak-speaking reviewers and the fact-checking partner on it immediately**",
       "Rely on the candidates or media to rebut it during the moratorium"
      ],
      [
       "**Find and match re-uploads, then label or reduce their reach**",
       "Remove it under a policy that didn't cover audio (in 2023)"
      ],
      [
       "**Add friction to sharing unverified posts**",
       "Reach copies on encrypted apps and chain emails"
      ],
      [
       "**Log every decision for later review**",
       "Undo exposure that had already happened"
      ]
     ],
     "head": [
      "Could do",
      "Could not do"
     ]
    },
    {
     "type": "h",
     "text": "How this maps to this module"
    },
    {
     "type": "p",
     "text": "In the 5.5 tabletop, a suspected candidate deepfake is the first development. Ask yourself: which fallback level (5.4) would you be at, who is the forensics lead, who is the language lead, and what goes in the decision log?"
    },
    {
     "type": "kc",
     "no": "5.2",
     "questions": [
      {
       "q": "Why did the 48-hour moratorium make the fake clip harder to counter?",
       "a": "Candidates and the media were limited in what they could say, and there was very little time to fact-check before the vote."
      },
      {
       "q": "What gap in the platform's rules did the clip fall into?",
       "a": "The platform's manipulated-media rule covered only faked video, not audio."
      },
      {
       "q": "Name two things a platform team could still do within 48 hours.",
       "a": "Any two of: declare an incident with a named lead; bring in Slovak-speaking reviewers and the fact-checking partner; match and label re-uploads or reduce their reach; add friction to sharing; log every decision."
      },
      {
       "q": "Why should we be careful about saying the deepfake decided the election?",
       "a": "Researchers point to deeper causes, such as low trust in media and long-running influence campaigns. The result can't be pinned on one clip."
      }
     ]
    }
   ]
  },
  {
   "no": "5.3",
   "title": "Warning signs that the AI is struggling",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "The signals and their thresholds"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Flag rate vs the same hour last week**",
       "+30%",
       "+60%"
      ],
      [
       "**Model-human disagreement on spot-checks**",
       "Over 10%",
       "Over 15% for 30 minutes"
      ],
      [
       "**Appeal overturn rate**",
       "1.5x normal",
       "2x normal"
      ],
      [
       "**p95 response time**",
       "Over 80% of SLA",
       "Over SLA"
      ],
      [
       "**Rate-limit or quota errors**",
       "Any sustained errors",
       "Over 1% of calls"
      ],
      [
       "**Share of unrecognised language or script**",
       "Up 5 points",
       "Up 10 points"
      ]
     ],
     "head": [
      "Signal",
      "Amber",
      "Red"
     ]
    },
    {
     "type": "h",
     "text": "What each signal means, and what it usually points to"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Flag rate up**",
       "The AI is flagging far more than usual",
       "A real surge in harmful posts, a coordinated campaign, **or** the model over-flagging new content. Spot-checks tell you which"
      ],
      [
       "**Model-human disagreement up**",
       "Human checkers disagree with the AI more often",
       "**Drift:** the content has changed and the model hasn't"
      ],
      [
       "**Appeal overturns up**",
       "More removals are reversed when users appeal",
       "Wrongful flags are rising, often on new slang, satire or news"
      ],
      [
       "**p95 response time up**",
       "The slowest items are getting slower",
       "Capacity: too much load, a slow dependency, or long queues"
      ],
      [
       "**Rate-limit errors**",
       "Calls to the model are being refused",
       "You're hitting a provider quota; items stall or fall to the default action"
      ],
      [
       "**Unrecognised language or script up**",
       "More content the model can't identify",
       "A new community, mixed-language posts or a new script: the model is out of its depth"
      ]
     ],
     "head": [
      "Signal",
      "What it means",
      "What it usually points to"
     ]
    },
    {
     "type": "p",
     "text": "Why compare with **the same hour last week**? Traffic has daily and weekly rhythms. Comparing 9 p.m. Saturday with 9 p.m. last Saturday removes the normal pattern, so what's left is the real change."
    },
    {
     "type": "h",
     "text": "Reading p50 and p95 side by side"
    },
    {
     "type": "p",
     "text": "Always look at p50 and p95 together. If p95 rises while p50 stays flat, **the gap is widening**: most items are fine but a growing tail is stuck. That's often the first sign of a capacity problem or rate limiting, before anything else on the dashboard turns amber."
    },
    {
     "type": "h",
     "text": "Spotting drift early"
    },
    {
     "type": "p",
     "text": "**Drift** means the content the model sees has moved away from what it was trained on, or the meaning of that content has changed. Common causes in a surge:"
    },
    {
     "type": "table",
     "rows": [
      [
       "New event or topic",
       "Flag rate and disagreement rise together on posts about one story"
      ],
      [
       "New slang or coded words",
       "Disagreement and appeal overturns rise; misses found in spot-checks"
      ],
      [
       "New generator",
       "Detector scores shift for one type of media (e.g. audio) while others are steady"
      ],
      [
       "New language or script mix",
       "Unrecognised-language share rises; disagreement highest in one market"
      ],
      [
       "Upstream change",
       "Sudden step change right after a release or configuration change, across all topics"
      ]
     ],
     "head": [
      "Likely cause",
      "Typical pattern on the dashboard"
     ]
    },
    {
     "type": "p",
     "text": "*Worked example (illustrative).* At 21:00, disagreement on spot-checks jumps from 6% to 13% (amber). Flag rate is +25%. p95 is normal. The extra disagreement is concentrated in posts mentioning a newly coined nickname for a candidate. **Likely cause: new slang.** The model doesn't know the nickname, so it misjudges posts that use it."
    },
    {
     "type": "h",
     "text": "Writing it in the decision log"
    },
    {
     "type": "code",
     "text": "21:05 · Signal: model-human disagreement 13% (amber), concentrated in posts using a new nickname for Candidate X · Likely cause: new slang · Action: incident lead moves to L1; language lead to add the term to reviewer guidance · Owner: [name] · Review at 21:35."
    },
    {
     "type": "kc",
     "no": "5.3",
     "questions": [
      {
       "q": "The flag rate is up 45% on the same hour last week. Which colour is that, and what do you check next?",
       "a": "Amber (between +30% and +60%). Check spot-check disagreement to tell a real surge in harmful posts from the model over-flagging."
      },
      {
       "q": "p50 is flat but p95 has doubled. What is that telling you?",
       "a": "A growing tail of slow items, usually a capacity problem or rate limiting."
      },
      {
       "q": "Appeal overturns are 2.1x normal. What does that suggest?",
       "a": "Red. Wrongful flags are rising, often on new slang, satire or news content."
      },
      {
       "q": "Disagreement rises only on Tagalog–English mixed posts. What's the likely cause?",
       "a": "A new language or script mix: the model struggles with mixed Tagalog–English posts."
      }
     ]
    }
   ]
  },
  {
   "no": "5.4",
   "title": "Fallback levels and incident roles",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "The five fallback levels"
    },
    {
     "type": "p",
     "text": "A fallback plan is agreed **in advance**, so nobody has to invent one under pressure. Each level gives up some automation in exchange for safety."
    },
    {
     "type": "table",
     "rows": [
      [
       "L0 Normal",
       "Automation at standard settings; 2% of decisions spot-checked by humans",
       "Default"
      ],
      [
       "L1 Elevated",
       "Stricter automation; 5% spot-checked; human-only content strictly enforced",
       "Incident declared, or any signal at amber"
      ],
      [
       "L2 Degraded",
       "Switch to a lighter, faster model for triage only; no automatic removals; label or reduce reach instead",
       "p95 response time past SLA, rate limits hit, or cost past budget"
      ],
      [
       "L3 Human-first",
       "Affected content goes straight to human review",
       "Disagreement over 15% for 30 minutes, or appeal overturns double"
      ],
      [
       "L4 Contain",
       "Friction on sharing unverified posts; legal and communications brought in",
       "Risk of real-world harm at scale"
      ]
     ],
     "head": [
      "Level",
      "What changes",
      "Switch when"
     ]
    },
    {
     "type": "p",
     "text": "**Two working rules** (check them against your own playbook):"
    },
    {
     "type": "ul",
     "items": [
      "**If several triggers fire at once, go to the highest level any of them calls for.**",
      "**Step back down only when signals have been back to normal for an agreed period**, and log it like any other decision."
     ]
    },
    {
     "type": "h",
     "text": "Lighter-model switching (L2)"
    },
    {
     "type": "p",
     "text": "When the main model is slow, rate-limited or over budget, a **smaller, faster model** keeps queues moving and cuts cost. This idea is well studied: research such as Stanford's FrugalGPT shows that sending most items to cheaper models, and only the hard ones to the expensive model, can cut costs sharply."
    },
    {
     "type": "p",
     "text": "But a lighter model is **weaker on nuance and local language**. So at L2:"
    },
    {
     "type": "ul",
     "items": [
      "its output **routes and prioritises** items,",
      "it **never removes content on its own**,",
      "labelling or reducing reach replaces automatic removal."
     ]
    },
    {
     "type": "h",
     "text": "Who does what in an incident"
    },
    {
     "type": "table",
     "rows": [
      [
       "Incident lead",
       "Declares the incident, sets the fallback level, keeps the decision log"
      ],
      [
       "Forensics lead",
       "Verifies the key items and sets their evidence level (Module 3)"
      ],
      [
       "Language lead",
       "Native review and local context for each affected market (Module 4)"
      ],
      [
       "Policy and legal",
       "Applies regional rules and approves high-risk actions"
      ],
      [
       "Communications",
       "Internal updates and any public statement"
      ]
     ],
     "head": [
      "Incident role",
      "Responsible for"
     ]
    },
    {
     "type": "ul",
     "items": [
      "**Only the incident lead changes the fallback level.** Others recommend; the lead decides and logs it. This mirrors long-standing incident-management practice, such as Google's, where one incident commander keeps a clear line of command."
     ]
    },
    {
     "type": "h",
     "text": "The incident communication tree"
    },
    {
     "type": "p",
     "text": "The communication tree sets out **who tells whom, and in what order**. One role, communications, owns all updates, so people hear one consistent story. Google's incident model works the same way: a communications lead gives regular updates and is the single point of contact."
    },
    {
     "type": "table",
     "rows": [
      [
       "**1**",
       "Whoever spots the signal",
       "Incident lead",
       "What they saw, when, and a link to the dashboard"
      ],
      [
       "**2**",
       "Incident lead",
       "Forensics lead, language lead, policy and legal",
       "Incident declared, current level, what's needed from each"
      ],
      [
       "**3**",
       "Forensics and language leads",
       "Incident lead",
       "Evidence levels and local context"
      ],
      [
       "**4**",
       "Policy and legal",
       "Incident lead",
       "Approval or refusal of high-risk actions"
      ],
      [
       "**5**",
       "Communications",
       "Internal stakeholders (leadership, support teams, partner teams)",
       "Regular updates: level, what changed, time of next update"
      ],
      [
       "**6**",
       "Communications, only after policy and legal approve",
       "The public (statement or help-centre note)",
       "Only facts the incident lead has confirmed"
      ]
     ],
     "head": [
      "Step",
      "Who",
      "Tells whom",
      "What"
     ]
    },
    {
     "type": "p",
     "text": "**Three rules:**"
    },
    {
     "type": "ul",
     "items": [
      "**One channel and one decision log.** Side conversations lose decisions.",
      "**Updates on a fixed rhythm agreed in advance** (for example, every 30 minutes from L2 upwards), even if nothing has changed.",
      "**Nothing goes public without policy and legal.**"
     ]
    },
    {
     "type": "h",
     "text": "Worked examples: picking the level from a snapshot"
    },
    {
     "type": "p",
     "text": "*Illustrative training cases.*"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Flag rate +35%; disagreement 8%; p95 at 70% of SLA**",
       "**L1**",
       "One signal at amber (flag rate)"
      ],
      [
       "**p95 above SLA; rate-limit errors on 2% of calls**",
       "**L2**",
       "p95 past SLA and rate limits hit"
      ],
      [
       "**Disagreement 16% for the last 40 minutes**",
       "**L3**",
       "Over 15% for more than 30 minutes"
      ],
      [
       "**Appeal overturns 2.2x normal; everything else amber**",
       "**L3**",
       "Appeal overturns have doubled"
      ],
      [
       "**Fake video of a candidate spreading fast with calls to gather at a polling station**",
       "**L4**",
       "Risk of real-world harm at scale"
      ]
     ],
     "head": [
      "Snapshot",
      "Level",
      "Why"
     ]
    },
    {
     "type": "kc",
     "no": "5.4",
     "questions": [
      {
       "q": "Who is allowed to change the fallback level?",
       "a": "Only the incident lead."
      },
      {
       "q": "At L2, what is the lighter model allowed to do, and what is it never allowed to do?",
       "a": "It may route and prioritise items. It never removes content on its own."
      },
      {
       "q": "p95 is above SLA **and** disagreement has been 17% for 35 minutes. Which level?",
       "a": "**L3.** p95 past SLA calls for L2, but disagreement over 15% for 30 minutes calls for L3, and you go to the highest."
      },
      {
       "q": "Which role verifies key items and sets their evidence level?",
       "a": "The forensics lead."
      }
     ]
    }
   ]
  },
  {
   "no": "5.5",
   "title": "Hands-on lab worksheet: election-night tabletop",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "Your team takes the roles from 5.4 and works through a replayed dashboard. A new development arrives every 10 minutes:"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "A suspected candidate deepfake starts to spread.",
      "Volume triples, p95 response time climbs and rate-limit errors appear.",
      "Model-human disagreement reaches 12%.",
      "A cloned-voice robocall is reported.",
      "Disagreement passes 15%."
     ]
    },
    {
     "type": "p",
     "text": "At each step, decide the fallback level, who acts, and what goes in the decision log."
    },
    {
     "type": "callout",
     "text": "**Why a cloned-voice robocall?** It has happened. In January 2024, AI-generated robocalls imitating President Biden's voice urged New Hampshire voters to skip the state's primary. In February 2024, the US Federal Communications Commission ruled that AI-generated voices in robocalls count as \"artificial\" voices under existing law, making such calls illegal."
    },
    {
     "type": "h",
     "text": "Team roles"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Incident lead**",
       ""
      ],
      [
       "**Forensics lead**",
       ""
      ],
      [
       "**Language lead**",
       ""
      ],
      [
       "**Policy and legal**",
       ""
      ],
      [
       "**Communications**",
       ""
      ]
     ],
     "head": [
      "Role",
      "Name"
     ]
    },
    {
     "type": "h",
     "text": "Step-by-step sheet"
    },
    {
     "type": "table",
     "rows": [
      [
       "**1. Candidate deepfake spreading**",
       "",
       "",
       "",
       ""
      ],
      [
       "**2. Volume 3x, p95 up, rate-limit errors**",
       "",
       "",
       "",
       ""
      ],
      [
       "**3. Disagreement 12%**",
       "",
       "",
       "",
       ""
      ],
      [
       "**4. Cloned-voice robocall reported**",
       "",
       "",
       "",
       ""
      ],
      [
       "**5. Disagreement over 15%**",
       "",
       "",
       "",
       ""
      ]
     ],
     "head": [
      "Development",
      "Signals you see",
      "Fallback level",
      "Who acts, and on what",
      "Log entry written?"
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
     "text": "Surge cost estimate"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Items per hour**",
       ""
      ],
      [
       "**Model cost per item**",
       ""
      ],
      [
       "**Share sent to human review**",
       ""
      ],
      [
       "**Minutes per review**",
       ""
      ],
      [
       "**Cost per reviewer hour**",
       ""
      ],
      [
       "Total cost per hour",
       ""
      ],
      [
       "Reviewers needed on shift",
       ""
      ]
     ],
     "head": [
      "Input",
      "Your number"
     ]
    },
    {
     "type": "h",
     "text": "Questions to ask at every step"
    },
    {
     "type": "ul",
     "items": [
      "Has the **incident lead** set the level, and is it logged?",
      "Are we at the **highest level any trigger calls for**?",
      "At L2, is the lighter model only **routing and prioritising**?",
      "Has **policy and legal** approved any high-risk action, such as friction on sharing?"
     ]
    }
   ]
  },
  {
   "no": "5.6",
   "title": "Assessment and post-incident review",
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
       "**Cost calculation**",
       "Estimate hourly cost and reviewer demand for a surge",
       "Within ±10%"
      ],
      [
       "**Dashboard snapshots**",
       "Pick the fallback level for 8 snapshots",
       "7 of 8"
      ],
      [
       "**Drift cases**",
       "Name the likely cause in 5 cases",
       "4 of 5"
      ],
      [
       "**Decision log**",
       "Your log from the tabletop",
       "Rated complete"
      ]
     ],
     "head": [
      "Part",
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
      "Practise the six-step cost method in 5.1 with your own team's numbers.",
      "Learn the trigger column of the fallback table, and the rule \"highest level any trigger calls for\".",
      "Match each drift pattern in 5.3 to its likely cause."
     ]
    },
    {
     "type": "h",
     "text": "The post-incident review"
    },
    {
     "type": "p",
     "text": "After the tabletop, write a short review. Keep it **blameless**: focus on what happened and how the system and process can improve, not on who to blame. People report problems honestly only when they won't be punished for it."
    },
    {
     "type": "table",
     "rows": [
      [
       "What happened",
       ""
      ]
     ],
     "head": [
      "Section",
      "What to write"
     ]
    },
    {
     "type": "p",
     "text": "A short timeline, using your decision log"
    },
    {
     "type": "table",
     "rows": [
      [
       "What worked"
      ]
     ],
     "head": null
    },
    {
     "type": "p",
     "text": "Decisions and tools that helped"
    },
    {
     "type": "table",
     "rows": [
      [
       "What to change"
      ]
     ],
     "head": null
    },
    {
     "type": "p",
     "text": "Up to three concrete improvements"
    },
    {
     "type": "table",
     "rows": [
      [
       "Owners and dates"
      ]
     ],
     "head": null
    },
    {
     "type": "p",
     "text": "Who will make each change, and by when"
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
     "**p50**",
     "Typical response time: half of requests are faster"
    ],
    [
     "**p95**",
     "The time 95% of requests beat; describes the slowest 5%"
    ],
    [
     "**SLA**",
     "The response time the service has promised"
    ],
    [
     "**Rate limit**",
     "A provider's cap on requests or tokens per minute"
    ],
    [
     "**Drift**",
     "Content has moved away from what the model learned"
    ],
    [
     "**Default action**",
     "What the system does with an item when it can't decide in time"
    ],
    [
     "**L0–L4**",
     "Normal, Elevated, Degraded, Human-first, Contain"
    ],
    [
     "**Decision log**",
     "Time, what was seen, decision, level, who decided, owner, review time"
    ]
   ],
   "head": [
    "Term",
    "Plain meaning"
   ]
  },
  {
   "type": "h",
   "text": "Key takeaways"
  },
  {
   "type": "ul",
   "items": [
    "In a surge, AI gets **slower, costlier and less accurate** together. Plan for all three.",
    "**p95 is the early warning.** Averages hide the slow tail.",
    "**Costs follow human review.** Estimate both cost and reviewer numbers before the surge.",
    "**Use the pre-agreed fallback levels**, go to the highest level any trigger calls for, and let **only the incident lead** change the level.",
    "A **lighter model routes and prioritises; it never removes content on its own.**",
    "**Log every decision**, and review blamelessly afterwards."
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
     "**\"Average response time tells us if we're OK.\"**",
     "Averages hide the slowest items. Watch p95."
    ],
    [
     "**\"We're under our requests-per-minute limit, so we can't be rate-limited.\"**",
     "Token limits are separate. You can hit one while under the other."
    ],
    [
     "**\"If the model is slow, items just wait.\"**",
     "Timed-out items often fall to a default action, applied at huge scale."
    ],
    [
     "**\"A cheaper model can take over removals during a surge.\"**",
     "It's weaker on nuance and local language. It routes; it never removes on its own."
    ],
    [
     "**\"Anyone who sees red should raise the level.\"**",
     "Everyone recommends; only the incident lead decides and logs it."
    ],
    [
     "**\"Slovakia proved a deepfake can swing an election.\"**",
     "Researchers dispute that. The clear lesson is about timing and readiness."
    ],
    [
     "**\"A post-incident review is about finding who got it wrong.\"**",
     "Reviews are blameless; they fix the system and process."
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
     "text": "Every factual claim in this workbook was checked against at least two sources. Primary sources (official documentation, peer-reviewed research, fact-checkers and regulators) came first. Every number in the worked examples was recalculated in code."
    },
    {
     "type": "table",
     "rows": [
      [
       "**Slovakia: fake audio of Šimečka and journalist Tódová discussing vote- rigging, shared by thousands on 28 Sept 2023; experts found anomalies and unnatural voices; no tool can detect AI content with complete certainty**",
       "AFP Fact Check (Slovak), published 28 Sept 2023, read in browser",
       "International Press Institute; ANSA; CEDMO"
      ],
      [
       "**Election held on 30 September 2023; the clip appeared two days before**",
       "AFP Fact Check (Slovak), read in browser",
       "Coalition For Women In Journalism; Bloomberg via BNN (29 Sept 2023, \"this weekend\")"
      ],
      [
       "**Spread on Facebook, Telegram, TikTok and chain emails**",
       "International Press Institute",
       "VSquare / ICJK; CEDMO"
      ],
      [
       "**Posted during the 48-hour moratorium; Meta's manipulated-media rule covered only video, not audio**",
       "WIRED, Meaker (Oct 2023), read in browser",
       "Coalition For Women In Journalism; HKS Misinformation Review (silence period)"
      ],
      [
       "**Beer-price fake called a hoax on 27 Sept; Meta's Slovak fact-checking partner (Demagog) had never fact- checked AI audio before; clips labelled and down-ranked**",
       "WIRED, read in browser",
       "AFP Fact Check (Slovak) (beer clip, 27 Sept; Demagog); ANSA"
      ],
      [
       "**Researchers caution against claiming the deepfake swung the election**",
       "De Nadal and Jančárik, HKS Misinformation Review (2024), read in browser",
       "Alan Turing Institute, written evidence to UK Parliament (no conclusive evidence AI changed 2024 results). Counter-view: Afifi, Cambridge Journal of Political Affairs (2025)"
      ],
      [
       "**Track latency with percentiles, not averages; the tail matters at scale**",
       "Google SRE book, ch. 6: Monitoring Distributed Systems",
       "Google SRE book, ch. 4: Service Level Objectives; Dean and Barroso, \"The Tail at Scale\", CACM 2013"
      ],
      [
       "**Rate limits are measured in requests and tokens per minute, separately; over-limit calls return error 429**",
       "OpenAI API documentation: rate limits",
       "OpenAI Help: troubleshooting 429 errors (read in browser); OpenAI Cookbook: handling rate limits"
      ],
      [
       "**Retries can amplify load into cascading failures; degrade gracefully and shed load**",
       "Google SRE book, Appendix B: best practices for production services",
       "Google SRE book, ch. 22: Addressing Cascading Failures"
      ],
      [
       "**One incident lead keeps a clear line of command; defined roles; keep a working record**",
       "Google SRE book, ch. 14: Managing Incidents",
       "SRE Workbook, ch. 9: Incident Response"
      ],
      [
       "**A communications lead gives regular updates and is the single point of contact**",
       "Google Incident Management Guide",
       "SRE Workbook, ch. 9: Incident Response"
      ],
      [
       "**Post-incident reviews should be blameless**",
       "Google SRE book, ch. 15: Postmortem Culture",
       "SRE Workbook, ch. 10: Postmortem Culture"
      ],
      [
       "**Drift: the relationship between inputs and outcomes, or the inputs themselves, change over time**",
       "Gama et al., \"A Survey on Concept Drift Adaptation\", ACM Computing Surveys (2014)",
       "Google Cloud: Model Monitoring overview (drift and skew), read in browser"
      ],
      [
       "**Sending most items to cheaper models and only hard ones to expensive models can cut cost sharply**",
       "Chen, Zaharia and Zou, FrugalGPT, arXiv 2305.05176",
       "DeepLearning.AI, The Batch"
      ],
      [
       "**Biden voice-clone robocalls before the New Hampshire primary (Jan 2024); FCC ruling that AI voices in robocalls are illegal (Feb 2024)**",
       "NPR",
       "AP via PBS NewsHour; Harvard JOLT Digest"
      ],
      [
       "**Surge cost: 3x volume, about 7x cost; signal thresholds; fallback levels; incident roles**",
       "Programme outline, 5.1, 5.3 and 5.4 (internal)",
       "Cost example recalculated in code: $1,200 to $8,100 per hour (6.75x); reviewers about 42 to about 313"
      ],
      [
       "**Cost, latency, snapshot and drift examples; communication tree steps**",
       "Illustrative training material",
       "All figures recalculated in code"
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
     "text": "Outcomes, lesson structure, thresholds, fallback levels, roles, the tabletop script and pass marks follow the client-approved programme outline."
    }
   ]
  }
 ]
};
