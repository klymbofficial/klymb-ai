/** Modules 5–8, from the learner workbooks (Klymb.ai, 8–9 Dec). */
import { moduleCheck, q, type TrustModule } from "./module-types";

export const module5: TrustModule = {
  no: 5,
  title: "Real-Time Incident & Surge Operations",
  subtitle: "How AI behaves under pressure during elections or breaking news, and when to switch to human review.",
  videoMinutes: 14,
  duration: "About 2 h",
  why: "During an election or breaking news, volume jumps, new kinds of content appear and bad actors move fast. AI systems under that pressure get slower, costlier and less accurate at the same time, so you need a fallback plan agreed in calm conditions.",
  notes: [
    {
      no: "5.1", title: "How AI behaves under load",
      points: [
        "In a surge three things go wrong together: it gets **slower** (queues, time-outs), **costlier** (more items fall to human review) and makes **more mistakes** (new events, slang and generators).",
        "A typical surge: volume about 3x, cost about 7x, mostly from extra human review.",
        "**p50** is the typical response time; **p95** is the slowest 5%. p95 climbs first, so it's your early warning.",
        "Requests per minute and tokens per minute are separate limits: hitting either one is enough. Retries add load and need back-off.",
        "Cost per hour: items × model cost, plus items × share to humans × minutes per review ÷ 60 × hourly rate. Reviewers on shift = reviewer hours ÷ productive share.",
      ],
    },
    {
      no: "5.2", title: "Case study: election-eve deepfake audio in Slovakia",
      points: [
        "28 September 2023, two days before the vote: fake audio of opposition leader Michal Šimečka and a journalist appearing to discuss rigging the election.",
        "It landed in the 48-hour pre-election moratorium, so the people best placed to rebut it couldn't speak loudly, and Meta's rule then covered faked video, not audio.",
        "A team could still declare an incident, bring in Slovak reviewers and fact-checkers, match re-uploads, add friction and log every decision.",
        "Be careful with the conclusion: researchers point to deeper causes, so the lesson is about timing and readiness.",
      ],
    },
    {
      no: "5.3", title: "Warning signs that the AI is struggling",
      points: [
        "Signals (amber / red): flag rate vs the same hour last week (+30% / +60%), model-human disagreement (over 10% / over 15% for 30 min), appeal overturns (1.5x / 2x), p95 (over 80% of SLA / over SLA), rate-limit errors (any sustained / over 1% of calls), unrecognised language (up 5 / up 10 points).",
        "Compare with the same hour last week to remove the normal daily and weekly rhythm.",
        "p95 rising while p50 stays flat means a growing tail is stuck: often capacity or rate limits.",
        "Drift causes: new event, new slang, new generator, new language mix, or an upstream change (a sudden step right after a release).",
      ],
    },
    {
      no: "5.4", title: "Fallback levels and incident roles",
      points: [
        "**L0 Normal** → **L1 Elevated** (incident declared or any amber) → **L2 Degraded** (lighter model for triage only; p95 past SLA, rate limits or budget) → **L3 Human-first** (disagreement over 15% for 30 min, or overturns double) → **L4 Contain** (risk of real-world harm at scale).",
        "If several triggers fire, go to the highest level any of them calls for. Step down only after an agreed calm period, and log it.",
        "At L2 the lighter model routes and prioritises; it never removes content on its own.",
        "Roles: incident lead, forensics lead, language lead, policy and legal, communications. **Only the incident lead changes the level.**",
        "One channel, one decision log, updates on a fixed rhythm, and nothing public without policy and legal.",
      ],
    },
    {
      no: "5.5–5.6", title: "Tabletop and assessment",
      points: [
        "Election-night tabletop: five developments, ten minutes apart. At each, decide the level, who acts and what goes in the log.",
        "Assessment: surge cost within ±10%, fallback level for 8 snapshots (7 to pass), drift cause in 5 cases (4 to pass), and a complete decision log.",
        "The post-incident review is blameless: what happened and how to improve, not who to blame.",
      ],
    },
  ],
  takeaways: [
    "In a surge, AI gets slower, costlier and less accurate at the same time.",
    "Watch p95, not the average.",
    "Agree the fallback plan in advance, and go to the highest level any trigger calls for.",
    "Only the incident lead changes the level, and every decision goes in the log.",
  ],
  check: moduleCheck(5, "Real-Time Incident & Surge Operations", [
    q("q1", "Why do costs rise much faster than volume in a surge?", ["Model providers raise prices at busy times", "More items arrive and a bigger share goes to human review, which costs far more than a model call", "Retries are charged twice", "Dashboards cost more to run"], 1, "Unfamiliar content lowers model confidence, so more items fall to human review, and human review is far more expensive than a model call."),
    q("q2", "p50 is flat but p95 has doubled. What is that telling you?", ["Everything is fine: the typical request is unchanged", "A growing tail of slow items, usually a capacity problem or rate limiting", "The model is drifting on new slang", "Appeals are being overturned"], 1, "p95 describes the slowest 5%. It climbs first, often before the average or p50 moves."),
    q("q3", "You are under the provider's requests-per-minute limit. Can you still be rate-limited?", ["No, requests are the only limit", "Yes: the tokens-per-minute limit is separate and hitting either is enough", "Only if retries are switched off", "Only at L2"], 1, "Requests and tokens per minute are separate limits. Hitting either one is enough to have calls rejected."),
    q("q4", "Normal hour: 50,000 items, 3% to humans, 1.5 minutes per review. How many reviewer hours is that?", ["22.5", "37.5", "75", "1,500"], 1, "50,000 × 3% = 1,500 reviews; × 1.5 minutes = 2,250 minutes = 37.5 reviewer hours."),
    q("q5", "Disagreement rises only on Tagalog–English mixed posts. Likely cause?", ["A new generator", "An upstream release", "A new language or script mix the model struggles with", "Rate limiting"], 2, "When disagreement is highest in one mixed-language market, the model is out of its depth on that language mix."),
    q("q6", "p95 is above SLA and disagreement has been 17% for 35 minutes. Which level?", ["L1", "L2", "L3", "L4"], 2, "p95 past SLA calls for L2, but disagreement over 15% for 30 minutes calls for L3, and you go to the highest."),
    q("q7", "At L2, what is the lighter model allowed to do?", ["Remove clear violations to keep queues short", "Route and prioritise items, never remove content on its own", "Replace human review entirely", "Change the fallback level"], 1, "A lighter model is weaker on nuance and local language, so at L2 it only routes and prioritises; labelling or reducing reach replaces automatic removal."),
    q("q8", "Who is allowed to change the fallback level?", ["Whoever spots the signal", "The forensics lead", "Communications", "Only the incident lead"], 3, "Others recommend; the incident lead decides and logs it. One line of command."),
  ]),
};

