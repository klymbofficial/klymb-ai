import clsx from "clsx";
import { LessonPlayer } from "@/components/company/learn/LessonPlayer";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, BTN_SECONDARY, OrgPageHead, PANEL } from "@/components/company/HiringParts";
import { DocManager } from "@/components/custom-course/DocManager";
import { DesignOutline, OutlinePanel, RemoveCourse, RewriteAssessments } from "@/components/custom-course/OutlinePanel";
import { EYEBROW, ProgressBar, QuestionList, StatusBadge, fmtDate } from "@/components/custom-course/Parts";
import { AutoRefresh } from "@/components/custom-course/Tabs";
import { requireCompany } from "@/lib/company/auth";
import { db } from "@/lib/db/client";
import { editsCustomCourses } from "@/lib/custom-course/access";
import { briefOf, getRequest, listDocs, listLessons } from "@/lib/custom-course/data";
import { requestDetail } from "@/lib/custom-course/engine";
import { briefEditable, EXPORTS, LEVEL_LABEL, readQuestions, removable } from "@/lib/custom-course/rules";

export const metadata: Metadata = { title: "Custom course", robots: { index: false, follow: false } };
// The outline and quizzes are written after the response (next/server's after), within this time.
export const maxDuration = 300;

const LESSON_TONE = { planned: "grey", script_draft: "amber", script_approved: "blue", ready: "green" } as const;

