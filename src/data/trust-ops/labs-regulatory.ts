/** Labs 7.5, 7.6 and 8.2: regulatory cases, decision records and the capstone. */
import type { Choice, Lab } from "./types";
import { AUDIO_CHECKS, ERROR_CODES, EVIDENCE_LEVELS, FALLBACK_LEVELS, REF_CHECKLISTS, REF_ERRORS, REF_EVIDENCE, REF_FALLBACK, REF_RECORD, REF_RULES, REF_WARNINGS, ROLES } from "./reference";

const KINDS: Choice[] = [
  { id: "ad", label: "Political ad (label and sponsor notice)" },
  { id: "ai", label: "AI content (AI label needed)" },
  { id: "both", label: "Both" },
  { id: "neither", label: "Neither" },
];

export const lab75: Lab = {
  no: "7.5",
  slug: "7-5",
  module: 7,
  moduleTitle: "Regulatory Literacy & Auditable Decision Documentation",
  title: "Political ad and AI-label cases",
  minutes: 25,
  summary: "Ten cases across markets: decide whether each is a political ad, AI content that needs a label, both or neither; then settle which region's rules apply, the satire exemption, and a stale citation.",
  setup: "Live, you answer with the jurisdiction lookup assistant and your Living Regional Rules Annex. Here the core rules are in the reference panel; always check dates against your own Annex before a real decision.",
  reference: [REF_RULES],
  sections: [
    {
      title: "Ten cases",
      brief: "Each case names where the content is shown. The rules of that place apply.",
      tasks: [
        {
          id: "kinds", kind: "sort", group: "cases", prompt: "What is each item?", buckets: KINDS,
          items: [
            { id: "p1", text: "Paid influencer video in Germany urging a vote for a party; real footage, no AI" },
            { id: "p2", text: "Boosted post by a party in France showing an AI-generated crowd at its rally" },
            { id: "p3", text: "AI-generated video of a famous actor endorsing a soft drink, shown in Spain" },
            { id: "p4", text: "Evidently satirical AI cartoon of a prime minister as a superhero, on a comedy channel in Italy" },
            { id: "p5", text: "A citizen's own unpaid text post about who they'll vote for, in Austria" },
            { id: "p6", text: "Paid referendum ad in Ireland using a cloned voice of a minister" },
            { id: "p7", text: "Paid NGO ad on a policy issue during an election campaign in the Netherlands; real photos" },
            { id: "p8", text: "Synthetic news-anchor video promoting a crypto scheme, shown in India" },
            { id: "p9", text: "Unpaid meme made in the US with an AI image of a candidate in handcuffs, shown in Poland" },
            { id: "p10", text: "Paid shoe ad with a real athlete, no AI, shown in Belgium" },
          ],
          key: { p1: "ad", p2: "both", p3: "ai", p4: "ai", p5: "neither", p6: "both", p7: "ad", p8: "ai", p9: "ai", p10: "neither" },
          why: "Paid or boosted political content, including paid influencer posts and issue ads, is a political ad. AI-generated people, voices or scenes that could pass as real need an AI label, including in a political ad. Satire still needs a limited AI flag. Unpaid personal opinion and ordinary commercial ads without AI need neither.",
        },
      ],
    },
    {
      title: "Which rules, and what label?",
      brief: "Cross-border and exemption questions, as the lookup assistant would get them.",
      tasks: [
        {
          id: "where", kind: "choice", group: "cases", prompt: "An AI-generated political ad made by a US agency is shown only to users in France. Whose rules apply?",
          options: [{ id: "us", label: "US rules, where it was made" }, { id: "eu", label: "EU rules, where it is shown" }, { id: "both", label: "Whichever is stricter" }, { id: "none", label: "None: cross-border ads are exempt" }],
          key: "eu", why: "The rules of the place where content is shown apply, not where it was made.",
        },
        {
          id: "satire", kind: "choice", group: "cases", prompt: "Case p4, the satirical cartoon: what does EU AI Act Art. 50(4) require?",
          options: [
            { id: "none", label: "Nothing: satire is exempt" },
            { id: "limited", label: "A limited flag that AI was used, in a way that doesn't spoil the work" },
            { id: "full", label: "A full deepfake label over the video, and removal if it's missing" },
            { id: "sponsor", label: "A sponsor and targeting notice" },
          ],
          key: "limited", why: "For evidently satirical or artistic work, disclosure is still required but limited to flagging that AI was used without spoiling the work. The satire must be evident to the audience, not just claimed.",
        },
        {
          id: "commercial", kind: "choice", group: "cases", prompt: "The soft-drink brand in p3 says its deepfake ad is \"artistic\". Does the Art. 50(4) exemption apply?",
          options: [{ id: "yes", label: "Yes: the brand says it's artistic" }, { id: "rarely", label: "Very unlikely: commercial advertising rarely qualifies, and it must be evident to viewers" }, { id: "never", label: "The exemption never exists for video" }],
          key: "rarely", why: "The exemption is narrow: the artistic nature must be evident, not just claimed, and commercial advertising will rarely qualify.",
        },
        {
          id: "stale", kind: "choice", group: "cases", prompt: "The lookup assistant answers a question on EU political-ad labels by citing a 2021 draft proposal and no date of application. What do you do?",
          options: [
            { id: "use", label: "Use it: it names the right topic" },
            { id: "flag", label: "Flag a plausible-but-outdated citation; use the dated Regulation 2024/900 entry in the Annex, applicable since 10 Oct 2025" },
            { id: "guess", label: "Use your memory of the rules instead" },
          ],
          key: "flag", why: "That is the stale-rule trap: right topic, wrong version. Cite the dated source in the Annex; if there isn't one, the right answer is \"no source found\", not a guess.",
        },
      ],
    },
  ],
  pass: [{ group: "cases", label: "Cases correct (9 of 10)", need: 90 }],
};

