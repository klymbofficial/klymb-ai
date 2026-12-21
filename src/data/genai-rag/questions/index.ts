import { moduleCheck, q } from "@/data/trust-ops/module-types";
import type { Lab } from "@/data/trust-ops/types";
import { GENAI_PASS, GENAI_FINAL, GENAI, AGENTIC, courseInfo, type EngineeringCourse, genaiActivityName, genaiLabs } from "../catalog";
import { agenticBank } from "../../agentic-ai/questions";
import { module1 } from "./module-1";
import { module2 } from "./module-2";
import { module3 } from "./module-3";
import { module4 } from "./module-4";
import { module5 } from "./module-5";
import { module6 } from "./module-6";

// Author the correct answer first. q() assigns choice IDs after shuffling.
// Only publicLab() output may be passed to client components.
export type QuestionBank = Record<string, [prompt: string, correct: string, b: string, c: string, d: string, explanation: string][]>;
const genaiBank = { ...module1, ...module2, ...module3, ...module4, ...module5, ...module6 };

function buildActivities(course: EngineeringCourse, bank: QuestionBank) {
  const { title: courseTitle, modules } = courseInfo[course];
  function questions(key: string) {
    return bank[key].map(([prompt, right, b, c, d, why], index) =>
      q(`${key}-${index + 1}`, prompt, [right, b, c, d], 0, why));
  }

  const activities: Lab[] = modules.flatMap(({ no, title }) => {
    const assignment = moduleCheck(no, title, questions(`check-${no}`), GENAI_PASS);
    assignment.title = genaiActivityName(assignment.no);
    const practice = genaiLabs(no).map((number): Lab => ({
      no: number, slug: number.replace(".", "-"), module: no, moduleTitle: title, kind: "lab",
      title: genaiActivityName(number), minutes: 5,
      summary: "Apply what you learned in the exercise. Submit all five answers to complete the lab.",
      setup: "Choose one answer per question. You can retry the lab as often as you like.",
      sections: [{ title: "Practice", brief: "Choose the best answer.", tasks: questions(number) }],
      pass: [],
    }));
    return [...practice, assignment];
  });

  activities.push({
    no: "final", slug: "final", module: 6, moduleTitle: courseTitle, kind: "final", hideKey: true,
    tries: GENAI_FINAL.tries, title: "Final assessment", minutes: 30,
    summary: "Thirty questions covering all six modules. You need 21 correct answers to earn your certificate.",
    setup: "Answer independently. Review your choices before submitting.",
    sections: modules.map(({ no, title }) => ({
      title, brief: "Choose the best answer.", tasks: questions(`final-${no}`),
    })),
    pass: [{ group: "*", label: "21 of 30 right", need: GENAI_FINAL.mark }],
  });
  return activities;
}

export const activities = buildActivities(GENAI, genaiBank);
export const agenticActivities = buildActivities(AGENTIC, agenticBank);
export const activity = (slug: string, course: EngineeringCourse = GENAI) =>
  (course === AGENTIC ? agenticActivities : activities).find(item => item.slug === slug);
