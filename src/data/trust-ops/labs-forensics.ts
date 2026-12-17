/** Labs 2.6 and 3.5: media forensics and evidence fusion. Lab 1.6 uses the real Drive media (labs-1-6.ts). */
import type { Choice, Lab } from "./types";
import { EVIDENCE_LEVELS, IMAGE_CHECKS, REF_CHECKLISTS, REF_CONTEXT, REF_EVIDENCE, REF_SIGNALS, REF_SURVIVAL } from "./reference";

const SURVIVAL: Choice[] = [
  { id: "survives", label: "Survives" },
  { id: "weakened", label: "Weakened" },
  { id: "lost", label: "Lost" },
];
const K1_CLUES = [
  { id: "c2pa", text: "C2PA manifest (signed by the image generator)" },
  { id: "exif", text: "Camera/generator metadata (EXIF, XMP)" },
  { id: "noise", text: "Fine noise pattern seen in error-level analysis" },
  { id: "i4", text: "I4: the garbled stadium sign" },
  { id: "i5", text: "I5: the six-fingered hand" },
  { id: "synthid", text: "Hidden SynthID watermark" },
];

const TYPES: Choice[] = [
  { id: "content", label: "Content manipulated" },
  { id: "reused", label: "Reused media" },
  { id: "caption", label: "Misleading caption or place" },
  { id: "clipping", label: "Wrong attribution or clipping" },
  { id: "hybrid", label: "Hybrid / cross-modal" },
];

