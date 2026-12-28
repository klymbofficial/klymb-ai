import { code, video } from "../blocks";
import type { Block } from "../types";

/** Where this course's videos and posters live: R2 under vibe-code-to-production/, posters in public/. */
const POSTERS = "/videos/vibe-code-to-production";

/** One of the day's videos. `key` is its file name without .mp4 (day-04-a). */
export const clip = (key: string, title: string, minutes: number, extra: { part?: string; optional?: boolean } = {}): Block =>
  video({
    title,
    file: `${key}.mp4`,
    minutes,
    poster: `${POSTERS}/${key}-poster.jpg`,
    credit: "Hinglish narration, with subtitles on screen.",
    ...extra,
  });

/** A prompt to paste into the learner's AI tool, with a Copy button. */
export const prompt = (text: string, label = "Copy this prompt"): Block => code("text", label, text);

/** Commands for the terminal, one per line. */
export const shell = (text: string, label = "Terminal"): Block => code("bash", label, text);