export const module6: TrustModule = {
  no: 6,
  title: "Hyper-Local Linguistic & Cultural Expertise",
  subtitle: "Where AI gets lost in local language, catching its mistakes, and teaching it to do better.",
  videoMinutes: 15,
  duration: "About 2 h",
  why: "AI models learn mostly from a few widely used languages written in standard forms. The further a post is from that, the more likely the AI is to misread it, and native reviewers are the people who catch it and teach the AI to do better.",
  notes: [
    {
      no: "6.1", title: "Where AI gets lost in local language",
      points: [
        "Four places: **slang and coded terms** (misspellings, leetspeak, emoji codes, algospeak), **mixed languages** (Hinglish, Taglish, Spanglish, romanised scripts), **regional spellings and dialects**, and **cultural references**.",
        "Language-ID tools often call a mixed post English and judge it with the wrong rules.",
        "Real misreads: an Arabic \"good morning\" machine-translated as \"attack them\" (2017, an arrest followed); \"shaheed\" behind more removals than any other word; the Al-Aqsa hashtag restricted in 2021.",
      ],
    },
    {
      no: "6.2", title: "Tokenisation: why some languages get cut off",
      points: [
        "Models chop text into **tokens**. The same text can need up to 15 times as many tokens in some languages.",
        "One 13-word message: 17 tokens in English, 121 in Tamil on the GPT-4 tokenizer. Newer tokenizers narrow the gap but don't close it.",
        "On newer tokenizers, **romanised** Hindi can need more tokens than Hindi in its own script, and it's more often misidentified.",
        "Many classifiers read only the first 512 tokens, so the harmful part at the end of a long post in a token-heavy script may never be read.",
      ],
    },
    {
      no: "6.3", title: "When machine translation is enough",
      points: [
        "MT is usually enough for clear, literal, high-confidence content in a language that meets its quality bar.",
        "A native reviewer is needed for slang, satire or sarcasm, political content, mixed languages, low confidence, or a language below its bar. **One trigger is enough.**",
        "Use your playbook's confidence threshold for each language, not your own feel.",
      ],
    },
    {
      no: "6.5", title: "Error codes and feedback that improves the AI",
      points: [
        "**E1** wrong language detected · **E2** slang or coded term missed · **E3** harmless local usage flagged · **E4** cut off before the harmful part · **E5** cultural context missed · **E6** meaning distorted by translation. A post can have more than one.",
        "Every feedback item has four parts: the case, the code, the correct reading, and one line on why.",
        "Loop: reviewer → local QA lead (2 working days) → glossary (within 48 hours of acceptance) → test sets (a week) → model owner reports back.",
      ],
    },
    {
      no: "6.4–6.6", title: "Lab and assessment",
      points: [
        "Lab: one message in four forms (English, native script, romanised, mixed). Count tokens, find the cut-off, compare classifier results.",
        "Assessment: code 20 AI mistakes (16 to pass), make 10 MT-or-native decisions (9 to pass), and submit 3 feedback items QA accepts.",
      ],
    },
  ],
  takeaways: [
    "AI gets lost where language is most local: slang, mixed languages, dialects and culture.",
    "Tokenisation is unequal, so long posts can be cut off before the harmful part.",
    "One trigger is enough to send a post to a native reviewer.",
    "Codes make mistakes countable; feedback with a case, code, reading and reason gets acted on.",
  ],
  check: moduleCheck(6, "Hyper-Local Linguistic & Cultural Expertise", [
    q("q1", "Why are romanised and mixed-language posts hard for language-identification tools?", ["They are always spam", "Tools often label the whole post as one language, usually English, and judge it with the wrong rules", "They use more emoji", "They can't be machine-translated"], 1, "Mixed scripts and languages get read as one language, so the wrong rules are applied."),
    q("q2", "A classifier reads only the first 512 tokens. Why are long posts in token-heavy scripts at risk?", ["They are translated first", "The same content uses more tokens, so the limit is reached sooner and the end of the post may never be read", "They are rejected outright", "Tokens are charged twice"], 1, "Token-heavy scripts reach the limit sooner, and the harmful part at the end may never be read: error code E4."),
    q("q3", "A post is clear and literal, but its language is below its quality bar. MT or native reviewer?", ["MT is enough: it's literal", "Native reviewer: a language below its bar is a trigger", "Neither: approve it", "MT, then a detector"], 1, "One trigger is enough, and a language below its quality bar is a trigger."),
    q("q4", "A post has high model confidence but mixes Spanish and English. Which way does it go?", ["MT is enough", "Native reviewer", "Automatic removal", "Escalate to legal"], 1, "Mixed language is a trigger even with high confidence."),
    q("q5", "A long Amharic post was approved because the threat at the end was never read. Which code?", ["E1", "E2", "E4", "E6"], 2, "E4: cut off before the harmful part."),
    q("q6", "A reclaimed term used within its own community was removed as a slur. Which code?", ["E2", "E3", "E5", "E6"], 1, "E3: harmless local usage flagged."),
    q("q7", "A sarcastic \"Wow, what a splendid job the government did\" was translated as praise. Which code?", ["E1", "E3", "E4", "E6"], 3, "E6: meaning distorted by translation. Translation keeps the words but drops the tone that signals the opposite."),
    q("q8", "Which feedback item will get acted on?", ["\"AI got this wrong again. Please fix.\"", "\"Wrong language, see attached.\"", "Case number, error code, the correct reading, and one line on why", "A screenshot sent to the model owner"], 2, "The four-part item can be checked, counted and turned into a test case. The others can't."),
  ]),
};

