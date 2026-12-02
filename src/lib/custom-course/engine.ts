import "server-only";
import type { Db } from "@/lib/db/client";
import { designOutline, writeFinal, writeLessonQuiz, writeScript } from "@/lib/custom-course/ai";
import {
  briefOf, docTexts, failOutline, finishOutline, getLesson, getRequest, listLessons, loadProfile, markDelivered,
  saveFinal, saveLessonQuiz, saveScript, scriptFailed, type LessonRow, type RequestRow,
} from "@/lib/custom-course/data";
import {
  EXPORTS, lessonStatus, LESSON_LABEL, outlineToMarkdown, readQuestions, readQuiz, readScript, scriptHash,
  STATUS_LABEL, type ExportCourse,
} from "@/lib/custom-course/rules";
import { exportLink, fileLink } from "@/lib/custom-course/storage";

/**
 * The steps of a custom course, joined up. Each step reads what it needs
 * fresh, so it can run after the response (next/server's after) or again
 * from a button, and a failure is stored on the row for the page to show.
 */

export async function runOutline(sql: Db, requestId: string): Promise<void> {
  const r = await getRequest(sql, null, requestId);
  if (!r || r.status !== "outlining") return;
  try {
    const [profile, docs] = await Promise.all([loadProfile(sql, r.company_id), docTexts(sql, r.company_id, r.id)]);
    const res = await designOutline({ companyName: r.company_name, profile, brief: briefOf(r), docs, auto: r.title_auto });
    if (!res.ok) return failOutline(sql, r.id, res.error);
    await finishOutline(sql, r.id, outlineToMarkdown(res.outline), res.gaps, { title: res.outline.title, level: res.level });
  } catch (e) {
    console.error("outline failed:", e instanceof Error ? e.message : e);
    await failOutline(sql, r.id, "Something went wrong designing the outline. Try again.");
  }
}

export async function runScript(sql: Db, lessonId: string, autoApprove = false): Promise<{ ok: boolean; error?: string }> {
  const lesson = await getLesson(sql, lessonId);
  if (!lesson) return { ok: false, error: "Video not found." };
  const r = await getRequest(sql, null, lesson.request_id);
  if (!r || r.status === "draft" || r.status === "outlining" || r.status === "outline_ready") return { ok: false, error: "This course isn't in production." };
  const [profile, docs, all] = await Promise.all([loadProfile(sql, r.company_id), docTexts(sql, r.company_id, r.id), listLessons(sql, r.id)]);
  const res = await writeScript({
    companyName: r.company_name, profile, brief: briefOf(r), docs, total: all.length,
    lesson: { no: lesson.no, title: lesson.title, objective: lesson.objective, covers: lesson.covers, facts: lesson.facts },
  });
  if (!res.ok) {
    await scriptFailed(sql, lessonId, res.error);
    return { ok: false, error: res.error };
  }
  await saveScript(sql, lessonId, res.lines, autoApprove ? "approved" : "draft");
  return { ok: true };
}

/**
 * Writes what's missing: the quiz for every video that has its video and a
 * script whose quiz is missing or stale, then the final assessment once every
 * video is in. `force` writes them all again. Marks the course delivered when
 * everything is there.
 */
export async function runAssess(sql: Db, requestId: string, force = false): Promise<{ written: number; errors: string[] }> {
  const r = await getRequest(sql, null, requestId);
  if (!r || (r.status !== "producing" && r.status !== "delivered")) return { written: 0, errors: ["This course isn't in production."] };
  const settings = readQuiz(r.quiz);
  const brief = briefOf(r);
  const lessons = await listLessons(sql, r.id);
  const errors: string[] = [];
  let written = 0;
  let quizChanged = false;

  for (const l of lessons) {
    const lines = readScript(l.script);
    if (!l.video_key || !lines.length) continue;
    const stored = l.quiz as { script_hash?: string } | null;
    if (!force && stored && stored.script_hash === scriptHash(lines) && readQuestions(stored).length) continue;
    const res = await writeLessonQuiz({ companyName: r.company_name, brief, lessonNo: l.no, title: l.title, lines, count: settings.per_lesson });
    if (res.ok) { await saveLessonQuiz(sql, l.id, res.quiz, null); written += 1; quizChanged = true; }
    else { await saveLessonQuiz(sql, l.id, null, res.error); errors.push(`Video ${l.no}: ${res.error}`); }
  }

  const allIn = lessons.length > 0 && lessons.every((l) => l.video_key && readScript(l.script).length);
  if (allIn && settings.final && (force || quizChanged || !readQuestions(r.final_assessment).length)) {
    const res = await writeFinal({
      companyName: r.company_name, brief, count: settings.final_count,
      lessons: lessons.map((l) => ({ no: l.no, title: l.title, lines: readScript(l.script) })),
    });
    if (res.ok) { await saveFinal(sql, r.id, res.final, null); written += 1; }
    else { await saveFinal(sql, r.id, null, res.error); errors.push(`Final assessment: ${res.error}`); }
  }

  if (allIn) {
    const fresh = await listLessons(sql, r.id);
    const quizzesIn = fresh.every((l) => readQuestions(l.quiz).length);
    const finalIn = !settings.final || readQuestions((await getRequest(sql, null, r.id))?.final_assessment).length > 0;
    if (quizzesIn && finalIn) await markDelivered(sql, r.id);
  }
  return { written, errors };
}

export function exportCourse(r: RequestRow, lessons: LessonRow[]): ExportCourse {
  return {
    title: r.title,
    passMark: readQuiz(r.quiz).pass_mark,
    lessons: lessons.map((l) => ({ no: l.no, title: l.title, questions: readQuestions(l.quiz) })),
    final: readQuestions(r.final_assessment),
  };
}

/** Everything about one course, as the API and the course page give it. Links are signed for 6 hours. */
export function requestDetail(r: RequestRow, lessons: LessonRow[], docs: { id: string; name: string; kind: string; chars: number }[]) {
  const ready = r.status === "producing" || r.status === "delivered";
  return {
    id: r.id,
    status: r.status,
    status_label: STATUS_LABEL[r.status],
    brief: briefOf(r),
    documents: docs,
    outline: r.outline,
    gaps: r.gaps,
    outline_error: r.outline_error,
    progress: { videos_ready: lessons.filter((l) => l.video_key).length, videos: lessons.length },
    lessons: lessons.map((l) => {
      const st = lessonStatus(l);
      return {
        id: l.id,
        no: l.no,
        title: l.title,
        objective: l.objective,
        status: st,
        status_label: LESSON_LABEL[st],
        video_url: l.video_key ? fileLink(l.video_key) : null,
        srt_url: l.srt_key ? fileLink(l.srt_key) : null,
        quiz: readQuestions(l.quiz),
      };
    }),
    final: readQuestions(r.final_assessment),
    exports: ready ? Object.fromEntries(EXPORTS.map((e) => [e.key, exportLink(r.id, r.company_id, e.key)])) : {},
    created_at: r.created_at,
    approved_at: r.approved_at,
    delivered_at: r.delivered_at,
  };
}
