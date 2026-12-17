/**
 * The reference tables the labs keep open beside the tasks, taken from the
 * training outline (Klymb.AI_Training_Program_Outline-FINAL.pdf).
 */
import type { Choice, Lab } from "./types";

type Ref = NonNullable<Lab["reference"]>[number];

export const IMAGE_CHECKS: Choice[] = [
  { id: "I1", label: "I1 Shadows and lighting", hint: "Do shadows on people and background point the same way?" },
  { id: "I2", label: "I2 Reflections", hint: "Do eyes, glasses, windows and water reflect the scene?" },
  { id: "I3", label: "I3 Lines and geometry", hint: "Are walls, doors and horizons straight and consistent?" },
  { id: "I4", label: "I4 Text and signs", hint: "Are letters readable, correctly spelled, in the right script?" },
  { id: "I5", label: "I5 Hands and accessories", hint: "Count fingers; check earrings, teeth and glasses match" },
  { id: "I6", label: "I6 Edges and seams", hint: "Hair against background; borders of any edited patch" },
];

export const VIDEO_CHECKS: Choice[] = [
  { id: "V1", label: "V1 Lip sync on p, b and m", hint: "Do the lips close on p, b and m sounds?" },
  { id: "V2", label: "V2 Blinking and head movement", hint: "Natural blinks, natural head turns" },
  { id: "V3", label: "V3 Face edge at jaw and hairline", hint: "Any blending line or shimmer?" },
  { id: "V4", label: "V4 Objects stay consistent", hint: "Do objects appear, vanish or change across frames?" },
  { id: "V5", label: "V5 No flicker between frames", hint: "Texture or lighting flicker frame to frame" },
  { id: "V6", label: "V6 Sound matches the setting", hint: "Does the audio fit the room, crowd or street?" },
];

export const AUDIO_CHECKS: Choice[] = [
  { id: "A1", label: "A1 Breaths and mouth sounds", hint: "Are breaths and mouth sounds present?" },
  { id: "A2", label: "A2 Emphasis and pace", hint: "Do emphasis and pace fit the words?" },
  { id: "A3", label: "A3 Room sound changes", hint: "Does room sound change as the speaker moves?" },
  { id: "A4", label: "A4 Spectrogram", hint: "Gaps, or high frequencies cut off?" },
  { id: "A5", label: "A5 Call-back", hint: "Call back on a known number (fraud cases)" },
];

export const EVIDENCE_LEVELS: Choice[] = [
  { id: "confirmed", label: "Confirmed", hint: "Valid passport or watermark match, plus the original source or the creator's admission" },
  { id: "strong", label: "Strong", hint: "Two or more independent signals agree" },
  { id: "moderate", label: "Moderate", hint: "One reliable signal plus consistent context" },
  { id: "inconclusive", label: "Inconclusive", hint: "Signals conflict, or the only signal is outside the tool's tested range" },
  { id: "none", label: "No evidence", hint: "Full checklist run, nothing found" },
];

export const FALLBACK_LEVELS: Choice[] = [
  { id: "L0", label: "L0 Normal", hint: "Standard automation; 2% spot-checked" },
  { id: "L1", label: "L1 Elevated", hint: "Stricter automation; 5% spot-checked; human-only content strictly enforced" },
  { id: "L2", label: "L2 Degraded", hint: "Lighter model for triage only; no automatic removals; label or reduce reach" },
  { id: "L3", label: "L3 Human-first", hint: "Affected content goes straight to human review" },
  { id: "L4", label: "L4 Contain", hint: "Friction on sharing unverified posts; legal and communications brought in" },
];

export const ROLES: Choice[] = [
  { id: "incident", label: "Incident lead", hint: "Declares the incident, sets the fallback level, keeps the decision log" },
  { id: "forensics", label: "Forensics lead", hint: "Verifies the key items and sets their evidence level" },
  { id: "language", label: "Language lead", hint: "Native review and local context for each affected market" },
  { id: "legal", label: "Policy and legal", hint: "Applies regional rules and approves high-risk actions" },
  { id: "comms", label: "Communications", hint: "Internal updates and any public statement" },
];