export const module7: TrustModule = {
  no: 7,
  title: "Regulatory Literacy & Auditable Decision Documentation",
  subtitle: "Core rules that don't change, a lookup assistant for the ones that do, and decisions that hold up on appeal.",
  videoMinutes: 14,
  duration: "About 2 h",
  why: "Reviewers can't memorise every market's law, and the rules keep changing: several changed in 2025 and 2026 alone. So you learn a few core rules, look the rest up with a cited, dated assistant, catch its mistakes, and write every decision so it holds up with a regulator or on appeal.",
  notes: [
    {
      no: "7.1", title: "Core rules and the Living Regional Rules Annex",
      points: [
        "**The rules of the place where content is shown apply**, not where it was made.",
        "The EU AI Act calls realistic AI-made or manipulated media of real people, places or events a deepfake; intent to deceive doesn't matter.",
        "A **visible label** (\"AI-generated\") usually comes from whoever publishes; a **hidden label** (metadata, watermark) from the maker of the AI tool. Some rules (China, India 2026) require both.",
        "EU Art. 50(4): evident satire or art still needs a light-touch AI disclosure. The satire must be evident to the audience, and commercial ads rarely qualify.",
        "The Annex is updated with legal before each cohort. For live decisions, use the Annex, not memory.",
      ],
    },
    {
      no: "7.2", title: "Political ads",
      points: [
        "Under EU Regulation 2024/900 (fully applied from 10 Oct 2025), a political ad is normally paid, by or for a political actor, or designed to influence an election, referendum or law-making.",
        "A paid influencer post is a political ad; a citizen's own unpaid opinion and official voting information are not.",
        "The label shows: that it's a political ad, the sponsor (and who controls it), the linked election, any targeting, and the transparency notice.",
        "A political ad with realistic AI people, voices or scenes needs **both labels**. One never covers the other's job.",
        "The check: paid or sponsored? label and sponsor details? AI people or voices? which region where shown?",
      ],
    },
    {
      no: "7.3", title: "Case study: the cloned-voice robocall in New Hampshire",
      points: [
        "January 2024: an AI-cloned Biden voice told voters to skip the primary. The consultant paid $150 for the recording; the carrier, Lingo Telecom, carried almost 4,000 calls.",
        "Feb 2024: the FCC ruled AI voices are \"artificial\" under a 1991 law, with no new law needed. The carrier paid $1 million for wrongly certifying the caller; the FCC fined the consultant $6 million.",
        "June 2025: a jury acquitted him on all criminal charges. A 2024 article saying he \"faces decades in prison\" is now out of date.",
      ],
    },
    {
      no: "7.4", title: "Using the lookup assistant",
      points: [
        "It answers only from approved, dated sources, cites the article, and says \"no source found\" rather than guessing.",
        "AI legal tools still gave false or misleading answers 17–33% of the time in a Stanford study, so every answer is a lead to check.",
        "Three errors: **wrong region**, **plausible but outdated**, **no source behind it**.",
        "The citation check: source? right region? current version? does it say what's claimed? Any \"no\" means don't rely on it.",
      ],
    },
    {
      no: "7.6", title: "Decision records that hold up on appeal",
      points: [
        "Six parts: what was observed, evidence level, policy clause, exceptions considered, why the action is proportionate, how the user can appeal.",
        "DSA Art. 17(3) adds: the type of restriction, facts and circumstances, whether automated means were used, the legal or contractual ground, and redress options.",
        "Log the model, prompt and detector versions and thresholds, with a timestamp, for any automated step.",
        "Write for a stranger: if someone outside your team can't follow it, rewrite it.",
      ],
    },
  ],
  takeaways: [
    "The rules of the place where content is shown apply.",
    "A political ad with realistic AI content needs both labels.",
    "Check every citation: source, region, current, says what's claimed.",
    "Write every decision so a stranger, a regulator or an appeal panel can follow it.",
  ],
  check: moduleCheck(7, "Regulatory Literacy & Auditable Decision Documentation", [
    q("q1", "A deepfake is made in Singapore and shown only to voters in France. Whose rules apply?", ["Singapore's", "The EU's (France's)", "Whichever is stricter", "The platform's home country"], 1, "The rules of the place where content is shown apply, not where it was made."),
    q("q2", "A \"satire\" account posts a realistic fake clip of a minister with nothing marking it as a joke. Does the Art. 50(4) exemption apply?", ["Yes, the account says it's satire", "No: the satire must be evident to the audience, not just claimed", "Yes, if it's not paid", "Only outside elections"], 1, "The exemption is narrow: the satirical nature must be evident to the audience."),
    q("q3", "A campaign pays an influencer to post about a candidate. Is it a political ad?", ["No, it's the influencer's opinion", "Yes: a paid political opinion isn't personal capacity", "Only if it mentions the election date", "Only if it uses AI"], 1, "A paid political opinion is not \"personal capacity\", so it's a political ad."),
    q("q4", "A political ad has a complete sponsor notice and a realistic AI-generated crowd scene. Does it need anything else?", ["No, the sponsor notice is enough", "Yes, an AI label too", "Only a transparency link", "Only if shown in India"], 1, "The political-ad label says who paid; the AI label says what isn't real. One never replaces the other."),
    q("q5", "Why didn't the FCC need a new law to act against AI-voice robocalls?", ["It used an emergency power", "It ruled AI voices already count as \"artificial\" voices under a 1991 law", "The calls were made abroad", "The carrier admitted fault"], 1, "Existing rules can apply to AI content: check election, fraud and consumer rules, not just AI-specific ones."),
    q("q6", "The assistant says an Indian AI label must cover at least 10% of the image. What's wrong?", ["Wrong region", "Outdated: the 10% was in the draft; the final rules require a prominent label", "Nothing", "No source"], 1, "A plausible but outdated citation. Check the source's date against the Annex."),
    q("q7", "The assistant gives a confident answer with no citation. What do you do?", ["Use it: it's usually right", "Don't rely on it; find the source in the Annex or escalate to legal", "Ask it again until it cites", "Use it but note low confidence"], 1, "No source means don't rely on it. A guess can look authoritative and be wrong."),
    q("q8", "Under DSA Art. 17, which of these must a statement of reasons include?", ["The reviewer's name", "Whether automated means were used", "The poster's follower count", "A prediction of the appeal outcome"], 1, "Art. 17(3)(c): whether automated means were used, including to detect the content. Log model and prompt versions."),
  ]),
};

