import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/PageTitle";
import { QuestionList, StatusBadge, fmtDate } from "@/components/custom-course/Parts";
import { ScriptDesk, type DeskLesson } from "@/components/custom-course/ScriptDesk";
import { AutoRefresh } from "@/components/custom-course/Tabs";
import { requireAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/db/client";
import { briefOf, getRequest, listDocs, listLessons, loadProfile } from "@/lib/custom-course/data";
import { LESSON_LABEL, LEVEL_LABEL, lessonStatus, parseGlossary, readQuestions, readScript, scriptToText, videoLook } from "@/lib/custom-course/rules";
import { fileLink } from "@/lib/custom-course/storage";

// Writing a script runs inside the action (about a minute); quizzes run after the response.
export const maxDuration = 300;

function Swatch({ label, hex }: { label: string; hex: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="size-6 rounded border border-line/30" style={{ background: hex }} />
      <span className="text-xs"><span className="block text-muted">{label}</span><span className="font-mono">{hex}</span></span>
    </div>
  );
}

/** One custom course for the Klymb team: the company's brand for video, then each video's script, files and quiz. */
export default async function AdminCustomCoursePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const sql = db();
  const r = sql ? await getRequest(sql, null, id) : null;
  if (!sql || !r) notFound();
  const [lessons, profile, docs, library] = await Promise.all([
    listLessons(sql, r.id), loadProfile(sql, r.company_id), listDocs(sql, r.company_id, r.id), listDocs(sql, r.company_id, null),
  ]);
  const brief = briefOf(r);
  const look = videoLook(profile, "#e0464d");
  const glossary = parseGlossary(profile.glossary);
  const final = readQuestions(r.final_assessment);
  const working = lessons.some((l) => (l.video_key && !readQuestions(l.quiz).length && !l.quiz_error));

  const desk: DeskLesson[] = lessons.map((l) => {
    const lines = readScript(l.script);
    const st = lessonStatus(l);
    return {
      id: l.id, no: l.no, title: l.title, objective: l.objective, facts: l.facts, status: st, statusLabel: LESSON_LABEL[st],
      scriptText: scriptToText(lines), scriptStatus: l.script_status, scriptError: l.script_error,
      lines: lines.length, sourced: lines.filter((x) => x.source).length,
      videoUrl: l.video_key ? fileLink(l.video_key) : null, srtUrl: l.srt_key ? fileLink(l.srt_key) : null,
      quiz: readQuestions(l.quiz), quizError: l.quiz_error,
    };
  });

  return (
    <>
      {working && <AutoRefresh seconds={8} />}
      <Link href="/admin/custom-courses" className="text-sm font-bold underline underline-offset-4">← Custom courses</Link>
      <div className="mt-4">
        <PageTitle eyebrow={r.company_name} title={r.title} intro={`${LEVEL_LABEL[brief.level]} · ${lessons.length || brief.videos || "auto"} videos · requested ${fmtDate(r.created_at)}${r.approved_at ? ` · approved ${fmtDate(r.approved_at)}` : ""}`} actions={<StatusBadge status={r.status} />} />
      </div>

      <div className="mb-8 grid gap-4 lg:grid-cols-3">
        <section className="border border-line/30 bg-white p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold">Brief</h2>
          <p className="mt-2 whitespace-pre-line text-sm">{brief.goal}</p>
          {brief.audience && <p className="mt-2 text-sm text-muted">Audience: {brief.audience}</p>}
          {profile.tone && <p className="mt-1 text-sm text-muted">Tone: {profile.tone}</p>}
          {profile.avoid && <p className="mt-1 text-sm text-muted">Never say: {profile.avoid}</p>}
          <p className="mt-3 text-xs text-muted">{docs.length} course document{docs.length === 1 ? "" : "s"} · {library.length} in the company library: {[...docs, ...library].map((d) => d.name).join(", ") || "none"}</p>
        </section>
        <section className="border border-line/30 bg-white p-5">
          <h2 className="text-sm font-semibold">Brand for video</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div><dt className="text-xs text-muted">Header</dt><dd>{profile.video_header || `${r.company_name} · Training`}</dd></div>
            <div><dt className="text-xs text-muted">Name, as spoken</dt><dd>{profile.spoken_name || r.company_name}</dd></div>
          </dl>
          <div className="mt-3 flex gap-5"><Swatch label="Primary" hex={look.primary} /><Swatch label="Accent" hex={look.accent} /></div>
          {glossary.length > 0 && (
            <details className="mt-3">
              <summary className="cursor-pointer text-xs font-bold">Glossary · {glossary.length}</summary>
              <ul className="mt-2 space-y-1 text-xs">{glossary.map((g) => <li key={g.term}><b>{g.term}</b>{g.said && <span className="text-muted"> (say “{g.said}”)</span>}: {g.meaning}</li>)}</ul>
            </details>
          )}
        </section>
      </div>

      {r.status === "producing" || r.status === "delivered" ? (
        <>
          <ScriptDesk requestId={r.id} lessons={desk} />
          {brief.quiz.final && (
            <section className="mt-6 border border-line/30 bg-white p-5">
              <h2 className="text-sm font-semibold">Final assessment {final.length ? `· ${final.length} questions` : ""}</h2>
              {final.length ? <details className="mt-3"><summary className="cursor-pointer text-sm font-bold">Show</summary><div className="mt-3"><QuestionList questions={final} /></div></details>
                : <p className="mt-2 text-sm text-muted">{r.final_error ?? "Written once every video is in."}</p>}
            </section>
          )}
        </>
      ) : (
        <p className="border-2 border-dashed border-line/40 p-6 text-sm text-muted">The company hasn&apos;t approved an outline yet. Production starts here once they do.</p>
      )}
    </>
  );
}
