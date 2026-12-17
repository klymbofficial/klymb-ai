/**
 * Lab 1.6 (user, 17 Dec): the real Module 1 lab from the client's Drive
 * folder (1-Lab/lab.html and lab-answer-key.json), run as a workbench like
 * that page (LabWorkbench.tsx): pick an input for each of six methods and
 * "generate" its sample, inspect it and log it; then a blind hunt of nine
 * unlabelled items, where an item is right only when its method and its
 * category both are, and 6 of 9 passes. Practice, not needed for the module.
 * One person, not a pair; typed notes are optional and never scored.
 *
 * Media in R2 under trust-ops/1-6/ (see src/lib/trust-ops/media.ts). Every
 * sample has three versions (s1-1…s1-3). The hunt's items are named h1…h9
 * so the name gives nothing away, each with three versions where the method
 * has them: the hunt shows one the learner didn't generate (HUNT_SOURCE,
 * server-side only).
 */
import type { CaseMedia, Choice, Lab } from "./types";
import { AUDIO_CHECKS, REF_CHECKLISTS, REF_METHODS } from "./reference";

export const METHODS: Choice[] = [
  { id: "gan", label: "GAN face" },
  { id: "diffusion", label: "Diffusion image" },
  { id: "inpaint", label: "Inpainting" },
  { id: "faceswap", label: "Face swap" },
  { id: "lipsync", label: "Lip-sync" },
  { id: "t2v", label: "Text-to-video" },
  { id: "voice", label: "Voice clone" },
];
export const NOT_AI: Choice = { id: "none", label: "Not AI" };

export const CATEGORIES: Choice[] = [
  { id: "authentic", label: "Authentic" },
  { id: "crude", label: "Crude edit" },
  { id: "edited", label: "AI-edited" },
  { id: "synthetic", label: "Fully synthetic" },
];

/** The hunt: item, file stem, method, bucket, the sample it shares versions with, why. */
const HUNT: [string, string, string, string, string | null, string][] = [
  ["H1", "h1", "voice", "synthetic", "S6", "No breaths, silent black gaps with no room sound, nothing above about 12 kHz and flat emphasis: a voice clone. Nothing was recorded, so it is fully synthetic. Common mistake: calling it real. People catch fake voices only about 3 times in 4: use the spectrogram, and for money or access, call back on a known number."],
  ["H2", "h2", "none", "crude", null, "The same lantern appears twice, a hard-edged copy pasted onto the dark left wall: ordinary copy-paste in an editor, with no AI artefacts. Common mistake: calling it AI-edited. Copy and paste in a normal editor is a crude edit."],
  ["H3", "h3", "faceswap", "edited", "S4", "A seam at the jaw and hairline, a face softer and a different tone from the neck and ears, slipping on a head turn: a face swap. The body, room and movement are real, so AI-edited. Common mistake: calling it fully synthetic."],
  ["H4", "h4", "diffusion", "synthetic", "S2", "Garbled lettering, hands that merge or hold nothing, faces in a crowd melting together, plastic-smooth skin: a diffusion image, fully synthetic. Common mistake: trusting smooth skin alone; it can be a beauty filter. Check text and hands."],
  ["H5", "h5", "t2v", "synthetic", null, "Objects change shape or vanish between frames, flicker, and details (cups, faces, cars) don't stay the same: text-to-video. Every frame was generated, so fully synthetic. Common mistake: calling it a face swap or real. Check what stays consistent over time."],
  ["H6", "h6", "gan", "synthetic", "S1", "Smeared or repeating texture in hair and background, earrings or glasses that don't match, a warped background with odd shapes at the edges: a GAN face, fully synthetic. Common mistake: calling it a real photo. GAN faces look real at first glance."],
  ["H7", "h7", "none", "authentic", null, "Even blockiness across the whole frame is normal compression, and there is no method-specific clue anywhere: a real photo. Common mistake: calling it AI. Low quality is not a generation clue."],
  ["H8", "h8", "lipsync", "edited", "S5", "Lips never close on p, b and m, the mouth is blurrier than the face, the teeth are one white strip: lip-sync. Only the mouth was changed, so AI-edited. Common mistake: calling it a face swap. Here the face edges are clean."],
  ["H9", "h9", "inpaint", "edited", "S3", "One patch softer and less grainy than the rest of the night photo, with a seam or halo at its edge: inpainting, so AI-edited. Common mistake: calling it fully synthetic. Most of the photo is real."],
];

/** Which sample each hunt item shares its versions with (server-side only: it gives the method away). */
export const HUNT_SOURCE: Record<string, string | null> = Object.fromEntries(HUNT.map(([ref, , , , src]) => [ref, src]));