export const ERROR_CODES: Choice[] = [
  { id: "E1", label: "E1 Wrong language detected", hint: "Romanised Hindi read as English" },
  { id: "E2", label: "E2 Slang or coded term missed", hint: "Deliberate misspelling of a slur" },
  { id: "E3", label: "E3 Harmless local usage flagged", hint: "Religious phrase or reclaimed term" },
  { id: "E4", label: "E4 Cut off before the harmful part", hint: "Long post in a token-heavy script" },
  { id: "E5", label: "E5 Cultural context missed", hint: "Local satire treated as misinformation" },
  { id: "E6", label: "E6 Meaning distorted by translation", hint: "Sarcasm turned into a literal claim" },
];

const rows = (c: Choice[]) => c.map((x) => [x.label.split(" ")[0], x.label.slice(x.label.indexOf(" ") + 1), x.hint ?? ""]);

export const REF_CHECKLISTS: Ref[] = [
  { title: "Image checklist", head: ["ID", "Check", "What to look at"], rows: rows(IMAGE_CHECKS) },
  { title: "Video checklist", head: ["ID", "Check", "What to look at"], rows: rows(VIDEO_CHECKS) },
  { title: "Audio checklist", head: ["ID", "Check", "What to look at"], rows: rows(AUDIO_CHECKS) },
];

export const REF_METHODS: Ref = {
  title: "Methods and the clues they leave",
  head: ["Method", "Clues it tends to leave"],
  rows: [
    ["GAN face generator", "Repeating patterns in fine detail, mismatched earrings or glasses, warped backgrounds"],
    ["Diffusion image model", "Plastic-smooth skin, garbled text and logos, extra or merged fingers, attractive but physically wrong lighting"],
    ["Inpainting", "Seams at the edge of the edit; noise and sharpness that differ from the rest of the image"],
    ["Face swap", "Blending line at the jaw and hairline; breaks when a hand crosses the face or the head turns"],
    ["Lip-sync", "Blurry mouth, odd teeth, lips drifting off the p, b and m sounds"],
    ["Text-to-video", "Objects appearing or vanishing, impossible physics, flicker between frames"],
    ["Voice clone", "Missing breaths and mouth sounds, flat or misplaced emphasis, unnaturally clean or constant room sound, cut-off high frequencies"],
  ],
};

export const REF_SURVIVAL: Ref = {
  title: "What survives a re-share (general table)",
  head: ["Clue", "After platform compression", "After a screenshot or screen recording"],
  rows: [
    ["File metadata and digital passport (C2PA)", "Often lost", "Lost"],
    ["Fine pixel and noise patterns", "Weakened", "Mostly lost"],
    ["Visible clues (I1–I5, V1–V4)", "Survive", "Survive"],
    ["Hidden watermark such as SynthID", "Usually survives", "Often survives"],
  ],
};

export const REF_CONTEXT: Ref = {
  title: "Content versus context manipulation",
  head: ["Type", "What happened", "How to check"],
  rows: [
    ["Content manipulated", "Pixels or audio edited or generated", "Checklists I1–I6, V1–V6, A1–A5"],
    ["Reused media", "Genuine media taken from another time or event", "Reverse search for earlier copies"],
    ["Misleading caption or place", "Genuine media, false location or claim", "Check visible clues against maps and news"],
    ["Wrong attribution or clipping", "Genuine clip, wrong speaker or cut to change meaning", "Find and compare the full original"],
    ["Hybrid / cross-modal", "Genuine video paired with synthetic audio or overlay", "Trace the original video AND run A1–A5"],
  ],
};

export const REF_EVIDENCE: Ref = {
  title: "Evidence levels",
  head: ["Level", "What it takes"],
  rows: EVIDENCE_LEVELS.map((l) => [l.label, l.hint ?? ""]),
};

export const REF_SIGNALS: Ref = {
  title: "What each signal proves",
  head: ["Signal", "A positive result proves", "It cannot prove"],
  rows: [
    ["Digital passport (C2PA)", "Who signed the file, and that it hasn't changed since", "That the scene is real or the claim is true; anything about files without one"],
    ["Hidden watermark (e.g. SynthID)", "The content came from a participating AI tool", "That unmarked content is human-made"],
    ["AI detector score", "The content resembles the fakes the detector was trained on", "Anything about new generators, heavy compression or untested languages"],
  ],
};