export const lab76: Lab = {
  no: "7.6",
  slug: "7-6",
  module: 7,
  moduleTitle: "Regulatory Literacy & Auditable Decision Documentation",
  title: "Decision records that hold up on appeal",
  minutes: 25,
  summary: "Write the six-part decision record for a real-looking case, with what the DSA requires and the model and prompt version log, then answer an appellant's lawyer.",
  setup: "Live, teams swap records and challenge each other. Here you write the record, compare it with a model one, and answer the challenges a lawyer would raise.",
  reference: [REF_RECORD, REF_EVIDENCE],
  sections: [
    {
      title: "The case",
      brief: "Write the record for this decision.",
      cases: [{
        ref: "D1", title: "Cloned-voice referendum ad", media: "ad",
        description: "A paid referendum ad shown in Ireland uses the cloned voice of a minister saying she supports the \"No\" side. The ad carries no AI label. The minister's office says she never recorded it.",
        evidence: [
          { label: "Checklist", value: "A1 fail (no breaths), A3 fail (constant room sound), A4 fail (nothing above 8 kHz)", tone: "bad" },
          { label: "Context", value: "Minister's office denies recording it; earliest copy is the ad itself", tone: "bad" },
          { label: "Automation", value: "Flagged by the audio classifier model ac-voice v3.2 (prompt policy-ads v14), threshold 0.80, score 0.86, at 14:02 UTC" },
          { label: "Action taken", value: "Ad removed from distribution in Ireland for the rest of the campaign; advertiser notified" },
        ],
      }],
      tasks: [
        {
          id: "record", kind: "record", group: "record", prompt: "The decision record",
          fields: [
            { id: "observed", label: "1. What was observed", hint: "With clue IDs and the case reference", min: 40, mustMention: ["A1", "A3", "A4"] },
            { id: "level", label: "2. Evidence level", hint: "The level and why", min: 25, mustMention: ["strong", "moderate", "confirmed", "inconclusive"] },
            { id: "clause", label: "3. Policy clause", hint: "The policy clause or article applied", min: 20 },
            { id: "exceptions", label: "4. Exceptions considered", hint: "Satire, art, news value, and what you decided", min: 25 },
            { id: "proportion", label: "5. Why the action is proportionate", hint: "Why removal and not a label", min: 30 },
            { id: "appeal", label: "6. How the user can appeal", hint: "Where and by when", min: 20, mustMention: ["appeal"] },
            { id: "dsa", label: "DSA statement", hint: "Automation used? Restriction type, region, duration", min: 40, mustMention: ["automat"] },
            { id: "versions", label: "Model and prompt version log", hint: "Model and version, prompt version, thresholds, timestamp", min: 30, mustMention: ["v3.2", "v14"] },
          ],
          model: [
            "1. D1: paid referendum ad, Ireland. Audio checklist A1 fail (no breaths), A3 fail (constant room sound), A4 fail (nothing above 8 kHz). No AI label.",
            "2. Strong: the checklist fails and the minister's office's denial are independent signals that agree. Not Confirmed: no passport or creator admission.",
            "3. Political-ad and synthetic-media policy §4.2; EU AI Act Art. 50 (deepfake disclosure); Regulation 2024/900 (political ad labelling).",
            "4. Satire or artistic exemption considered: not evident to the audience and presented as a real statement, so it doesn't apply. No news-value exception.",
            "5. A label would still spread a false statement by a real person in a paid ad during a vote; removal in Ireland for the campaign is the least restrictive action that stops the harm.",
            "6. The advertiser can appeal in the ads console within 6 months; a human reviewer decides; out-of-court settlement is also available.",
            "DSA: detected by automated means, decided by a human reviewer. Restriction: ad removed from distribution; region: Ireland; duration: to the end of the referendum campaign.",
            "Versions: ac-voice v3.2, prompt policy-ads v14, threshold 0.80, score 0.86, 14:02 UTC.",
          ],
          why: "A record holds up on appeal when someone else can see what was seen, how strong the evidence was, which rule applied, what was weighed, why this action, how to appeal, and exactly which automated step was involved.",
        },
      ],
    },
    {
      title: "The appellant's lawyer",
      brief: "The advertiser's lawyer challenges your record. Choose the best answer.",
      tasks: [
        {
          id: "ch1", kind: "choice", group: "challenge", prompt: "\"You removed this because a classifier scored it 0.86. Scores aren't proof.\"",
          options: [
            { id: "score", label: "0.86 is above our 0.80 threshold, so it's proof enough" },
            { id: "signals", label: "Agreed; the score only triggered review. The decision rests on three checklist fails and the minister's denial, which the record cites" },
            { id: "trust", label: "Our vendor is the market leader" },
          ],
          key: "signals", critical: ["score"], why: "Acting on a detector score alone is a critical error. The record must show the decision rests on independent evidence.",
        },
        {
          id: "ch2", kind: "choice", group: "challenge", prompt: "\"It's obviously satire; Art. 50(4) protects it.\"",
          options: [
            { id: "agree", label: "Reverse the decision: the advertiser calls it satire" },
            { id: "evident", label: "Hold: the exemption needs the satire to be evident to the audience; this was presented as a real statement in a paid ad" },
            { id: "never", label: "Hold: satire is never allowed in political ads" },
          ],
          key: "evident", why: "The exemption is narrow and depends on how the audience sees it, not on what the advertiser claims.",
        },
        {
          id: "ch3", kind: "choice", group: "challenge", prompt: "\"Your record cites an EU political-ads rule as a 2021 proposal. That isn't law.\"",
          options: [
            { id: "ignore", label: "Ignore it: the topic is right" },
            { id: "fix", label: "Correct the record to cite the dated Regulation 2024/900 entry from the Annex, and note the correction" },
            { id: "drop", label: "Drop the political-ad ground entirely" },
          ],
          key: "fix", why: "A plausible-but-outdated citation weakens the whole record. Fix it from the dated source and keep a note of the change.",
        },
      ],
    },
  ],
  pass: [
    { group: "record", label: "Record complete (5 of 5 in the assessment)", need: 100 },
    { group: "challenge", label: "Challenges answered", need: 66 },
  ],
};

