import type { Attempt } from "@/data/trust-ops/course";
import { GENAI_FINAL, genaiLabs, genaiModules } from "./catalog";

export type Step = { module: number; step: string; at: string };

export function progressOf(attempts: Attempt[], steps: Step[] = []) {
  const result = (key: string) => {
    const tries = attempts.filter(a => a.lab === key);
    return {
      tries: tries.length,
      best: tries.length ? Math.max(...tries.map(a => a.score)) : null,
      passedAt: tries.filter(a => a.passed).map(a => a.at).sort()[0] ?? null,
    };
  };
  const checks = genaiModules.map(m => result(`check-${m.no}`));
  const done = checks.filter(c => c.passedAt).length;
  const open = (no: number) => checks.slice(0, no - 1).every(c => c.passedAt);
  const final = result("final");
  const ready = done === checks.length;
  const certified = ready && !!final.passedAt;
  const has = (no: number, step: string) => steps.some(s => s.module === no && s.step === step);
  const labDone = (no: number, number: string) => has(no, "lab:" + number.replace(".", "-"));
  const missing = (no: number) => genaiLabs(no).filter(number => !labDone(no, number));
  const canAttempt = (no: number, key: string) => key === "final"
    ? ready && !certified && final.tries < GENAI_FINAL.tries : open(no) && (!key.startsWith("check-") || !missing(no).length);
  return { attempts, steps, checks, result, has, labDone, missing, done, open, final, ready, certified, canAttempt };
}

export type Progress = ReturnType<typeof progressOf>;
