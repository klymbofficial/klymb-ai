/**
 * The four 60-day challenges' content: their days, weekly modules and quizzes.
 *
 * Converted once from the challenges' source files by scripts/convert-challenges.py,
 * which also rebrands them for klymb.ai; re-run it rather than hand-editing the
 * JSON when the source changes. Server-side only in practice: the quizzes carry
 * their answers, so nothing here may reach a client component.
 */
import type { ChallengeQuiz, CurriculumDay, CurriculumModule } from "@/types/curriculum";
import { CLAUDE_READY_DAYS as CLAUDE_READY, CLAUDE_TOTAL_DAYS as CLAUDE_TOTAL } from "@/data/challenge-settings";
import claude from "./claude.json";
import artificialIntelligence from "./artificial-intelligence.json";
import softwareEngineering from "./software-engineering.json";
import dataScience from "./data-science.json";

type ChallengeContent = { days: CurriculumDay[]; modules: CurriculumModule[]; quizzes: ChallengeQuiz[] };

/**
 * The Claude bootcamp runs 30 days. claude.json still carries the old course
 * after Day 10 (Days 11 to 60), which must never reach a learner (user, 14 Dec):
 * Days 1 to 10 are kept, Days 11 to 30 are placeholders with nothing of the old
 * content (locked by lastOpenDay), and the rest is dropped, with its modules
 * and quizzes.
 */
const BEING_UPDATED = "Being updated";

function claudeContent(source: ChallengeContent): ChallengeContent {
  const ready = source.days.filter((d) => d.day <= CLAUDE_READY);
  const placeholders: CurriculumDay[] = Array.from({ length: CLAUDE_TOTAL - CLAUDE_READY }, (_, i) => {
    const day = CLAUDE_READY + 1 + i;
    return {
      day, week: Math.ceil(day / 7), kind: "build", title: BEING_UPDATED,
      mission: "This day is being rewritten. It opens once it is ready.",
      points: 0, estimateMinutes: 45, tags: [], objectives: [], concepts: [], steps: [],
      deliverable: "", reviewerChecks: "", resources: [], quiz: [],
    };
  });
  const weeks = Math.ceil(CLAUDE_TOTAL / 7);
  const modules = Array.from({ length: weeks }, (_, i): CurriculumModule => {
    const week = i + 1;
    const first = (week - 1) * 7 + 1;
    const last = Math.min(week * 7, CLAUDE_TOTAL);
    const own = source.modules.find((m) => m.week === week);
    // Weeks 1 and 2 hold the ready days; their names are the new course's. Later weeks are all placeholders.
    return week <= 2 && own ? { ...own, days: `Days ${first}–${last}` } : { week, name: BEING_UPDATED, days: `Days ${first}–${last}`, summary: "" };
  });
  return { days: [...ready, ...placeholders], modules, quizzes: source.quizzes.filter((q) => q.week <= 2) };
}

export const challengeContent = {
  claude: claudeContent(claude as ChallengeContent),
  "artificial-intelligence": artificialIntelligence as ChallengeContent,
  "software-engineering": softwareEngineering as ChallengeContent,
  "data-science": dataScience as ChallengeContent,
};

export type ChallengeSlug = keyof typeof challengeContent;