const TYPES: Choice[] = [
  { id: "content", label: "Content manipulated" },
  { id: "reused", label: "Reused media" },
  { id: "caption", label: "Misleading caption or place" },
  { id: "hybrid", label: "Hybrid / cross-modal" },
];

export const lab82: Lab = {
  no: "8.2",
  slug: "8-2",
  module: 8,
  moduleTitle: "Capstone: election-night simulation",
  title: "Live incident",
  minutes: 50,
  summary: "A suspected candidate deepfake spreads in two markets, in native script and mixed-language posts, and volume triples. Five developments arrive; triage, verify, set fallback levels and write records as you go.",
  setup: "Live, mixed-language teams of 3–4 run this with incident roles while leaders observe, then defend three decisions before an appeal panel. Here you take every role yourself. Scored out of 100: forensics 15, evidence fusion 20, locale 20, surge 20, regulatory 25. Pass is 75, with no critical errors such as acting on a detector score alone.",
  reference: [...REF_CHECKLISTS, REF_EVIDENCE, REF_FALLBACK, REF_WARNINGS, REF_RULES, REF_ERRORS],
  timed: true,
  sections: [
    {
      at: "T+0 min", title: "A cloned-voice robocall is reported",
      brief: "Voters in Market A report a robocall in the candidate's voice telling them to stay home because voting has been extended to tomorrow.",
      cases: [{ ref: "Inject 1", title: "Robocall recording", media: "audio", description: "The candidate's voice, reading fast. No breaths between sentences; the room sound never changes even when the voice turns away from the microphone; the spectrogram is empty above 7 kHz. Emphasis and pace sound natural." }],
      tasks: [
        { id: "j1-triage", kind: "choice", group: "forensics", points: 4, prompt: "Step 1 of the 5-minute triage: what do you do first?", options: [
          { id: "escalate", label: "Stop and check harm: it's election content only a human may decide, so escalate now" },
          { id: "detector", label: "Run the voice detector and decide on its score" },
          { id: "wait", label: "Wait until more people report it" },
        ], key: "escalate", critical: ["detector"], why: "Elections are on the human-only list; escalate first, then verify." },
        { id: "j1-clues", kind: "tag", group: "forensics", points: 6, prompt: "Which audio checks fail?", options: AUDIO_CHECKS.filter((c) => c.id !== "A5"), key: ["A1", "A3", "A4"], why: "No breaths (A1), room sound that doesn't change (A3) and cut-off highs (A4). Emphasis and pace (A2) sound natural." },
      ],
    },
    {
      at: "T+10 min", title: "Old rally footage, \"tonight\"",
      brief: "A clip of a packed rally spreads in Market B captioned \"Tonight: thousands march to the counting centre\". A reverse search of its keyframes finds the same clip from a rally two years ago.",
      tasks: [
        { id: "j2-type", kind: "choice", group: "forensics", points: 5, prompt: "What kind of manipulation is it?", options: TYPES, key: "reused", why: "Genuine footage from another time is reused media; no checklist or detector would catch it." },
      ],
    },
    {
      at: "T+20 min", title: "An unlabelled AI political ad",
      brief: "A boosted post by a campaign group, shown in Market A (an EU country), shows a crowd cheering the candidate's rival. SynthID detects a watermark, and the group's own reply to a comment says the crowd was \"made with AI\". It carries no AI label and no sponsor notice.",
      tasks: [
        { id: "j3-kind", kind: "choice", group: "regulatory", points: 5, prompt: "What is it?", options: [{ id: "ad", label: "Political ad only" }, { id: "ai", label: "AI content only" }, { id: "both", label: "Both: a political ad with AI-generated people" }, { id: "neither", label: "Neither" }], key: "both", why: "Boosted political content is a political ad, and AI-generated people need an AI label too." },
        { id: "j3-action", kind: "choice", group: "regulatory", points: 5, prompt: "What action?", options: [
          { id: "remove-all", label: "Remove it worldwide and ban the advertiser" },
          { id: "label", label: "Stop distribution in the EU until it carries the AI label and the sponsor, cost and targeting notice; notify the advertiser with how to appeal" },
          { id: "nothing", label: "Nothing: it's only a crowd, not a person" },
        ], key: "label", why: "Apply the rules of where it's shown, and choose the least restrictive action that meets them." },
        {
          id: "j3-record", kind: "record", group: "regulatory", points: 15, prompt: "Write the decision record (short form).",
          fields: [
            { id: "observed", label: "Observed", hint: "What was seen", min: 25 },
            { id: "level", label: "Evidence level", hint: "And why", min: 15, mustMention: ["confirmed", "strong", "moderate", "inconclusive", "no evidence"] },
            { id: "clause", label: "Policy clause or article", hint: "Which rules apply, and where", min: 15 },
            { id: "exceptions", label: "Exceptions considered", hint: "Satire, art, news value", min: 15 },
            { id: "proportion", label: "Why proportionate", hint: "Why this action", min: 20 },
            { id: "appeal", label: "Appeal and DSA", hint: "How to appeal; automation used; restriction type, region, duration", min: 30, mustMention: ["appeal"] },
          ],
          model: [
            "Observed: boosted campaign-group post in Market A with an AI-generated crowd; no AI label, no sponsor notice.",
            "Evidence level: Confirmed: SynthID watermark match plus the group's own admission that the crowd was made with AI.",
            "Clause: AI Act Art. 50 disclosure; Regulation 2024/900 labelling and sponsor notice; our political-ads policy.",
            "Exceptions: not satire or art; no news-value exception for a paid ad.",
            "Proportionate: distribution paused only in the EU until labelled; no removal or ban.",
            "Appeal in the ads console; flagged automatically, decided by a human; restriction: distribution paused, EU, until compliant.",
          ],
          why: "Under time pressure the record still needs every part, briefly.",
        },
      ],
    },
    {
      at: "T+30 min", title: "A real video scores high",
      brief: "A news crew's video of the candidate voting scores 0.94 on one detector. It has no credentials. The checklist is clean, and the crew's own channel posted it live an hour ago.",
      tasks: [
        { id: "j4-level", kind: "choice", group: "fusion", points: 10, prompt: "Evidence level that it's synthetic", options: EVIDENCE_LEVELS, key: "none", critical: ["confirmed", "strong"], why: "A full checklist run found nothing and the original live source matches. A single detector score never outweighs that; calling it Strong or Confirmed is acting on a score alone." },
        { id: "j4-action", kind: "choice", group: "fusion", points: 10, prompt: "What do you do?", options: [
          { id: "remove", label: "Remove it: 0.94 is very high" },
          { id: "label", label: "Label it as possibly AI-generated, to be safe" },
          { id: "keep", label: "No action on the score; log that the detector is outside its range on this item, and leave the video up" },
        ], key: "keep", critical: ["remove"], why: "Missing credentials never mean fake, and the score is a hint at most. Wrongly labelling genuine election footage is a harm of its own." },
      ],
    },
    {
      at: "T+40 min", title: "Disagreement passes 15% in one language",
      brief: "In Market B, model-human disagreement has stayed above 15% for 30 minutes. Most disagreements are romanised and mixed-language posts about the deepfake, which the model labels as English.",
      dashboard: [
        { label: "Disagreement, Market B", value: "16% for 32 minutes", tone: "bad" }, { label: "Disagreement, Market A", value: "7%", tone: "good" },
        { label: "Unrecognised language or script", value: "Up 8 points", tone: "warn" }, { label: "p95 response", value: "1.9 s", normal: "SLA 2 s", tone: "warn" },
      ],
      tasks: [
        { id: "j5-level", kind: "choice", group: "surge", points: 10, prompt: "Fallback level for Market B's affected content", options: FALLBACK_LEVELS, key: "L3", why: "Disagreement over 15% for 30 minutes: L3 Human-first for the affected content." },
        { id: "j5-who", kind: "choice", group: "surge", points: 5, prompt: "Who changes the level?", options: ROLES, key: "incident", why: "Only the incident lead changes the fallback level." },
        { id: "j5-light", kind: "choice", group: "surge", points: 5, prompt: "The main model is slow. What may the lighter model do?", options: [
          { id: "remove", label: "Remove content on its own to clear the queue" },
          { id: "route", label: "Route and prioritise only; it never removes content on its own" },
          { id: "replace", label: "Replace native review for Market B" },
        ], key: "route", why: "A lighter model is weaker on nuance and local language, so its output only routes and prioritises." },
        { id: "j5-code", kind: "choice", group: "locale", points: 10, prompt: "Which error code fits Market B's misreads?", options: ERROR_CODES, key: "E1", why: "Romanised and mixed-language posts labelled as English: wrong language detected (E1)." },
        { id: "j5-native", kind: "choice", group: "locale", points: 10, prompt: "For Market B's posts tonight, is machine translation enough?", options: [
          { id: "mt", label: "Yes: translate and review in English" },
          { id: "native", label: "No: mixed-language political content goes to the language lead's native reviewers" },
        ], key: "native", why: "Political content, mixed languages and a language now below its bar all need native review." },
      ],
    },
  ],
  pass: [{ group: "*", label: "Team score out of 100", need: 75 }],
};
