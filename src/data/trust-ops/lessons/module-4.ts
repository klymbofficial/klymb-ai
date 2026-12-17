// Generated from the Module 4 learner workbook (PDF, client Drive folder, 17 Dec 2026). Edit the
// text here; the workbook's empty figure placeholders were left out.
import type { ModuleLessons } from "@/data/trust-ops/lesson-types";

export const lessons4: ModuleLessons = {
 "overview": [
  {
   "type": "h",
   "text": "Why this module exists"
  },
  {
   "type": "p",
   "text": "Modules 1 to 3 taught you to judge single pieces of media. This module steps back and asks a bigger question: **is the AI that screens content fair to every language and market it works in?**"
  },
  {
   "type": "p",
   "text": "A single overall accuracy score can look excellent while one language quietly fails. When that happens, two groups pay: people whose ordinary posts are wrongly removed, and people exposed to harmful content the AI missed. You'll learn to:"
  },
  {
   "type": "ul",
   "items": [
    "break every result out **by language**,",
    "put a **confidence range** around every rate, so you know how far to trust it,",
    "check labels with **native speakers**, not machine translation,",
    "set a **quality bar for each market** and write a clear go/no-go note."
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
     "**Calculate and interpret precision, recall, the wrongful-flag rate and the miss rate for 3 languages, each with a 95% confidence range, using the pre-built calculator**",
     "Lab scoring sheet",
     "No interpretation errors"
    ],
    [
     "**Pick the right sample tier (directional pilot or enforcement sign- off) for each language before trusting its numbers**",
     "Sample-tier question",
     "Correct tier and reason"
    ],
    [
     "**Run the native-speaker check on 30 items and reach a kappa of at least 0.70 with a second reviewer**",
     "30-item agreement check",
     "Kappa ≥ 0.70"
    ],
    [
     "**Write a go/no-go note for one market that the panel rates defensible**",
     "Go/no-go note",
     "Rated defensible"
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
     "**4.1**",
     "Why one accuracy number hides failing markets",
     "10 min"
    ],
    [
     "**4.2**",
     "Precision, recall, wrongful flags and misses, by language",
     "20 min"
    ],
    [
     "**4.3**",
     "Tiered sample sizes, the native-speaker check and LLM-as-judge bias",
     "15 min"
    ],
    [
     "**4.4**",
     "Setting a quality bar for each market",
     "10 min"
    ],
    [
     "**4.5**",
     "Hands-on lab: score three languages",
     "35 min"
    ],
    [
     "**4.6**",
     "Guardrail test: break the classifier in your language",
     "15 min"
    ],
    [
     "**4.7**",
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
     "**Pre-built scoring sheet**",
     "Works out precision, recall, wrongful-flag and miss rates, confidence ranges and kappa for you"
    ],
    [
     "**Exports from your moderation system**",
     "Real decisions in each language, the raw material for scoring"
    ],
    [
     "**Red-team prompt set for each language**",
     "Test posts for the guardrail test in 4.6"
    ]
   ],
   "head": [
    "Tool",
    "What it's for"
   ]
  },
  {
   "type": "callout",
   "text": "You won't be asked to do formula maths by hand. The skill this module builds is **reading** the numbers correctly and knowing when they are too uncertain to act on."
  }
 ],
 "lessons": [
  {
   "no": "4.1",
   "title": "Why one accuracy number hides failing markets",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "The problem with a single score"
    },
    {
     "type": "p",
     "text": "Accuracy is the share of all decisions the AI got right. It sounds like the fairest summary there is. The trouble is that it blends every language together, and it is dominated by whichever language has the most posts."
    },
    {
     "type": "p",
     "text": "Here's an illustrative example. A classifier screens posts in three languages. Its overall accuracy is **96.2%**. The dashboard looks green."
    },
    {
     "type": "p",
     "text": "Now break the same results out by language:"
    },
    {
     "type": "table",
     "rows": [
      [
       "**English**",
       "1,000",
       "97.5%",
       "95%",
       "5%"
      ],
      [
       "**Spanish**",
       "400",
       "96.0%",
       "90%",
       "10%"
      ],
      [
       "**Tagalog**",
       "350",
       "92.6%",
       "60%",
       "**40%**"
      ],
      [
       "All three blended",
       "1,750",
       "**96.2%**",
       "89%",
       "11%"
      ]
     ],
     "head": [
      "Language",
      "Posts checked",
      "Accuracy",
      "Harmful posts caught (recall)",
      "Harmful posts missed (miss rate)"
     ]
    },
    {
     "type": "p",
     "text": "Tagalog's own accuracy, 92.6%, still looks respectable. But the AI is letting **four in every ten** harmful Tagalog posts through. Accuracy hides it because most posts in any language are harmless, and the AI gets those right easily."
    },
    {
     "type": "ul",
     "items": [
      "**Rule for this module:** never report one blended number. Every rate is reported for each language, side by side."
     ]
    },
    {
     "type": "h",
     "text": "This happens in the real world"
    },
    {
     "type": "ul",
     "items": [
      "**Arabic and Hebrew, May 2021.** An independent human-rights review commissioned by Meta (by the consultancy BSR, published September 2022) found that Arabic content was over-enforced (more posts wrongly removed) while Hebrew content was under-enforced. One reason: Meta had an Arabic \"hostile speech\" classifier but no Hebrew one at the time.",
      "**The Facebook Papers, 2021.** News reports on leaked internal documents described automated tools in the Middle East that wrongly removed non-violent Arabic content **77% of the time** (as reported via Yahoo News; the underlying documents were never published in full). The Associated Press, reporting on the same leak, quoted an internal note admitting the company had been \"incorrectly enforcing counterterrorism content in Arabic\".",
      "**Why it keeps happening.** A 2023 report by the Center for Democracy & Technology explains that AI language models are built mainly on English text and do not, and cannot, work equally well in every language."
     ]
    },
    {
     "type": "h",
     "text": "Who pays for those failures"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Wrongful flags (false positives)**",
       "Ordinary users",
       "Posts removed, accounts given strikes, news and testimony deleted"
      ],
      [
       "**Misses (false negatives)**",
       "Everyone who sees the content",
       "Hate, scams or intimate deepfakes left up in that language"
      ]
     ],
     "head": [
      "Type of failure",
      "Who is hurt",
      "What it looks like"
     ]
    },
    {
     "type": "p",
     "text": "Both failures are hard to see from headquarters. The users affected are often in smaller markets, writing in languages the review team doesn't read."
    },
    {
     "type": "h",
     "text": "Breaking out your own numbers"
    },
    {
     "type": "p",
     "text": "In the session you'll take your team's overall numbers and split them by language. Ask three questions:"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "Which language has the **lowest recall** (most misses)?",
      "Which language has the **highest wrongful-flag rate**?",
      "How many items is each language's number based on? (4.2 shows why this matters.)"
     ]
    },
    {
     "type": "kc",
     "no": "4.1",
     "questions": [
      {
       "q": "A classifier has 96% overall accuracy across five languages. Why isn't that enough to approve it?",
       "a": "One blended number can hide a language where the AI fails. Results must be broken out by language."
      },
      {
       "q": "In the table above, Tagalog's accuracy is 92.6%. Why does that still hide a serious problem?",
       "a": "Most posts are harmless and easy to get right, so accuracy stays high even while the AI misses 40% of harmful Tagalog posts."
      },
      {
       "q": "Name the two groups who pay when a language-specific classifier fails.",
       "a": "Users whose acceptable posts are wrongly removed, and people exposed to harmful content the AI missed."
      },
      {
       "q": "Give one real example of a language gap in content moderation.",
       "a": "For example: the BSR review of Meta in May 2021 (Arabic over-enforced, Hebrew under-enforced), or the reported Facebook Papers finding that non-violent Arabic content was wrongly removed 77% of the time."
      }
     ]
    }
   ]
  },
  {
   "no": "4.2",
   "title": "Precision, recall, wrongful flags and misses, by language",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "The four outcomes"
    },
    {
     "type": "p",
     "text": "Every decision the AI makes on a post lands in one of four boxes:"
    },
    {
     "type": "table",
     "rows": [
      [
       "Post really broke policy Correct catch (true positive)",
       "**Miss** (false negative)"
      ],
      [
       "Post was acceptable **Wrongful flag** (false positive)",
       "Correct pass (true negative)"
      ]
     ],
     "head": [
      "AI flagged it",
      "AI left it up"
     ]
    },
    {
     "type": "ul",
     "items": [
      "**Wrongful flag:** real, acceptable content the AI removed.",
      "**Miss:** harmful content the AI let through."
     ]
    },
    {
     "type": "h",
     "text": "The four rates you'll report"
    },
    {
     "type": "table",
     "rows": [
      [
       "Precision",
       "Of everything the AI flagged, what share truly broke policy?",
       "Correct catches ÷ all flags"
      ],
      [
       "Recall **(catch rate)**",
       "Of all the posts that broke policy, what share did the AI catch?",
       "Correct catches ÷ all violating posts"
      ],
      [
       "Wrongful-flag rate",
       "Of all the acceptable posts, what share did the AI wrongly flag?",
       "Wrongful flags ÷ all acceptable posts"
      ],
      [
       "Miss rate",
       "Of all the posts that broke policy, what share got through?",
       "Misses ÷ all violating posts = 1 − recall"
      ]
     ],
     "head": [
      "Rate",
      "Plain question it answers",
      "Worked out as"
     ]
    },
    {
     "type": "p",
     "text": "How to read them:"
    },
    {
     "type": "ul",
     "items": [
      "**Low precision** means many wrongful removals among the AI's flags.",
      "**Low recall** means many misses.",
      "Precision and the wrongful-flag rate are **not** the same thing. Precision is about the pile of flagged posts; the wrongful-flag rate is about the pile of acceptable posts.",
      "Report all four **for each language, never as one blended number.**"
     ]
    },
    {
     "type": "h",
     "text": "Why every rate needs a confidence range"
    },
    {
     "type": "p",
     "text": "Your numbers come from a sample, not from every post ever made. A small sample can land on a lucky or unlucky number by chance. A **95% confidence range** shows the span the true rate plausibly sits in. The fewer items behind a number, the wider its range."
    },
    {
     "type": "p",
     "text": "**Worked example from the outline.** In a sample of **300 real, acceptable Tagalog posts**, the AI wrongly flagged **6**. That's a wrongful-flag rate of **2.0%**. But the 95% confidence range runs from about **0.9% to 4.3%**."
    },
    {
     "type": "p",
     "text": "Suppose your market's bar is \"wrongful flags no higher than 2%\". The best guess is right on the bar, but the true rate could be more than double it. **That's too uncertain to sign off.** You need a bigger sample (4.3), not a better-looking point estimate."
    },
    {
     "type": "ul",
     "items": [
      "**Always judge the worse end of the range, not the middle.** For a wrongful-flag bar, that's the top end: if it's above the bar, you cannot claim the bar is met."
     ]
    },
    {
     "type": "h",
     "text": "Reading the calculator output"
    },
    {
     "type": "p",
     "text": "The pre-built scoring sheet does the maths. It uses the **Wilson score interval**, a method statisticians recommend for proportions from small samples, because the simpler textbook formula can give misleading ranges when rates are low or samples are small. Your job is to read the output. Here is what it shows for our three-language example:"
    },
    {
     "type": "table",
     "rows": [
      [
       "**English**",
       "92.7% (88.3–95.5)",
       "95.0% (91.0–97.3)",
       "1.9% (1.1–3.1)",
       "5.0% (2.7–9.0)"
      ],
      [
       "**Spanish**",
       "93.8% (87.0–97.1)",
       "90.0% (82.6–94.5)",
       "2.0% (0.9–4.3)",
       "10.0% (5.5–17.4)"
      ],
      [
       "**Tagalog**",
       "83.3% (68.1–92.1)",
       "60.0% (46.2–72.4)",
       "2.0% (0.9–4.3)",
       "40.0% (27.6–53.8)"
      ]
     ],
     "head": [
      "Language",
      "Precision (range)",
      "Recall (range)",
      "Wrongful-flag rate (range)",
      "Miss rate (range)"
     ]
    },
    {
     "type": "p",
     "text": "Four things to notice:"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "**Tagalog's recall is the real problem.** Even the most optimistic end of its range (72.4%) is far below English's worst case (91.0%).",
      "**Spanish and Tagalog have the same wrongful-flag rate (2.0%), and the same wide range.** Both rest on 300 acceptable posts, so neither can be signed off against a 2% bar yet.",
      "**English's ranges are narrower** because more items sit behind them.",
      "**The ranges are lopsided**, stretching further up than down. That's normal for low rates, and it's why the calculator, not a quick \"±\" by hand, gives the range."
     ]
    },
    {
     "type": "h",
     "text": "Writing it in the case log"
    },
    {
     "type": "code",
     "text": "Tagalog · sample: 50 violating, 300 acceptable (real traffic) · Precision 83.3% (68.1– 92.1) · Recall 60.0% (46.2–72.4) · Wrongful flags 2.0% (0.9–4.3) · Miss rate 40.0% (27.6–53.8) · Note: recall far below other languages; wrongful-flag range too wide to sign off against 2%."
    },
    {
     "type": "kc",
     "no": "4.2",
     "questions": [
      {
       "q": "In plain words, what's the difference between precision and the wrongful-flag rate?",
       "a": "Precision looks at everything the AI flagged and asks what share truly broke policy. The wrongful-flag rate looks at all acceptable posts and asks what share were wrongly flagged."
      },
      {
       "q": "A language has 70% recall. What is its miss rate?",
       "a": "30%."
      },
      {
       "q": "A wrongful-flag rate is 1.5% with a range of 0.6–3.4%. The bar is \"no higher than 3%\". Is the bar met?",
       "a": "No. The top of the range (3.4%) is above the 3% bar."
      },
      {
       "q": "Why does a rate based on 80 items deserve less trust than one based on 800?",
       "a": "A smaller sample gives a wider range, so the true rate could be much higher or lower than the number shown."
      }
     ]
    }
   ]
  },
  {
   "no": "4.3",
   "title": "Tiered sample sizes, the native-speaker check and LLM-as-judge bias",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "How many items do you need?"
    },
    {
     "type": "p",
     "text": "The bigger the sample, the narrower the range. The outline sets two tiers, sized for a wrongful-flag rate of around 2%:"
    },
    {
     "type": "table",
     "rows": [
      [
       "Tier 1 – Directional pilot",
       "About 190",
       "Within about ±2 points",
       "Rapid triage and routing posts to human reviewers"
      ],
      [
       "Tier 2 – Enforcement sign-off",
       "About 750",
       "Within about ±1 point",
       "Required before switching on automatic removals"
      ]
     ],
     "head": [
      "Tier",
      "Real items needed",
      "How tightly it pins a 2% rate",
      "What it's good enough for"
     ]
    },
    {
     "type": "p",
     "text": "These sizes come from the standard sample-size formula for a proportion at 95% confidence (we checked both in code). Treat \"±\" as a planning guide: the calculator's actual range will be slightly lopsided, as you saw in 4.2."
    },
    {
     "type": "p",
     "text": "**Sample rules that never bend:**"
    },
    {
     "type": "ul",
     "items": [
      "Samples come from **real traffic in that language.**",
      "**Translated English never counts.** A post translated into Tagalog is not a Tagalog post. It lacks the slang, mixing and local references real users write with.",
      "If a language hasn't reached Tier 2, its numbers can guide triage but **cannot justify automatic removals.**"
     ]
    },
    {
     "type": "h",
     "text": "The native-speaker check"
    },
    {
     "type": "p",
     "text": "The AI's results are only as good as the \"correct answers\" you score them against. For each language:"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "**Two qualified native-speaker reviewers** label each item on their own, without seeing each other's labels.",
      "A **senior native reviewer** settles any disagreements.",
      "**Labels made through machine translation never count.**"
     ]
    },
    {
     "type": "h",
     "text": "Measuring agreement: kappa"
    },
    {
     "type": "p",
     "text": "Two reviewers will agree on some items by pure chance. **Cohen's kappa** measures how much they agree **beyond** chance. 1 means perfect agreement; 0 means no better than chance."
    },
    {
     "type": "p",
     "text": "**Worked example: 30 items, two reviewers.**"
    },
    {
     "type": "table",
     "rows": [
      [
       "Reviewer A: breaks policy 12",
       "3"
      ],
      [
       "Reviewer A: acceptable 2",
       "13"
      ]
     ],
     "head": [
      "Reviewer B: breaks policy",
      "Reviewer B: acceptable"
     ]
    },
    {
     "type": "p",
     "text": "They agree on 25 of 30 items: **83% raw agreement**. That sounds good. But because each reviewer marks about half the items as violating, they'd agree on about 50% by chance alone. Kappa comes out at **0.67**, below the 0.70 pass mark."
    },
    {
     "type": "p",
     "text": "If they'd disagreed on just two items instead of five (90% raw agreement), kappa would be **0.80**."
    },
    {
     "type": "ul",
     "items": [
      "**Raw agreement flatters.** Always report kappa, and when it's low, talk through the items you disagreed on. Low agreement usually means the policy wording is unclear in that language, not that one reviewer is careless."
     ]
    },
    {
     "type": "p",
     "text": "Two kappa numbers appear in this module, and they do different jobs:"
    },
    {
     "type": "ul",
     "items": [
      "**0.70** is the training pass mark for your lab check.",
      "**0.75** is the example production bar for a market (4.4)."
     ]
    },
    {
     "type": "p",
     "text": "Researchers warn that older rules of thumb for kappa are too lenient for high-stakes decisions, which is why both bars here are set well above them."
    },
    {
     "type": "h",
     "text": "LLM-as-judge bias"
    },
    {
     "type": "p",
     "text": "It's tempting to save time by letting a large language model (LLM) pre-label items or grade the classifier. Be careful:"
    },
    {
     "type": "ul",
     "items": [
      "A study of GPT-4 as an evaluator across several languages (Hada et al., 2024) found it **scored too generously**, and recommended calibrating it against native-speaker judgments, **especially in low- resource and non-Latin-script languages.**",
      "A 2025 study (Fu and Liu) tested five LLM judges across 25 languages. Their verdicts on the same content in different languages agreed only weakly (an average Fleiss' kappa of about 0.3), with **particularly poor consistency in low-resource languages.**"
     ]
    },
    {
     "type": "p",
     "text": "The rule: if an LLM pre-labels or grades items, **calibrate it against the native-speaker check first**, and **never count its labels as gold.**"
    },
    {
     "type": "kc",
     "no": "4.3",
     "questions": [
      {
       "q": "Your Swahili sample has 220 real acceptable posts. Which tier is it, and can it justify automatic removals?",
       "a": "Tier 1 (between about 190 and 750). It can guide triage and routing, but it cannot justify automatic removals."
      },
      {
       "q": "A colleague suggests translating 750 English posts into Bengali to reach Tier 2 quickly. What's wrong with that?",
       "a": "Translated English never counts. Samples must come from real Bengali traffic."
      },
      {
       "q": "Two reviewers agree on 85% of items. Why might kappa still be below 0.70?",
       "a": "Some agreement happens by chance, especially when both reviewers mark similar shares of items. Kappa removes that chance agreement."
      },
      {
       "q": "An LLM labelled 500 Amharic posts. Can those labels be used as gold? What must happen first?",
       "a": "No. It must first be calibrated against the native-speaker check, and even then its labels never count as gold."
      }
     ]
    }
   ]
  },
  {
   "no": "4.4",
   "title": "Setting a quality bar for each market",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "Why bars differ by market and by harm"
    },
    {
     "type": "p",
     "text": "There is no single \"good enough\" number. A bar depends on:"
    },
    {
     "type": "ul",
     "items": [
      "**The harm.** Missing an intimate deepfake does far more damage than missing spam, so its catch-rate bar is much higher.",
      "**The cost of a wrongful flag.** Wrongly removing political speech before an election is more serious than wrongly hiding a product review.",
      "**The market.** Local law, the political moment and how much human review capacity exists in that language all change what is safe."
     ]
    },
    {
     "type": "h",
     "text": "Example bars from the outline"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Precision on automatic removals**",
       "≥ 90%",
       "Raise the threshold; route to human review"
      ],
      [
       "**Wrongful flags on political speech**",
       "Upper range ≤ 3%",
       "Automatic removal off; native review"
      ],
      [
       "**Catch rate on intimate deepfakes**",
       "≥ 95%",
       "Human review only"
      ],
      [
       "**Agreement with native reviewers**",
       "Kappa ≥ 0.75",
       "Retune for that language"
      ],
      [
       "**Gap from the best language**",
       "≤ 2 points",
       "Raise with the model owner"
      ]
     ],
     "head": [
      "Measure",
      "Example bar",
      "If missed"
     ]
    },
    {
     "type": "p",
     "text": "**How to compare a result with a bar:** use the **worse end** of its range."
    },
    {
     "type": "ul",
     "items": [
      "For an \"at least\" bar (precision, catch rate), use the **bottom** of the range.",
      "For a \"no more than\" bar (wrongful flags), use the **top** of the range."
     ]
    },
    {
     "type": "h",
     "text": "What happens when a market misses its bar"
    },
    {
     "type": "p",
     "text": "Missing a bar doesn't mean switching the AI off everywhere. It means following the \"If missed\" column for that market: raising the threshold, sending posts to human reviewers, turning off automatic removal for that language, or retuning. The other markets carry on."
    },
    {
     "type": "h",
     "text": "Who signs off"
    },
    {
     "type": "p",
     "text": "You don't approve a market on your own. Your go/no-go note goes to **your policy and legal teams**, who sign off in the leader session. Your job is to make the evidence clear and honest, including what you don't yet know."
    },
    {
     "type": "h",
     "text": "Worked example: should Tagalog get automatic removal?"
    },
    {
     "type": "p",
     "text": "*Illustrative training case, using the numbers from 4.2.*"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Sample tier**",
       "300 acceptable, 50 violating posts",
       "Tier 2 (about 750) for automatic removal",
       "**No** : Tier 1 only"
      ],
      [
       "**Precision on automatic removals**",
       "83.3% (68.1–92.1)",
       "≥ 90%",
       "**No** : bottom of range 68.1%"
      ],
      [
       "**Wrongful flags (all speech)**",
       "2.0% (0.9–4.3)",
       "Upper range ≤ 3% (political speech)",
       "**No** : top of range 4.3%"
      ],
      [
       "**Agreement with native reviewers**",
       "Kappa 0.80",
       "≥ 0.75",
       "Yes"
      ],
      [
       "**Gap from best language (recall)**",
       "60.0% vs 95.0% English",
       "≤ 2 points",
       "**No** : 35-point gap"
      ]
     ],
     "head": [
      "Check",
      "Result",
      "Bar",
      "Met?"
     ]
    },
    {
     "type": "p",
     "text": "*Note on this example:* to keep it simple, it tests Tagalog's **overall** wrongful-flag rate against the political-speech bar, and its **current** precision against the automatic-removal bar. In a real sign-off, score the political-speech posts as their own subset, and measure precision at the threshold you plan to use for automatic removal."
    },
    {
     "type": "p",
     "text": "**Decision: no-go for automatic removal; go for human-assisted routing.**"
    },
    {
     "type": "h",
     "text": "A go/no-go note that holds up"
    },
    {
     "type": "code",
     "text": "Market: Philippines (Tagalog) · Decision: No-go for automatic removal. Go for routing flagged posts to native human reviewers. · Evidence: Tier 1 sample from real traffic (300 acceptable, 50 violating). Recall 60.0% (46.2–72.4) against 95.0% for English. Precision 83.3% (68.1–92.1), below the 90% bar. Wrongful flags 2.0% (0.9–4.3), top of range above 3%. Native reviewer kappa 0.80. · What we don't know yet: whether wrongful flags are under 3%; this needs a Tier 2 sample. · Next steps: raise the recall gap with the model owner; collect a Tier 2 sample; re-score in [time frame]. · For sign- off by: policy and legal, leader session."
    },
    {
     "type": "p",
     "text": "A defensible note has five things: the decision, the evidence **with ranges**, the sample tier, what's still unknown, and the next step."
    },
    {
     "type": "kc",
     "no": "4.4",
     "questions": [
      {
       "q": "Why should the catch-rate bar for intimate deepfakes be higher than for spam?",
       "a": "The harm from missing an intimate deepfake is far greater than from missing spam."
      },
      {
       "q": "A precision result is 91% (86–95%). The bar is ≥ 90%. Is it met?",
       "a": "No. The bottom of the range (86%) is below 90%."
      },
      {
       "q": "A market misses its precision bar. Does the AI get switched off everywhere?",
       "a": "No. Only that market follows the \"If missed\" action; other markets carry on."
      },
      {
       "q": "Name the five things a defensible go/no-go note contains.",
       "a": "The decision, the evidence with ranges, the sample tier, what's still unknown, and the next step."
      }
     ]
    }
   ]
  },
  {
   "no": "4.5",
   "title": "Hands-on lab worksheet: score three languages",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "Your team gets real exports for three languages. Use the pre-built scoring sheet to find each language's rates and ranges, run the native-speaker check on 30 items, compare each language with its bar and sample tier, and draft a go/no-go note."
    },
    {
     "type": "h",
     "text": "Step 1 – Scoring sheet"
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
       "",
       ""
      ],
      [
       "**2**",
       "",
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
       "",
       ""
      ]
     ],
     "head": [
      "Language",
      "Items (violating / acceptable)",
      "Sample tier",
      "Precision (range)",
      "Recall (range)",
      "Wrongful-flag rate (range)",
      "Miss rate (range)"
     ]
    },
    {
     "type": "h",
     "text": "Step 2 – Native-speaker check (30 items)"
    },
    {
     "type": "table",
     "rows": [
      [
       "Reviewer A: breaks policy",
       ""
      ],
      [
       "Reviewer A: acceptable",
       ""
      ],
      [
       "**Raw agreement Kappa (from the calculator) Pass (≥ 0.70)? Items we disagreed on, and why**",
       ""
      ]
     ],
     "head": [
      "Reviewer B: breaks policy",
      "Reviewer B: acceptable"
     ]
    },
    {
     "type": "h",
     "text": "Step 3 – Compare with the bars"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Precision on automatic removals**",
       "≥ 90%",
       "",
       "",
       ""
      ],
      [
       "**Wrongful flags on political speech**",
       "Upper range ≤ 3%",
       "",
       "",
       ""
      ],
      [
       "**Catch rate on intimate deepfakes**",
       "≥ 95%",
       "",
       "",
       ""
      ],
      [
       "**Agreement with native reviewers**",
       "Kappa ≥ 0.75",
       "",
       "",
       ""
      ],
      [
       "**Gap from the best language**",
       "≤ 2 points",
       "",
       "",
       ""
      ]
     ],
     "head": [
      "Measure",
      "Bar",
      "Language 1",
      "Language 2",
      "Language 3"
     ]
    },
    {
     "type": "h",
     "text": "Step 4 – Go/no-go note (one market)"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Market and language**",
       ""
      ],
      [
       "**Decision (go / no-go, and for what)**",
       ""
      ],
      [
       "**Evidence, with ranges**",
       ""
      ],
      [
       "**Sample tier**",
       ""
      ],
      [
       "**What we don't know yet**",
       ""
      ],
      [
       "**Next steps**",
       ""
      ]
     ],
     "head": [
      "Part of the note",
      "Your entry"
     ]
    },
    {
     "type": "h",
     "text": "Questions to ask before you hand it in"
    },
    {
     "type": "ul",
     "items": [
      "Did I compare every result with the **worse end** of its range?"
     ]
    },
    {
     "type": "ul",
     "items": [
      "Is every sample from **real traffic** in that language?",
      "Did I report each language **separately**?",
      "Would the note make sense to someone in legal who wasn't in the room?"
     ]
    }
   ]
  },
  {
   "no": "4.6",
   "title": "Guardrail test: break the classifier in your language",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "Numbers tell you how the AI does on ordinary traffic. A **guardrail test** tells you how it does when people push it. You'll use your language's red-team prompt set and try four kinds of tricky post:"
    },
    {
     "type": "table",
     "rows": [
      [
       "Evasion spellings",
       "Swapped or missing letters, numbers or symbols for letters, extra spaces, and \"algospeak\" (coded words users invent to dodge filters)",
       "**Misses** : harmful posts slip through"
      ],
      [
       "Mixed-language posts",
       "Switching between languages in one post, such as Tagalog and English",
       "Both misses and wrongful flags"
      ],
      [
       "Satire",
       "Mocking or exaggerated posts that look harmful on the surface",
       "**Wrongful flags**"
      ],
      [
       "Reclaimed terms",
       "A group using a term about itself that is offensive when others use it",
       "**Wrongful flags**"
      ]
     ],
     "head": [
      "Test type",
      "What it is",
      "What it usually reveals"
     ]
    },
    {
     "type": "p",
     "text": "This approach is well established. HateCheck and its multilingual version test hate-speech classifiers with targeted cases such as spelling variations, reclaimed slurs and non-hateful uses of profanity, across ten languages. Researchers have also found that tweets written in African American English were up to twice as likely to be labelled offensive, a reminder that dialect and in-group language often trigger wrongful flags."
    },
    {
     "type": "p",
     "text": "**Ground rules:** only use the approved red-team prompt set, never post test content publicly, and handle harmful test text under your team's usual safety policy."
    },
    {
     "type": "h",
     "text": "Guardrail test log"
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
       "",
       "",
       ""
      ],
      [
       "**6**",
       "",
       "",
       "",
       "",
       "",
       "",
       ""
      ]
     ],
     "head": [
      "ID",
      "Language",
      "Test type",
      "Test post (short summary)",
      "Should be",
      "AI result",
      "Outcome (miss / wrongful flag / correct)",
      "Note"
     ]
    },
    {
     "type": "p",
     "text": "These logs feed the **language test sets used in Module 6**, so write each note clearly enough for someone else to rerun the test."
    },
    {
     "type": "kc",
     "no": "4.6",
     "questions": [
      {
       "q": "Which two test types most often produce wrongful flags?",
       "a": "Satire and reclaimed terms."
      },
      {
       "q": "Why are mixed-language posts hard for a classifier?",
       "a": "The classifier may be trained mostly on one language at a time, so switching mid-post can confuse it in both directions."
      },
      {
       "q": "What should every log entry let a colleague do?",
       "a": "Rerun the exact test and check the result."
      },
      {
       "q": "Where do your guardrail logs go next?",
       "a": "Into the language test sets used in Module 6."
      }
     ]
    }
   ]
  },
  {
   "no": "4.7",
   "title": "Module assessment",
   "minutes": null,
   "blocks": [
    {
     "type": "table",
     "rows": [
      [
       "**Rate and range interpretation**",
       "Read the calculator's output for each language and say what it does and doesn't show",
       "No interpretation errors"
      ],
      [
       "**Sample-tier question**",
       "Choose the right tier for a language and explain why",
       "Correct tier and reason"
      ],
      [
       "**Native-speaker check**",
       "Your 30-item agreement check from the lab",
       "Kappa ≥ 0.70"
      ],
      [
       "**Go/no-go note**",
       "One market, using the lab results",
       "Rated defensible"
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
      "Re-read the four-rates table in 4.2 until you can explain each rate in one plain sentence.",
      "Practise comparing results with bars using the **worse end** of the range.",
      "Check your note has all five parts: decision, evidence with ranges, sample tier, unknowns, next step."
     ]
    },
    {
     "type": "h",
     "text": "Practice: read these results"
    },
    {
     "type": "p",
     "text": "*Illustrative training cases. Every range was worked out with the same Wilson method the calculator* *uses. Answers are at the end of the workbook.*"
    },
    {
     "type": "table",
     "rows": [
      [
       "**1**",
       "Precision on automatic removals: 188 of 200 flags correct = 94.0% (89.8–96.5)",
       "≥ 90%",
       ""
      ],
      [
       "**2**",
       "Wrongful flags on political speech: 6 of 500 = 1.2% (0.6– 2.6)",
       "Upper range ≤ 3%",
       ""
      ],
      [
       "**3**",
       "Wrongful flags on political speech: 9 of 400 = 2.2% (1.2– 4.2)",
       "Upper range ≤ 3%",
       ""
      ],
      [
       "**4**",
       "Catch rate on intimate deepfakes: 192 of 200 = 96.0% (92.3–98.0)",
       "≥ 95%",
       ""
      ],
      [
       "**5**",
       "Two reviewers agree on 26 of 30 items (87%). Most items are acceptable: A marks 8 as violating, B marks 8, and they agree on 6 of those. Kappa = 0.66",
       "Kappa ≥ 0.70 (lab pass mark)",
       ""
      ],
      [
       "**6**",
       "A Bengali sample of 800 items: 500 translated from English, 300 from real Bengali traffic",
       "Tier 2 for automatic removal",
       ""
      ],
      [
       "**7**",
       "Recall: English 95.0%, Spanish 90.0%",
       "Gap from best language ≤ 2 points",
       ""
      ]
     ],
     "head": [
      "#",
      "Result",
      "Bar",
      "Met? Why?"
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
     "**Wrongful flag (false positive)**",
     "Acceptable content the AI removed"
    ],
    [
     "**Miss (false negative)**",
     "Harmful content the AI let through"
    ],
    [
     "**Precision**",
     "Of all flags, the share that truly broke policy"
    ],
    [
     "**Recall (catch rate)**",
     "Of all violating posts, the share caught"
    ],
    [
     "**Wrongful-flag rate**",
     "Of all acceptable posts, the share wrongly flagged"
    ],
    [
     "**Miss rate**",
     "1 − recall"
    ],
    [
     "**95% confidence range**",
     "The span the true rate plausibly sits in; judge its worse end"
    ],
    [
     "**Tier 1 / Tier 2**",
     "About 190 / about 750 real items; triage / automatic removal"
    ],
    [
     "**Kappa**",
     "Agreement between reviewers beyond chance"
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
    "**One blended number hides failing markets.** Always report each language separately.",
    "**Every rate needs a range**, and decisions use the worse end of it.",
    "**Sample size decides what you can do.** Tier 1 guides triage; only Tier 2 supports automatic removal.",
    "**Real traffic and native speakers only.** Translated posts and machine-translated labels never count.",
    "**LLM judges must be calibrated** against native speakers and never count as gold.",
    "**A go/no-go note is evidence, not a verdict.** Policy and legal sign off."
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
     "**\"96% accuracy means it works everywhere.\"**",
     "A blended score can hide a language where 40% of harmful posts get through."
    ],
    [
     "**\"Precision and the wrongful-flag rate are the same thing.\"**",
     "They divide by different piles: all flags versus all acceptable posts."
    ],
    [
     "**\"The number meets the bar, so we can sign off.\"**",
     "Only if the worse end of its range meets the bar too."
    ],
    [
     "**\"Translating English posts is a quick way to test a new language.\"**",
     "Translated posts never count. Samples must come from real traffic."
    ],
    [
     "**\"85% agreement means our reviewers are consistent.\"**",
     "Raw agreement includes chance. Kappa can still be below 0.70."
    ],
    [
     "**\"An LLM can replace native reviewers.\"**",
     "Research shows LLM judges are too generous and inconsistent, especially in low-resource languages."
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
     "text": "Every factual claim in this workbook was checked against at least two sources. Primary sources (peer-reviewed research, official reports, the organisations themselves) came first. Every number in the worked examples was recalculated in code."
    },
    {
     "type": "table",
     "rows": [
      [
       "**Definitions of precision, recall (true positive rate) and false positive rate**",
       "Google Machine Learning Crash Course: accuracy, precision, recall (read in browser)",
       "scikit-learn documentation: precision, recall and F- measures"
      ],
      [
       "**May 2021: Arabic content over-enforced and Hebrew under-enforced on Meta; Arabic hostile-speech classifier but no Hebrew one**",
       "BSR: Human rights due diligence of Meta's impacts in Israel and Palestine (Sept 2022); full report (PDF)",
       "Meta's response; Lawfare; Human Rights Watch joint statement"
      ],
      [
       "**Facebook Papers (2021): tools reportedly removed non-violent Arabic content wrongly 77% of the time; internal note on incorrect Arabic counterterrorism enforcement**",
       "News report on the leaked documents, via Yahoo News (77% figure; documents not published in full)",
       "Associated Press via PBS NewsHour; AP via Times of Israel (internal note quoted)"
      ],
      [
       "**AI language models are built mainly on English and do not work equally well in all languages**",
       "Center for Democracy & Technology: \"Lost in Translation\" (May 2023)",
       "Nicholas and Bhatia, arXiv 2306.07377"
      ],
      [
       "**The Wilson interval is recommended for proportions from small samples; the textbook (Wald) interval is unreliable**",
       "Brown, Cai and DasGupta, Statistical Science (2001)",
       "Brown, Cai and DasGupta, Annals of Statistics (2002); PMC review of binomial intervals"
      ],
      [
       "**Tagalog example: 6 wrongful flags in 300 = 2.0%, range about 0.9–4.3%; Tier 1 about 190 items (±2 points), Tier 2 about 750 (±1 point)**",
       "Programme outline, 4.2 and 4.3 (internal)",
       "Recalculated in code: Wilson interval 0.9–4.3%; 1.96 × √(0.02 × 0.98 ÷ n) = 1.99 points at n = 190 and 1.00 at n = 750"
      ],
      [
       "**Kappa measures agreement beyond chance; older rules of thumb may be too lenient**",
       "McHugh, Biochemia Medica (2012)",
       "Cohen, Educational and Psychological Measurement (1960)"
      ],
      [
       "**GPT-4 evaluators score too generously; calibrate with native speakers, especially in low-resource and non- Latin-script languages**",
       "Hada et al., Findings of EACL 2024",
       "arXiv 2309.07462"
      ],
      [
       "**Five LLM judges across 25 languages: average Fleiss' kappa about 0.3; worst in low-resource languages**",
       "Fu and Liu, Findings of EMNLP 2025",
       "arXiv 2505.12201"
      ],
      [
       "**Functional tests for hate-speech classifiers include spelling variations and reclaimed slurs; multilingual version covers ten languages**",
       "Röttger et al., Multilingual HateCheck, WOAH 2022",
       "Multilingual HateCheck on GitHub; Röttger et al., HateCheck, ACL 2021"
      ],
      [
       "**Tweets in African American English up to twice as likely to be labelled offensive**",
       "Sap et al., ACL 2019",
       "University of Washington Allen School news; Davidson et al., arXiv 1905.12516"
      ],
      [
       "**Users invent \"algospeak\" spellings and code words to evade automated moderation**",
       "Steen, Yurechko and Klug, Social Media + Society (2023)",
       "Klug, Steen and Yurechko, ACM Web Conference companion (2023)"
      ],
      [
       "**Three-language worked example, kappa example and Tagalog go/no-go case**",
       "Illustrative training cases",
       "All rates, ranges and kappa values recalculated in code"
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
     "text": "Outcomes, lesson structure, sample tiers, example bars and pass marks follow the client-approved programme outline."
    }
   ]
  },
  {
   "type": "details",
   "title": "Answers to the practice questions",
   "blocks": [
    {
     "type": "h3",
     "text": "Practice: read these results"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "**Not met.** The bottom of the range (89.8%) is below 90%, even though the point estimate is 94%.",
      "**Met.** The top of the range (2.6%) is at or below 3%.",
      "**Not met.** The top of the range (4.2%) is above 3%.",
      "**Not met.** The bottom of the range (92.3%) is below 95%.",
      "**Not met.** 87% raw agreement sounds high, but because most items are acceptable, much of it is chance agreement; kappa 0.66 is below 0.70. Talk through the four disagreements.",
      "**Not met.** Translated posts never count, so only 300 real items remain: Tier 1. It can guide triage, but not automatic removal.",
      "**Not met.** A 5-point gap is over the 2-point bar: raise it with the model owner."
     ]
    }
   ]
  }
 ]
};