const audio = (stem: string): CaseMedia[] => [{ name: `${stem}.mp3`, alt: "An audio recording" }, { name: `${stem}-spectrogram.png`, alt: "The recording's spectrogram" }];
const one = (stem: string, ext: string): CaseMedia[] => (ext === "mp3" ? audio(stem) : [{ name: `${stem}.${ext}`, alt: ext === "mp4" ? "A video clip" : "A photo" }]);
const EXT: Record<string, string> = { voice: "mp3", faceswap: "mp4", t2v: "mp4", lipsync: "mp4", none: "jpg", diffusion: "jpg", gan: "jpg", inpaint: "jpg" };
const huntItem = ([ref, stem, method]: (typeof HUNT)[number]) =>
  method === "none"
    ? { id: ref, text: ref, files: one(stem, "jpg") }
    : { id: ref, text: ref, files: one(`${stem}-2`, EXT[method]), variants: [1, 2, 3].map((v) => one(`${stem}-${v}`, EXT[method])) };

/** A sample's three inputs, as lab.html offers them. */
const inputs = (stem: string, ext: string, labels: string[]) => labels.map((label, i) => ({ label, files: one(`${stem}-${i + 1}`, ext) }));

const bucketQ = (id: string, ref: string, key: string, why: string) => ({
  id, kind: "choice" as const, group: "inspect", prompt: `${ref}: which category is it?`, options: CATEGORIES, key, why,
});

const SAMPLES = [
  { ref: "S1", key: "s1", title: "GAN face", media: "image" as const, ext: "jpg", where: "Fine detail, accessories, background, image edges", bucket: "synthetic", inputs: ["Face 1: woman, earrings", "Face 2: man, glasses", "Face 3: woman, outdoors"], description: "Look for: smeared or repeating texture in hair and background; earrings or glasses that don't match; a warped or melting background, often with distorted shapes at the image edges.", why: "A GAN invents the whole face: nothing was recorded, so it is fully synthetic. GAN faces look very real at first glance; check accessories, hair detail and the background edges before trusting a profile photo." },
  { ref: "S2", key: "s2", title: "Diffusion image", media: "image" as const, ext: "jpg", where: "Text, hands, shadows", bucket: "synthetic", inputs: ["Protest crowd with a hand-painted banner", "Two office workers shaking hands at a glass door", "Woman on a phone at a train station departure board"], description: "Look for: garbled lettering on banners and boards; hands that merge or hold nothing; faces in a crowd melting together; plastic-smooth skin.", why: "Every pixel was generated from a text prompt, so it is fully synthetic. Smooth skin alone isn't enough (it can be a beauty filter): check text and hands." },
  { ref: "S3", key: "s3", title: "Inpainting", media: "image" as const, ext: "jpg", where: "Edges of the changed area", bucket: "edited", inputs: ["Arcade photo: replace a shop sign", "Arcade photo: remove a bag from the floor", "Arcade photo: add a sale banner"], description: "Look for: an edited patch softer, smoother or less grainy than the rest of the photo; a seam or halo at its edge; lighting that doesn't match the scene.", why: "Only one patch of a real photo was regenerated, so it is AI-edited, not fully synthetic. Calling inpainting fully synthetic is a common trap." },
  { ref: "S4", key: "s4", title: "Face swap", media: "video" as const, ext: "mp4", where: "Jawline, hairline, head turn", bucket: "edited", inputs: ["Face A onto Person B, grey studio", "Face A onto Person B, light studio", "Face A onto Person B, outdoors"], description: "Look for: a blending line at the jaw and hairline; a face softer and a different skin tone from the neck and ears; the face slipping out of place when the head turns.", why: "The body, room and movement are real; only the face is generated. AI-edited, not fully synthetic." },
  { ref: "S5", key: "s5", title: "Lip-sync", media: "video" as const, ext: "mp4", where: "Mouth, teeth, p/b/m sounds", bucket: "edited", inputs: ["Line: \u201cPut the budget on the board before the bank meeting\u201d, take 1", "Same line, take 2", "Same line, take 3"], description: "Look for: lips that never close on p, b and m (\u201cPut\u201d, \u201cbudget\u201d, \u201cboard\u201d, \u201cbank\u201d, \u201cmeeting\u201d); a mouth blurrier than the face; teeth as one white strip.", why: "Only the mouth is changed to match new audio, so it is AI-edited. It isn't a face swap: the face edges are clean." },
  { ref: "S6", key: "s6", title: "Voice clone", media: "audio" as const, ext: "mp3", where: "Breaths, room sound, top of the spectrogram", bucket: "synthetic", inputs: ["Script: urgent money transfer request", "Script: request to share a login code", "Script: neutral team update"], description: "Listen for: no breaths between phrases; gaps completely silent (black on the spectrogram) with no room sound; flat, even emphasis. On the spectrogram: nothing above about 12 kHz.", why: "Nothing was recorded: the whole voice is generated, so it is fully synthetic. People catch fake voices only about 3 times in 4; use the spectrogram, and for money or access requests, call back on a known number." },
];

/** What a sample's panel shows above its inputs: where to look first. */
export const SAMPLE_WHERE: Record<string, string> = Object.fromEntries(SAMPLES.map((x) => [x.ref, x.where]));

