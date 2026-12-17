import { EVIDENCE_LEVELS } from "./reference";

/**
 * Plain-word meanings for the course's terms (user, 17 Dec: "plain-word help
 * on terms"), shown beside a set of answers that uses them ("What do these
 * mean?"). One line each, in the course's own words. A meaning never says
 * which answer is right for a given item.
 */
const TERMS: Record<string, string> = {
  // The four categories
  "authentic": "Real and unchanged, apart from ordinary things like compression or cropping.",
  "crude edit": "Changed by hand in an ordinary editor (copy-paste, retouching, cutting), with no AI.",
  "ai-edited": "A real photo, video or recording with one part changed by AI: a face, a mouth, a patch.",
  "fully synthetic": "Made entirely by AI: nothing was ever photographed or recorded.",
  // The methods
  "gan face": "A face invented by a GAN, a model trained to make faces that a checker can't tell from real ones.",
  "diffusion image": "A picture generated from a written prompt by a diffusion model, the kind behind most AI image apps.",
  "inpainting": "AI regenerates one patch of a real picture: removing, replacing or adding something.",
  "face swap": "One person's face is put onto another person's head and body in a video.",
  "lip-sync": "The mouth in a real video is redrawn so it seems to say different words.",
  "text-to-video": "A whole video generated from a written prompt.",
  "voice clone": "Speech generated in a real person's voice, learned from a short sample of it.",
  "not ai": "No AI involved: either real, or edited by hand.",
  // Confidence
  "high": "Two or more independent clues agree.",
  "medium": "The clues point one way, but none is conclusive on its own.",
  "low": "A single clue, or a hunch. Look again before acting on it.",
  // Evidence levels: the course's reference table
  ...Object.fromEntries(EVIDENCE_LEVELS.map((l) => [l.label.toLowerCase(), l.hint ?? ""])),
};

/** The meaning of a term, or null when the course has none for it. */
export const meaningOf = (label: string): string | null => TERMS[label.trim().toLowerCase()] ?? null;

/** A one-line explanation of the spectrogram, shown under every one. */
export const SPECTROGRAM = "A picture of the sound: time runs left to right, pitch bottom to top, and brightness is loudness.";