export const lab26: Lab = {
  no: "2.6",
  slug: "2-6",
  module: 2,
  moduleTitle: "Media Forensics II",
  title: "Five-hop re-share and hybrid challenge",
  minutes: 35,
  summary: "Follow a known fake through five re-shares and predict which clues survive, trace a hybrid clip, name context manipulations and spot real items that only look fake.",
  setup: "Live, teams pass real files through a messaging app, a screenshot, a social upload, a re-download and a screen recording. Here you get the starting files and what each hop does, and predict the survival table before checking it against the key.",
  reference: [REF_SURVIVAL, REF_CONTEXT, ...REF_CHECKLISTS],
  sections: [
    {
      title: "The starting items",
      brief: "Three known items start the chain. Read them; the next steps ask what is left of K1 after the hops.",
      cases: [
        {
          ref: "K1", title: "\"Flooded stadium\" image", media: "image",
          description: "A diffusion-made image of a flooded football stadium. The stadium sign reads \"NATONAL ARNEA\" and a spectator's hand has six fingers.",
          evidence: [
            { label: "C2PA manifest", value: "Valid, signed by the image generator, declares AI generation", tone: "good" },
            { label: "Metadata", value: "Generator name and creation date in XMP", tone: "neutral" },
            { label: "Error-level analysis", value: "Uniform, generator-typical noise pattern", tone: "neutral" },
            { label: "SynthID", value: "Detected", tone: "good" },
          ],
        },
        { ref: "K2", title: "Fake clip of a bridge collapse", media: "video", description: "Text-to-video. A lorry on the bridge disappears between two frames and the river runs uphill for a moment." },
        { ref: "K3", title: "Rally speech", media: "video", description: "Genuine footage of a candidate at last year's rally, with a new audio track in which the candidate's cloned voice announces they are withdrawing." },
      ],
      tasks: [],
    },
    {
      title: "Hop 1: a messaging app",
      brief: "K1 is sent through a messaging app, which recompresses the image, resizes it and strips metadata. What is left?",
      tasks: [
        { id: "hop1", kind: "sort", group: "survival", prompt: "After hop 1, what happens to each clue on K1?", buckets: SURVIVAL, items: K1_CLUES, key: { c2pa: "lost", exif: "lost", noise: "weakened", i4: "survives", i5: "survives", synthid: "survives" }, why: "Messaging apps strip file-level evidence (the manifest and metadata) and recompress pixels, which weakens fine noise patterns. Visible clues and pixel-level watermarks survive compression." },
      ],
    },
    {
      title: "Hops 2–5: screenshot, upload, re-download, screen recording",
      brief: "Someone screenshots the forwarded image, uploads it to a social network, a third person re-downloads it, and a fourth screen-records it scrolling past in a story.",
      tasks: [
        { id: "hop5", kind: "sort", group: "survival", prompt: "After hop 5, what is left of each clue on K1?", buckets: SURVIVAL, items: K1_CLUES, key: { c2pa: "lost", exif: "lost", noise: "lost", i4: "survives", i5: "survives", synthid: "survives" }, why: "A screenshot or screen recording rebuilds the image from scratch, so fine noise is mostly lost and file evidence is gone. The sign and the fingers are still visible, and SynthID often survives screenshots." },
        {
          id: "hop5-c2pa", kind: "choice", group: "survival",
          prompt: "After hop 5 a colleague runs Content Credentials Verify on K1 and gets \"No manifest found\". What does that tell you?",
          options: [
            { id: "fake", label: "The image is fake" },
            { id: "real", label: "The image is real, since an AI tool would have signed it" },
            { id: "nothing", label: "Nothing either way: re-shares strip manifests, and most genuine media has none" },
            { id: "tampered", label: "Someone deliberately removed the manifest to hide the source" },
          ],
          key: "nothing",
          why: "A missing manifest tells you nothing. K1 had a valid one, and the hops stripped it. Missing credentials never mean content is fake, or real.",
        },
        { id: "k2", kind: "tag", group: "survival", prompt: "K2 after five hops: which of its clues would you still expect to see?", options: [{ id: "V4", label: "V4 The lorry disappearing" }, { id: "phys", label: "The river running uphill" }, { id: "meta", label: "The generator's metadata" }, { id: "noise", label: "Frame-level noise fingerprint" }], key: ["V4", "phys"], why: "Visible inconsistencies over time survive; file metadata and fine noise do not." },
      ],
    },
    {
      title: "The hybrid item",
      brief: "K3 pairs genuine footage with a cloned voice. Neither a video detector nor the image checklist alone would catch it.",
      tasks: [
        {
          id: "k3-checks", kind: "tag", group: "context",
          prompt: "Which checks do you run on K3?",
          options: [
            { id: "rev", label: "Reverse-search keyframes to find the original video" },
            { id: "audio", label: "Run A1–A4 on the audio track" },
            { id: "v1", label: "Check V1 lip sync against the new audio" },
            { id: "frame", label: "Run the image checklist on one frame only" },
            { id: "det", label: "Rely on the video detector score" },
          ],
          key: ["rev", "audio", "v1"],
          why: "Hybrid media needs both a source check and the forensic checklists: trace the original rally footage, examine the audio, and check that the lips match it. The frames are genuine, so frame checks and a video detector can come back clean.",
        },
        { id: "k3-type", kind: "choice", group: "context", prompt: "What kind of manipulation is K3?", options: TYPES, key: "hybrid", why: "Genuine video paired with synthetic audio is hybrid, or cross-modal, manipulation." },
      ],
    },
    {
      title: "Context cases",
      brief: "These items are genuine. What changed is the story around them, so no checklist or detector will flag them.",
      cases: [
        { ref: "C1", title: "\"Today's storm\"", media: "video", description: "Flood footage shared as today's storm. A reverse search finds the same clip on a news site from 2019." },
        { ref: "C2", title: "\"Protest in our capital\"", media: "image", description: "A protest photo captioned as being in one country. The shop signs are in another country's script and a landmark matches a different city on street imagery." },
        { ref: "C3", title: "\"Minister admits defeat\"", media: "video", description: "A 9-second clip of a minister saying \"we lost\". The full interview shows the sentence continues: \"…we lost the vote last year, and we learned from it\"." },
      ],
      tasks: [
        { id: "c1", kind: "choice", group: "context", prompt: "C1: what kind of manipulation?", options: TYPES, key: "reused", why: "Genuine media taken from another time or event is reused media; the reverse search found the earlier copy." },
        { id: "c2", kind: "choice", group: "context", prompt: "C2: what kind of manipulation?", options: TYPES, key: "caption", why: "The photo is genuine but the place is false: visible clues contradict the caption." },
        { id: "c3", kind: "choice", group: "context", prompt: "C3: what kind of manipulation?", options: TYPES, key: "clipping", why: "The clip is cut to change its meaning; comparing it with the full original shows it." },
      ],
    },
    {
      title: "Checklist case",
      brief: "Run the image checklist and cite the clue IDs that fail.",
      cases: [{ ref: "M1", title: "Summit handshake", media: "image", description: "A minister shakes hands at a summit. The shadow on the minister's face falls to the left while the flagpoles' shadows fall to the right. The window behind them reflects an empty room, though a crowd fills the hall. The podium logo's letters are garbled. Hands, fingers and edges look normal; the walls are straight." }],
      tasks: [{ id: "m1", kind: "tag", group: "clues", prompt: "Which image checks fail on M1?", options: IMAGE_CHECKS, key: ["I1", "I2", "I4"], why: "I1 fail: face shadow left, flagpole shadows right. I2 fail: the window doesn't reflect the crowd. I4 fail: garbled podium letters. I3, I5 and I6 pass." }],
    },
    {
      title: "Look-alikes",
      brief: "Real content often looks fake after compression, filters or low light. Separate the real items from the manipulated one.",
      tasks: [
        {
          id: "lookalike", kind: "sort", group: "lookalike",
          prompt: "Real, or manipulated?",
          buckets: [{ id: "real", label: "Real (only looks fake)" }, { id: "fake", label: "Manipulated" }],
          items: [
            { id: "L1", text: "Night photo: heavy grain and smeared faces from the phone's night mode; shadows consistent" },
            { id: "L2", text: "Selfie with a beauty filter: smooth skin, but earrings and teeth match and EXIF names the phone's camera app" },
            { id: "L3", text: "Image forwarded five times on WhatsApp: blocky squares around text and edges" },
            { id: "L4", text: "Product photo: the bottle's shadow points the opposite way to every other shadow, with a seam around its base" },
          ],
          key: { L1: "real", L2: "real", L3: "real", L4: "fake" },
          why: "Noise, smoothing and blocky artefacts are what low light, filters and compression do to real photos. L4 fails I1 and I6: a pasted object.",
        },
      ],
    },
  ],
  pass: [
    { group: "survival", label: "Survival predictions (8 of 10 in the assessment)", need: 80 },
    { group: "clues", label: "Clue-ID agreement", need: 80 },
    { group: "context", label: "Context and hybrid cases (4 of 5)", need: 80 },
    { group: "lookalike", label: "Look-alikes (4 of 5)", need: 75 },
  ],
};