export const REF_WARNINGS: Ref = {
  title: "Warning signs (amber / red)",
  head: ["Signal", "Amber", "Red"],
  rows: [
    ["Flag rate vs the same hour last week", "+30%", "+60%"],
    ["Model-human disagreement on spot-checks", "Over 10%", "Over 15% for 30 minutes"],
    ["Appeal overturn rate", "1.5x normal", "2x normal"],
    ["p95 response time", "Over 80% of SLA", "Over SLA"],
    ["Rate-limit or quota errors", "Any sustained errors", "Over 1% of calls"],
    ["Share of unrecognised language or script", "Up 5 points", "Up 10 points"],
  ],
};

export const REF_FALLBACK: Ref = {
  title: "Fallback levels",
  head: ["Level", "What changes", "Switch when"],
  rows: [
    ["L0 Normal", "Automation at standard settings; 2% spot-checked", "Default"],
    ["L1 Elevated", "Stricter automation; 5% spot-checked; human-only content strictly enforced", "Incident declared, or any signal at amber"],
    ["L2 Degraded", "Lighter model for triage only; no automatic removals; label or reduce reach instead", "p95 past SLA, rate limits hit, or cost past budget"],
    ["L3 Human-first", "Affected content goes straight to human review", "Disagreement over 15% for 30 minutes, or appeal overturns double"],
    ["L4 Contain", "Friction on sharing unverified posts; legal and communications brought in", "Risk of real-world harm at scale"],
  ],
};

export const REF_ROLES: Ref = {
  title: "Incident roles",
  head: ["Role", "Responsible for"],
  rows: ROLES.map((r) => [r.label, r.hint ?? ""]),
};

export const REF_ERRORS: Ref = {
  title: "Error codes",
  head: ["Code", "Where the AI got lost", "Example"],
  rows: rows(ERROR_CODES),
};

export const REF_BARS: Ref = {
  title: "Example quality bars and sample tiers",
  head: ["Measure", "Bar", "If missed"],
  rows: [
    ["Precision on automatic removals", "≥ 90%", "Raise the threshold; route to human review"],
    ["Wrongful flags (upper end of the 95% range)", "≤ 3%", "Automatic removal off; native review"],
    ["Agreement with native reviewers", "Kappa ≥ 0.70 (lab) / 0.75 (bar)", "Retune for that language"],
    ["Tier 1, directional pilot", "About 190 real items", "Triage and human-assisted routing only"],
    ["Tier 2, enforcement sign-off", "About 750 real items", "Needed before automatic removals"],
  ],
};

export const REF_RULES: Ref = {
  title: "Core rules (check dates in the Living Regional Rules Annex)",
  head: ["Region", "AI content labelling", "Political ads"],
  rows: [
    ["EU", "AI Act Art. 50: deepfakes must be disclosed; Art. 50(4) limits disclosure for evidently artistic, satirical or fictional work", "Regulation 2024/900: label plus sponsor, cost and targeting notice, since 10 Oct 2025"],
    ["India", "IT Rules: prominent labels on synthetic content; faster takedowns", "Via the Annex"],
    ["China", "AI labelling rules: visible and hidden labels", "Via the Annex"],
    ["US and UK", "State deepfake and election laws; Online Safety Act", "Via the Annex"],
    ["Any", "The rules of the place where content is shown apply, not where it was made", ""],
  ],
};

export const REF_RECORD: Ref = {
  title: "The six-part decision record, plus DSA and version log",
  head: ["Part", "What goes in it"],
  rows: [
    ["1. Observed", "What was seen, with clue IDs and the case reference"],
    ["2. Evidence level", "Confirmed, Strong, Moderate, Inconclusive or No evidence, and why"],
    ["3. Policy clause", "The clause or article applied"],
    ["4. Exceptions considered", "Satire, art, news value, public interest, and what you decided"],
    ["5. Proportionality", "Why this action and not a lighter one"],
    ["6. Appeal", "How the user can appeal"],
    ["DSA", "Whether automation was used; the restriction's type, region and duration"],
    ["Version log", "Model name and version, prompt or policy-prompt version, detector versions and thresholds, timestamp"],
  ],
};