const optional = (id: string, label: string, hint: string) => ({ id, label, hint, min: 0 });

export const lab16: Lab = {
  no: "1.6",
  slug: "1-6",
  module: 1,
  moduleTitle: "Media Forensics I",
  title: "Make a fake, then catch it",
  minutes: 30,
  summary: "Pick the inputs for six fakes, inspect where each one breaks, then identify nine unlabelled items without being told the method.",
  setup: "Every way of faking a photo, video or voice breaks in its own way. Here you generate one fake per method, from inputs you choose, so you learn exactly where each one breaks. Then you hunt for the method behind nine items you have never seen. An item counts as right when both its method and its category are right; 6 of 9 passes. Practice: it isn't needed to finish the module.",
  reference: [REF_METHODS, ...REF_CHECKLISTS],
  sections: [
    {
      title: "Pick and inspect",
      brief: "Choose an input, generate the sample, and look where that method breaks. Log a category and how sure you are; notes are optional.",
      cases: SAMPLES.map((x) => ({ ref: x.ref, title: x.title, media: x.media, description: x.description, inputs: inputs(x.key, x.ext, x.inputs) })),
      tasks: [
        ...SAMPLES.map((x) => bucketQ(`b-${x.key}`, `${x.ref} ${x.title}`, x.bucket, x.why)),
        { id: "a-s6", kind: "tag", group: "inspect", prompt: "S6 voice clone: which audio checks fail? (A5 is an action, not a finding: leave it out.)", options: AUDIO_CHECKS.filter((c) => c.id !== "A5"), key: ["A1", "A2", "A3", "A4"], why: "No breaths (A1), flat emphasis (A2), silent gaps with no room sound (A3) and nothing above about 12 kHz (A4). On its own the cut-off proves little, since phone codecs cut the highs too; it counts here because three other checks fail with it." },
        {
          id: "s6-next", kind: "choice", group: "inspect",
          prompt: "A voice note like S6, in your manager's voice, asks finance to pay a new supplier today. What is the next step?",
          options: [
            { id: "callback", label: "Call the manager back on a number already on file and confirm before anything is paid" },
            { id: "reply", label: "Reply to the voice note and ask the sender to confirm" },
            { id: "detector", label: "Run it through a voice-clone detector and pay if the score is low" },
            { id: "pay", label: "Pay: the voice clearly matches" },
          ],
          key: "callback",
          critical: ["pay"],
          why: "A5: call back on a known number. Replying reaches whoever sent the fake; a detector score is one signal, never a decision; paying on a familiar voice is exactly what voice-clone fraud relies on, so it fails the lab.",
        },
        {
          id: "case-log", kind: "record", group: "notes", points: 0,
          prompt: "Your case log (optional notes, not scored).",
          fields: SAMPLES.flatMap((x) => [optional(`${x.key}-input`, `${x.ref} input`, ""), optional(`${x.key}-found`, `${x.ref} clue found`, "What and where"), optional(`${x.key}-missing`, `${x.ref} clue expected but not found`, ""), optional(`${x.key}-confidence`, `${x.ref} confidence`, "")]),
          model: [], why: "",
        },
      ],
    },
    {
      title: "Blind hunt",
      brief: "Nine items you haven't seen, with no labels and two that may not be AI at all. For each, name the method and the category, and how sure you are. No detectors or reverse search: eyes and ears only.",
      tasks: [
        {
          id: "hunt-method", kind: "sort", group: "method", confidence: true,
          prompt: "Which method made each item?",
          buckets: [...METHODS, NOT_AI],
          items: HUNT.map(huntItem),
          key: Object.fromEntries(HUNT.map(([ref, , m]) => [ref, m])),
          itemWhy: Object.fromEntries(HUNT.map(([ref, , , , , why]) => [ref, why])),
          why: "",
        },
        {
          id: "hunt-bucket", kind: "sort", group: "category",
          prompt: "And which category is each in?",
          buckets: CATEGORIES,
          items: HUNT.map(([ref]) => ({ id: ref, text: ref })),
          key: Object.fromEntries(HUNT.map(([ref, , , b]) => [ref, b])),
          why: "Authentic: H7, real but compressed. Crude edit: H2, ordinary copy-paste. AI-edited: H3, H8, H9, a real recording with one part changed. Fully synthetic: H1, H4, H5, H6, where nothing was ever recorded.",
        },
        {
          id: "hunt-clues", kind: "record", group: "notes", points: 0,
          prompt: "The clue that told you (optional, not scored).",
          fields: HUNT.map(([ref]) => optional(ref, `${ref} clue`, "What and where")),
          model: [], why: "",
        },
      ],
    },
  ],
  pass: [
    { group: "hunt", label: "Blind hunt: method and category both right on 6 of 9", need: 66, bothRight: ["hunt-method", "hunt-bucket"] },
  ],
};