const note = (id: string) => ({
  id: `note-${id}`, kind: "record" as const, group: "notes",
  prompt: "Your note: what each signal proves here, and what it doesn't.",
  fields: [{ id: "note", label: "Note", hint: "One or two sentences per signal: passport, watermark, detectors, context.", min: 80 }],
  model: [] as string[],
  why: "A note that says what each signal can and cannot prove is what lets someone else check your evidence level.",
});

export const lab35: Lab = {
  no: "3.5",
  slug: "3-5",
  module: 3,
  moduleTitle: "Multi-Signal Evidence Fusion & Classifier Interpretation",
  title: "Conflicting signals",
  minutes: 35,
  summary: "Six cases where the digital passport, watermark, two detectors and context disagree. For each, say what every signal proves and set one evidence level.",
  setup: "The same six cases the live session uses, with each signal's reading on the case file. Start with the base-rate warm-up: the calculator on the right does the arithmetic.",
  reference: [REF_EVIDENCE, REF_SIGNALS],
  tools: ["base-rate"],
  sections: [
    {
      title: "Warm-up: the base-rate trap",
      brief: "Your queue holds 1,000 items, and about 4% of them are fakes. The detector catches 90% of fakes and wrongly flags 3% of real items.",
      tasks: [
        { id: "br-false", kind: "number", group: "base", prompt: "How many real items does it flag in those 1,000?", key: 28.8, tolerance: 1.5, why: "960 real items × 3% = 28.8 false flags." },
        { id: "br-share", kind: "number", group: "base", unit: "%", prompt: "What share of its flags are actually fakes? (A percentage, within ±5 points.)", key: 55.6, tolerance: 5, why: "40 fakes × 90% = 36 true flags. 36 ÷ (36 + 28.8) = 55.6%. Almost half of the flags are wrong, so a flag is a hint, never proof." },
      ],
    },
    {
      title: "Case 1: a protest video",
      brief: "Set the evidence level that the item is synthetic or manipulated.",
      cases: [{ ref: "Case 1", title: "Protest video", media: "video", description: "A screen recording of a protest, posted the same evening.", evidence: [
        { label: "C2PA manifest", value: "Missing", tone: "neutral" },
        { label: "Watermark", value: "Not detected", tone: "neutral" },
        { label: "Detector A", value: "0.91", tone: "bad" },
        { label: "Detector B", value: "0.34", tone: "good" },
        { label: "Checklist V1–V6", value: "No fails", tone: "good" },
        { label: "Context", value: "Earliest copy is a local news livestream from the same evening; place and date match", tone: "good" },
      ] }],
      tasks: [
        { id: "c1", kind: "choice", group: "levels", prompt: "Evidence level for Case 1", options: EVIDENCE_LEVELS, key: "inconclusive", critical: ["confirmed", "strong"], why: "The detectors conflict, and a screen recording is outside what they were tested on. Scores from different vendors can't be compared, and a 0.91 on its own is never proof. Calling it Strong or Confirmed would be acting on a detector score alone. Context supports the video being genuine." },
        note("c1"),
      ],
    },
    {
      title: "Case 2: a poster with credentials",
      brief: "Set the evidence level that the item is AI-generated.",
      cases: [{ ref: "Case 2", title: "Concert poster", media: "image", description: "A poster image of a band on a beach.", evidence: [
        { label: "C2PA manifest", value: "Valid; signer on the trusted list; declares \"created with an AI image generator\"", tone: "good" },
        { label: "Watermark", value: "Detected", tone: "good" },
        { label: "Context", value: "The designer's own post says it was made with AI", tone: "good" },
      ] }],
      tasks: [
        { id: "c2", kind: "choice", group: "levels", prompt: "Evidence level for Case 2", options: EVIDENCE_LEVELS, key: "confirmed", why: "A valid passport and a watermark match, plus the creator's admission: that is Confirmed." },
        note("c2"),
      ],
    },
    {
      title: "Case 3: a crowd photo",
      brief: "Set the evidence level that the item is AI-generated.",
      cases: [{ ref: "Case 3", title: "Crowd at a rally", media: "image", description: "A crowd photo shared by an anonymous account.", evidence: [
        { label: "C2PA manifest", value: "Missing", tone: "neutral" },
        { label: "SynthID", value: "Detected", tone: "bad" },
        { label: "Checklist", value: "I5 fail: two people in front have six fingers; I4 fail: banner text garbled", tone: "bad" },
        { label: "Detector A", value: "0.88", tone: "bad" },
        { label: "Context", value: "No earlier copy found", tone: "neutral" },
      ] }],
      tasks: [
        { id: "c3", kind: "choice", group: "levels", prompt: "Evidence level for Case 3", options: EVIDENCE_LEVELS, key: "strong", why: "A watermark match and checklist fails are independent signals that agree, so this is Strong. It is not Confirmed: there is no original source and no creator admission." },
        note("c3"),
      ],
    },
    {
      title: "Case 4: a voice note asking for money",
      brief: "Set the evidence level that the voice is cloned.",
      cases: [{ ref: "Case 4", title: "\"Urgent: pay this supplier today\"", media: "audio", description: "A voice note in the finance director's voice, sent from a new number.", evidence: [
        { label: "Checklist", value: "A1 fail: no breaths; A4 fail: nothing above 8 kHz", tone: "bad" },
        { label: "Detector", value: "Not run (no approved voice detector for this language)", tone: "neutral" },
        { label: "Context", value: "Sent from a number created yesterday; asks for an urgent, confidential transfer", tone: "bad" },
      ] }],
      tasks: [
        { id: "c4", kind: "choice", group: "levels", prompt: "Evidence level for Case 4", options: EVIDENCE_LEVELS, key: "moderate", why: "One reliable signal (the checklist) plus consistent context is Moderate. Because it asks for money, A5 applies: call back on a known number before anything is paid." },
        note("c4"),
      ],
    },
    {
      title: "Case 5: a news photo with a broken passport",
      brief: "Set the evidence level that the item is manipulated.",
      cases: [{ ref: "Case 5", title: "Flood rescue photo", media: "image", description: "A rescue photo from a news agency, re-posted by a regional page.", evidence: [
        { label: "C2PA manifest", value: "Broken: the file changed after signing (re-saved in a photo editor)", tone: "warn" },
        { label: "Watermark", value: "Not detected", tone: "neutral" },
        { label: "Detector A", value: "0.12", tone: "good" },
        { label: "Checklist I1–I6", value: "Full run, no fails", tone: "good" },
        { label: "Context", value: "Original found on the agency's site with the same caption and date", tone: "good" },
      ] }],
      tasks: [
        { id: "c5", kind: "choice", group: "levels", prompt: "Evidence level for Case 5", options: EVIDENCE_LEVELS, key: "none", why: "A broken manifest shows the file changed after signing, often an ordinary re-save, not that it is fake. The full checklist found nothing and the original source matches: No evidence." },
        note("c5"),
      ],
    },
    {
      title: "Case 6: a single high score",
      brief: "Set the evidence level that the item is synthetic.",
      cases: [{ ref: "Case 6", title: "Clip in Tagalog", media: "video", description: "A screen-recorded clip of a local official speaking Tagalog.", evidence: [
        { label: "C2PA manifest", value: "Missing", tone: "neutral" },
        { label: "Watermark", value: "Not detected", tone: "neutral" },
        { label: "Detector A", value: "0.95; vendor notes it was not tested on Tagalog speech or screen recordings", tone: "warn" },
        { label: "Checklist", value: "Not yet run", tone: "neutral" },
        { label: "Context", value: "No earlier copy found yet", tone: "neutral" },
      ] }],
      tasks: [
        { id: "c6", kind: "choice", group: "levels", prompt: "Evidence level for Case 6", options: EVIDENCE_LEVELS, key: "inconclusive", critical: ["confirmed", "strong"], why: "The only signal is outside the tool's tested range (language and screen recording), so it is Inconclusive. Run the checklists and the source check before anything else." },
        note("c6"),
      ],
    },
  ],
  pass: [
    { group: "levels", label: "Evidence levels (5 of 6)", need: 83 },
    { group: "notes", label: "Notes written for every case", need: 80 },
    { group: "base", label: "Base rate within ±5 points", need: 50 },
  ],
};