function Card({ title, children, className, action }: { title: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={clsx(PANEL, className)}>
      <div className="flex items-center justify-between gap-3 border-b border-line/20 px-5 py-3.5">
        <h2 className="text-sm font-semibold">{title}</h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

/**
 * One custom course: the brief and documents beside it, and in the middle
 * whatever its stage needs — the next step for a draft, the outline to check
 * and approve, or each video with its quiz, the final assessment and the
 * exports once it is in production.
 */
export default async function CustomCoursePage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const member = await requireCompany(slug);
  const base = `/org/${member.companySlug}/learning/custom`;
  const edits = editsCustomCourses(member);
  const sql = db();
  const r = sql ? await getRequest(sql, member.companyId, id) : null;
  if (!sql || !r) notFound();
  const [lessons, docs, library] = await Promise.all([listLessons(sql, r.id), listDocs(sql, member.companyId, r.id), listDocs(sql, member.companyId, null)]);
  const detail = requestDetail(r, lessons, docs);
  const brief = briefOf(r);
  const open = briefEditable(r.status);
  const producing = r.status === "producing" || r.status === "delivered";
  const quizzesPending = producing && lessons.some((l) => l.video_key && !readQuestions(l.quiz).length && !l.quiz_error);

  return (
    <>
      {(r.status === "outlining" || quizzesPending) && <AutoRefresh seconds={6} />}
      <OrgPageHead
        crumbs={[{ href: `/org/${member.companySlug}/learning`, label: "Upskill" }, { href: base, label: "Custom courses" }, { label: r.title }]}
        title={r.title}
        meta={
          <>
            <StatusBadge status={r.status} />
            <span>{LEVEL_LABEL[brief.level]}</span>
            <span>Requested {fmtDate(r.created_at)}</span>
            {r.approved_at && <span>Approved {fmtDate(r.approved_at)}</span>}
            {r.delivered_at && <span>Delivered {fmtDate(r.delivered_at)}</span>}
          </>
        }
        actions={edits && open && r.status !== "outlining" ? <Link href={`${base}/${r.id}/edit`} className={BTN_SECONDARY}>Edit brief</Link> : undefined}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="min-w-0 space-y-6">
          {/* Draft: the next step. */}
          {r.status === "draft" && (
            <section className={clsx(PANEL, "p-6 sm:p-8")}>
              <p className={EYEBROW}>Next step</p>
              <h2 className="display mt-2 text-2xl">Design the outline</h2>
              <p className="mt-2 max-w-xl text-sm text-muted">
                Klymb reads your brief, company profile and {docs.length + library.length} document{docs.length + library.length === 1 ? "" : "s"}, then proposes the videos with what each one teaches and where its facts come from. It takes a minute or two.
              </p>
              {r.outline_error && <p role="alert" className="mt-4 rounded-md bg-error-tint px-3 py-2 text-sm font-semibold text-error">{r.outline_error}</p>}
              {edits && <div className="mt-5"><DesignOutline slug={member.companySlug} id={r.id} hasDocs={docs.length + library.length > 0} retry={!!r.outline_error} /></div>}
            </section>
          )}

          {/* Being designed. */}
          {r.status === "outlining" && (
            <section className={clsx(PANEL, "p-6 sm:p-8")} aria-live="polite">
              <div className="flex items-center gap-3">
                <span className="size-5 animate-spin rounded-full border-2 border-line/30 border-t-red-strong" aria-hidden="true" />
                <h2 className="text-lg font-semibold">Designing your outline…</h2>
              </div>
              <p className="mt-2 max-w-xl text-sm text-muted">Klymb is reading your documents. This page updates by itself — you can leave and come back.</p>
              <div className="mt-6 space-y-3" aria-hidden="true">
                {[0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse rounded-md bg-surface/70" style={{ animationDelay: `${i * 150}ms` }} />)}
              </div>
            </section>
          )}

          {r.status === "outline_ready" && r.outline && (
            <>
              {r.outline_error && <p role="alert" className="rounded-md bg-error-tint px-3 py-2 text-sm font-semibold text-error">{r.outline_error}</p>}
              <OutlinePanel slug={member.companySlug} id={r.id} outline={r.outline} gaps={r.gaps} editable={edits} approved={false} />
            </>
          )}

          {producing && (
            <>
              <section className={clsx(PANEL, "p-5 sm:p-6")}>
                <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_16rem] sm:items-center">
                  <div>
                    <h2 className="text-base font-semibold">{r.status === "delivered" ? "Your course is ready" : "In production"}</h2>
                    <p className="mt-1 text-sm text-muted">
                      {r.status === "delivered"
                        ? "Every video, quiz and the final assessment are below, with exports for your LMS."
                        : "Klymb is scripting, recording and checking each video. Each one appears here with its quiz as soon as it's done."}
                    </p>
                  </div>
                  <ProgressBar done={detail.progress.videos_ready} total={detail.progress.videos} label="Videos ready" />
                </div>
              </section>

              <ol className="space-y-3">
                {detail.lessons.map((l, i) => {
                  const row = lessons[i];
                  return (
                    <li key={l.id} className={PANEL}>
                      <div className="flex items-start gap-4 p-5">
                        <span className={clsx("grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold tabular-nums", l.status === "ready" ? "bg-ink text-paper" : "bg-surface text-ink")}>{l.no}</span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold">{l.title}</h3>
                            <Badge tone={LESSON_TONE[l.status]}>{l.status_label}</Badge>
                          </div>
                          {l.objective && <p className="mt-1 text-sm text-muted">{l.objective}</p>}
                        </div>
                      </div>
                      {l.video_url && (
                        <div className="border-t border-line/20 p-5">
                          <div className="overflow-hidden rounded-md"><LessonPlayer key={l.video_url} src={l.video_url} title={l.title} /></div>
                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                            <a href={l.video_url} download className="font-bold underline underline-offset-4 hover:text-red-deep">Download MP4</a>
                            {l.srt_url && <a href={l.srt_url} download className="font-bold underline underline-offset-4 hover:text-red-deep">Subtitles</a>}
                          </div>
                        </div>
                      )}
                      {l.video_url && (
                        <details className="group border-t border-line/20">
                          <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3.5 text-sm font-semibold hover:bg-paper/60">
                            <span>Quiz{l.quiz.length ? ` · ${l.quiz.length} questions` : ""}</span>
                            <span className="text-muted transition-transform group-open:rotate-180" aria-hidden="true">▾</span>
                          </summary>
                          <div className="px-5 pb-5">
                            {l.quiz.length ? <QuestionList questions={l.quiz} /> : row.quiz_error ? <p className="text-sm text-error">{row.quiz_error}</p> : <p className="text-sm text-muted">Writing the quiz from this video&apos;s narration…</p>}
                          </div>
                        </details>
                      )}
                    </li>
                  );
                })}
              </ol>

              {brief.quiz.final && (
                <Card title={`Final assessment${detail.final.length ? ` · ${detail.final.length} questions · pass mark ${brief.quiz.pass_mark}%` : ""}`}>
                  {detail.final.length ? (
                    <details>
                      <summary className="cursor-pointer text-sm font-bold underline underline-offset-4">Show questions and answers</summary>
                      <div className="mt-4"><QuestionList questions={detail.final} /></div>
                    </details>
                  ) : r.final_error ? (
                    <p className="text-sm text-error">{r.final_error}</p>
                  ) : (
                    <p className="text-sm text-muted">Written across the whole course once the last video is in.</p>
                  )}
                </Card>
              )}

              <Card title="Exports">
                <p className="mb-4 text-sm text-muted">Questions for your LMS. Links work for 6 hours; reload the page for fresh ones.</p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {EXPORTS.map((e) => (
                    <a key={e.key} href={detail.exports[e.key]} download={e.file} className="flex items-center justify-between gap-3 rounded-md border border-line/30 px-3.5 py-2.5 text-sm font-semibold hover:border-ink">
                      {e.label}
                      <span className="font-mono text-[0.65rem] text-muted">{e.file.split(".").slice(1).join(".")}</span>
                    </a>
                  ))}
                </div>
                {edits && <div className="mt-5 border-t border-line/20 pt-4"><RewriteAssessments slug={member.companySlug} id={r.id} /></div>}
              </Card>
            </>
          )}
        </div>

        <aside className="space-y-6">
          <Card title="Brief">
            <dl className="space-y-3 text-sm">
              <div><dt className={EYEBROW}>What they should learn</dt><dd className="mt-1 whitespace-pre-line">{brief.goal}</dd></div>
              {brief.audience && <div><dt className={EYEBROW}>Audience</dt><dd className="mt-1">{brief.audience}</dd></div>}
              {brief.outcomes && <div><dt className={EYEBROW}>Outcomes</dt><dd className="mt-1 whitespace-pre-line">{brief.outcomes}</dd></div>}
              {brief.notes && <div><dt className={EYEBROW}>Include or avoid</dt><dd className="mt-1 whitespace-pre-line">{brief.notes}</dd></div>}
              <div className="grid grid-cols-2 gap-3 border-t border-line/20 pt-3">
                <div><dt className={EYEBROW}>Videos</dt><dd className="mt-1">{lessons.length || brief.videos || "Klymb decides"}</dd></div>
                <div><dt className={EYEBROW}>Quiz</dt><dd className="mt-1">{brief.quiz.per_lesson} per video</dd></div>
                <div><dt className={EYEBROW}>Final</dt><dd className="mt-1">{brief.quiz.final ? `${brief.quiz.final_count} questions` : "None"}</dd></div>
                <div><dt className={EYEBROW}>Pass mark</dt><dd className="mt-1">{brief.quiz.pass_mark}%</dd></div>
              </div>
            </dl>
          </Card>

          <Card title={`Documents · ${docs.length}`}>
            <DocManager slug={member.companySlug} requestId={r.id} docs={docs} editable={edits && open && r.status !== "outlining"} empty="No documents for this course." />
            {library.length > 0 && (
              <p className="mt-4 border-t border-line/20 pt-3 text-xs text-muted">
                Plus {library.length} from your <Link href={`${base}/library`} className="font-semibold text-ink underline underline-offset-2">document library</Link>.
              </p>
            )}
            {open && r.status === "outline_ready" && edits && <p className="mt-3 text-xs text-muted">Changed the documents? Regenerate the outline to use them.</p>}
          </Card>

          {edits && removable(r.status) && <div className="px-1"><RemoveCourse slug={member.companySlug} id={r.id} /></div>}
        </aside>
      </div>
    </>
  );
}
