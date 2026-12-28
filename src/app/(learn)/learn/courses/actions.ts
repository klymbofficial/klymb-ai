"use server";

import { currentEmail } from "@/auth";
import { getCourse } from "@/data/courses/registry";
import { hasCourseAccess } from "@/lib/access";
import { isPaidCourse } from "@/lib/analyst-course";
import { dayState, passingQuiz } from "@/lib/course-pace";
import { readDoneDates, writeCourseProgress } from "@/lib/course-progress";
import { checkRateLimit } from "@/lib/rate-limit";
import { IST } from "@/lib/timezone";
import { VIBE_COURSE } from "@/lib/vibe-course";
import { viewerTimeZone } from "@/lib/viewer-tz";

/**
 * Saves a module marked done or a quiz score for the signed-in learner. The
 * course and module must be real ones; the score must fit the quiz's length.
 * A module assessment's score is saved the same way, under its own slug.
 */
export async function saveCourseProgress(course: string, module: string, patch: { done?: boolean; quiz?: { score: number; total: number } }) {
  const email = await currentEmail();
  if (!email) return { ok: false as const };
  const shape = getCourse(course);
  const idx = shape ? shape.modules.findIndex((m) => m.slug === module) : -1;
  const mod = shape?.modules[idx];
  const test = shape && !mod ? (shape.groups ?? []).find((g) => g.assessment?.slug === module) : undefined;
  if (!shape || (!mod && !test)) return { ok: false as const };
  // Progress on a paid course counts toward its interview (or certificate), so only a seat holder can write it.
  if (isPaidCourse(course) && !(await hasCourseAccess(email, course))) return { ok: false as const };
  // Vibe Code to Production fails closed: a database error never saves a day for someone without the course.
  if (course === VIBE_COURSE && !(await hasCourseAccess(email, course, { failOpen: false }))) return { ok: false as const };
  const quiz = patch.quiz;
  if (quiz && !(Number.isInteger(quiz.score) && Number.isInteger(quiz.total) && quiz.total > 0 && quiz.total <= 50 && quiz.score >= 0 && quiz.score <= quiz.total)) {
    return { ok: false as const };
  }
  if (patch.done !== undefined && typeof patch.done !== "boolean") return { ok: false as const };
  const limit = await checkRateLimit("course_progress", { limit: 120, windowMinutes: 60, identity: email });
  if (!limit.allowed) return { ok: false as const };
  if (test) {
    // A module assessment: a score only, passed once the module's days are all done.
    const a = test.assessment!;
    if (!quiz || patch.done !== undefined || quiz.total !== a.questions.length) return { ok: false as const };
    const dates = await readDoneDates(email, course);
    if (!shape.modules.slice(test.from - 1, test.to).every((m) => dates[m.slug])) return { ok: false as const };
    const saved = await writeCourseProgress(email, course, module, { done: quiz.score >= a.passMark ? true : undefined, quiz });
    return { ok: saved };
  }
  if (!mod) return { ok: false as const };
  let done = patch.done;
  // A course paced one day at a time: a day is completed by passing its quiz,
  // never by marking it, and a day that hasn't opened yet takes no progress.
  if (shape.pacing === "daily") {
    const gate = passingQuiz(mod);
    if (dayState(shape, idx, await readDoneDates(email, course), new Date(), (await viewerTimeZone()) ?? IST).state !== "open") return { ok: false as const };
    done = gate && quiz && quiz.total === gate.questions.length && quiz.score >= gate.passMark! ? true : undefined;
    if (patch.done !== undefined && done === undefined && !quiz) return { ok: false as const };
  }
  const saved = await writeCourseProgress(email, course, module, { done, quiz });
  return { ok: saved };
}