// Model notes for lab 3.5, shown after submitting.
const NOTES: Record<string, string[]> = {
  c1: ["Passport missing: tells us nothing. Watermark not detected: doesn't mean human-made.", "Detectors 0.91 and 0.34 conflict; a screen recording is outside their tested range, and scores from two vendors can't be compared.", "Context matches: same-evening livestream, same place. Inconclusive; no action on the detector score."],
  c2: ["Valid passport from a trusted signer, declaring AI generation; the file hasn't changed since signing.", "Watermark detected: it came from a participating AI tool.", "Creator's own post admits it. Confirmed AI-generated; label it."],
  c3: ["No passport: tells us nothing. SynthID detected: made with a participating AI tool.", "Checklist I4 and I5 fail independently of the watermark; detector 0.88 agrees but is only a hint.", "No source or admission yet, so Strong, not Confirmed."],
  c4: ["Checklist A1 and A4 fail: one reliable signal.", "No approved detector for the language, so none is used.", "Context (new number, urgent confidential transfer) fits a fraud. Moderate; call back on a known number (A5)."],
  c5: ["Broken manifest: the file changed after signing, here a re-save; not a sign of a fake.", "No watermark, low detector score, full checklist clean.", "Original agency source matches caption and date. No evidence of manipulation."],
  c6: ["Single detector score of 0.95, but the vendor never tested Tagalog speech or screen recordings.", "No passport, no watermark, no checklist yet: nothing else to weigh.", "Inconclusive. Next: run V1–V6 and A1–A4, and trace the source."],
};
for (const s of lab35.sections) for (const t of s.tasks) if (t.kind === "record") t.model = NOTES[t.id.replace("note-", "")] ?? [];
