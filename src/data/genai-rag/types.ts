import type { LessonBlock } from "@/data/trust-ops/lesson-types";

export interface Section {
  slug: string;
  title: string;
  duration?: string;
  blocks: LessonBlock[];
  lab?: {
    no: string;
    minutes?: number;
    questions?: { q: string; a: string }[];
    title: string;
    blocks: LessonBlock[];
    worksheet: string[];
    file: string;
    review: string;
  };
}