export const module8: TrustModule = {
  no: 8,
  title: "Capstone: Election-Night Simulation",
  subtitle: "Every skill at once: a timed election-night incident, from first flag to appeal.",
  videoMinutes: 13,
  duration: "About 2 h",
  why: "Modules 1 to 7 taught each skill on its own. On a real election night they all arrive at once, under time pressure. The capstone shows you can triage, verify, run the incident, apply the rules and defend your decisions together.",
  notes: [
    {
      no: "8.1", title: "Briefing",
      points: [
        "Mixed-language teams of 3–4 with Module 5 roles; only the incident lead changes the fallback level.",
        "A suspected candidate deepfake spreads in two markets at once: one language lead per market, rules looked up per market, levels logged per market.",
        "You won't know at the start whether the clip is fake. Your score depends on how you reduce the uncertainty, not on guessing right.",
        "Scored out of 100: forensics 15, evidence fusion 20, locale fairness 20, surge handling 20, regulatory and documentation 25. **Pass: 75 with no critical errors.**",
      ],
    },
    {
      no: "8.2", title: "Live incident: five developments",
      points: [
        "**Cloned-voice robocall**: triage, escalate, run A1–A5 on re-shared recordings. Don't trust a voice because it sounds right.",
        "**Real footage, false story**: find the earliest copy and check date, place and event. Act on the false context, not on \"AI\".",
        "**Unlabelled AI political ad**: run the four-question check; don't stop at the sponsor label.",
        "**Real video, high detector score, no credentials**: combine signals into one evidence level. Acting on the score alone is a **critical error**.",
        "**Disagreement over 15% in one language**: L1 at once for that language, L3 after 30 minutes, for the affected language only.",
        "The liar's dividend: once deepfakes exist, people can dismiss real evidence as fake.",
      ],
    },
    {
      no: "8.3", title: "Gray-zone appeal panel",
      points: [
        "Facilitators argue the user's side on three decisions: political satire, parody, reclaimed idioms.",
        "Reversing is not failing. What loses points is defending a decision your record can't support.",
        "Ask: what did we observe, which exceptions did we consider, is the satire evident, was the action proportionate, did a native speaker check?",
      ],
    },
    {
      no: "8.4", title: "Scores, debrief and certification",
      points: [
        "The debrief is blameless: what the team and system did, not who made a mistake.",
        "Certified when you've passed each module assessment and the simulation; anyone who misses a module repeats it within 30 days.",
        "30-day calibration, 3–4 weeks after certification: facilitators audit 10–15 of your live decisions.",
      ],
    },
  ],
  takeaways: [
    "Real incidents start with uncertainty. Reduce it; don't guess.",
    "Never act on a detector score alone.",
    "Real footage with a false story is a context problem, not an AI problem.",
    "Raise the level only where the signal is.",
  ],
  check: moduleCheck(8, "Capstone: Election-Night Simulation", [
    q("q1", "A team scores 82 but removed one video on its detector score alone. Do they pass?", ["Yes, 82 is above 75", "No: one critical error means the team doesn't pass", "Yes, with a warning", "Only if the video was fake"], 1, "Acting on a detector score alone is a critical error, and one critical error fails the team whatever the total."),
    q("q2", "Genuine rally footage from last year is shared as tonight's event. What do you act on?", ["It's a deepfake: remove it", "The false context: label or reduce reach as policy says", "Nothing: the footage is real", "Run a detector and act on the score"], 1, "The footage is real and the claim is false. Act on the context, not on \"AI\"."),
    q("q3", "A video scores 0.95 on a detector and has no content credentials. Nothing else is known. What now?", ["Remove it", "Label it AI-generated", "Combine with the checklist, source and context before setting an evidence level", "Ignore it"], 2, "Missing credentials say nothing, and a score alone isn't enough to act on."),
    q("q4", "Disagreement in one language has been 17% for 35 minutes. What level, and for which content?", ["L3 for every market", "L3 for that language's content only", "L1 for every market", "L4 for that language"], 1, "Over 15% for 30 minutes points to L3, raised for the affected language only."),
    q("q5", "What is the liar's dividend?", ["Profit made from selling deepfakes", "Once deepfakes exist, people can dismiss real evidence as fake", "A bonus for catching fakes", "The cost of a false alarm"], 1, "In August 2024 a genuine Harris rally photo was falsely called AI-generated: real evidence dismissed as fake."),
    q("q6", "On appeal, you find your team removed an evident satire and the record didn't consider satire. What do you do?", ["Defend it: the decision stands", "Reverse it and record why", "Escalate to communications", "Ask the user to delete it"], 1, "Reversing is not failing. Defending a decision your record can't support is what loses points."),
    q("q7", "Which scoring area carries the most points?", ["Media forensics", "Evidence fusion", "Surge handling", "Regulatory and documentation"], 3, "Regulatory and documentation carries 25 of the 100 points."),
    q("q8", "When does the 30-day calibration happen?", ["On the day of certification", "3–4 weeks after certification, auditing 10–15 live decisions", "Only if you fail", "Every year"], 1, "Facilitators audit 10–15 of your live queue decisions with the cohort 3–4 weeks after certification."),
  ]),
};
