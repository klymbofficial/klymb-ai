"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createCourseAction, outlineAction, updateCourseAction } from "@/app/org/[slug]/(workspace)/learning/custom/actions";
import { BTN_PRIMARY, BTN_SECONDARY, PANEL } from "@/components/company/HiringParts";
import { DocRow, DropZone, uploadDoc } from "@/components/custom-course/DocManager";
import { FIELD, HINT, LABEL } from "@/components/custom-course/Parts";
import { LEVEL_LABEL, LEVELS, type Brief } from "@/lib/custom-course/rules";

function Section({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section className={clsx(PANEL, "grid gap-6 p-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10 lg:p-8")}>
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        {intro && <p className="mt-1 text-sm text-muted">{intro}</p>}
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  );
}

/**
 * The brief for a new course, or (with `edit`) changes to one that isn't
 * approved yet. A new course can bring documents and pasted text, read when
 * the course is saved; "Save and design outline" then starts the outline.
 */
export function CourseForm({ slug, edit, libraryCount }: { slug: string; edit?: { id: string; brief: Brief }; libraryCount: number }) {
  const router = useRouter();
  const b = edit?.brief;
  const [files, setFiles] = useState<File[]>([]);
  const [pasted, setPasted] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [finalOn, setFinalOn] = useState(b?.quiz.final ?? true);
  const base = `/org/${slug}/learning/custom`;

  async function submit(form: HTMLFormElement, design: boolean) {
    const f = new FormData(form);
    const input: Record<string, unknown> = {
      title: f.get("title"), goal: f.get("goal"), audience: f.get("audience"), level: f.get("level"),
      videos: f.get("videos"), outcomes: f.get("outcomes"), notes: f.get("notes"),
      quiz: { per_lesson: f.get("per_lesson"), final: finalOn, final_count: f.get("final_count"), pass_mark: f.get("pass_mark") },
    };
    setError(null);
    if (edit) {
      setBusy("Saving…");
      const r = await updateCourseAction(slug, edit.id, input);
      setBusy(null);
      if (!r.ok) return setError(r.error);
      router.push(`${base}/${edit.id}`);
      router.refresh();
      return;
    }
    if (pasted.trim()) input.text = pasted;
    setBusy("Saving the brief…");
    const r = await createCourseAction(slug, input);
    if (!r.ok || !r.id) { setBusy(null); return setError(r.ok ? "The course couldn't be saved." : r.error); }
    const errs: string[] = [];
    for (const [i, file] of files.entries()) {
      setBusy(`Reading ${file.name} (${i + 1} of ${files.length})…`);
      const e = await uploadDoc(slug, r.id, file);
      if (e) errs.push(e);
    }
    setWarnings(errs);
    if (design) {
      setBusy("Starting the outline…");
      const o = await outlineAction(slug, r.id);
      if (!o.ok) errs.push(o.error);
    }
    router.push(`${base}/${r.id}`);
  }

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null; void submit(e.currentTarget, submitter?.value === "design"); }}
      className="space-y-5"
      aria-busy={!!busy}
    >
      <Section title="The course" intro="What your people should be able to do after it.">
        <div>
          <label htmlFor="title" className={LABEL}>Course name</label>
          <input id="title" name="title" required maxLength={160} defaultValue={b?.title} placeholder="e.g. Handling customer data safely" className={FIELD} />
        </div>
        <div>
          <label htmlFor="goal" className={LABEL}>What should employees learn?</label>
          <textarea id="goal" name="goal" required rows={4} maxLength={4000} defaultValue={b?.goal} placeholder="Describe the skills, rules or processes, and why they matter for your company." className={FIELD} />
        </div>
        <div>
          <label htmlFor="outcomes" className={LABEL}>Outcomes <span className="font-normal text-muted">(optional)</span></label>
          <textarea id="outcomes" name="outcomes" rows={3} maxLength={4000} defaultValue={b?.outcomes} placeholder="One per line, e.g. Spot a phishing email before clicking" className={FIELD} />
        </div>
        <div>
          <label htmlFor="notes" className={LABEL}>Include or avoid <span className="font-normal text-muted">(optional)</span></label>
          <textarea id="notes" name="notes" rows={2} maxLength={4000} defaultValue={b?.notes} placeholder="Topics that must be covered, or left out" className={FIELD} />
        </div>
      </Section>

      <Section title="Learners" intro="Who it's for, and how long it should be.">
        <div>
          <label htmlFor="audience" className={LABEL}>Audience</label>
          <input id="audience" name="audience" maxLength={400} defaultValue={b?.audience} placeholder="e.g. New store staff in their first month" className={FIELD} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="level" className={LABEL}>Level</label>
            <select id="level" name="level" defaultValue={b?.level ?? "beginner"} className={FIELD}>
              {LEVELS.map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="videos" className={LABEL}>Number of videos</label>
            <select id="videos" name="videos" defaultValue={String(b?.videos ?? 0)} className={FIELD}>
              <option value="0">Let Klymb decide</option>
              {Array.from({ length: 15 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} video{n > 1 ? "s" : ""}</option>)}
            </select>
            <p className={HINT}>Each video is 3 to 5 minutes.</p>
          </div>
        </div>
      </Section>

      <Section title="Assessment" intro="A quiz after each video, and a final assessment across the course.">
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="per_lesson" className={LABEL}>Questions per quiz</label>
            <input id="per_lesson" name="per_lesson" type="number" min={2} max={10} defaultValue={b?.quiz.per_lesson ?? 4} className={FIELD} />
          </div>
          <div>
            <label htmlFor="final_count" className={LABEL}>Final assessment</label>
            <input id="final_count" name="final_count" type="number" min={5} max={50} defaultValue={b?.quiz.final_count ?? 15} disabled={!finalOn} className={FIELD} />
            <p className={HINT}>Questions</p>
          </div>
          <div>
            <label htmlFor="pass_mark" className={LABEL}>Pass mark</label>
            <div className="relative">
              <input id="pass_mark" name="pass_mark" type="number" min={40} max={100} defaultValue={b?.quiz.pass_mark ?? 70} className={`${FIELD} pr-8`} />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">%</span>
            </div>
          </div>
        </div>
        <label className="flex items-center gap-2.5 text-sm">
          <input type="checkbox" checked={finalOn} onChange={(e) => setFinalOn(e.target.checked)} className="size-4 accent-[var(--color-red-strong)]" />
          Include a final assessment
        </label>
      </Section>

      {!edit && (
        <Section title="Documents" intro="What Klymb should teach from. Company facts in the course come only from these.">
          {libraryCount > 0 && (
            <p className="rounded-md bg-[#e3ecfb] px-3 py-2 text-sm text-[#163d7a]">
              Your {libraryCount} document library file{libraryCount > 1 ? "s are" : " is"} added automatically. <Link href={`${base}/library`} className="font-bold underline underline-offset-2">See library</Link>
            </p>
          )}
          {files.length > 0 && (
            <ul className="divide-y divide-line/20 overflow-hidden rounded-lg border border-line/30 bg-white">
              {files.map((f, i) => (
                <DocRow key={`${f.name}-${i}`} doc={{ name: f.name, kind: f.name.split(".").pop()?.toLowerCase() ?? "", size: f.size }} onRemove={() => setFiles(files.filter((_, j) => j !== i))} />
              ))}
            </ul>
          )}
          <DropZone onFiles={(more) => setFiles([...files, ...more].slice(0, 25))} disabled={!!busy} compact={files.length > 0} />
          <div>
            <label htmlFor="pasted" className={LABEL}>Or paste text <span className="font-normal text-muted">(optional)</span></label>
            <textarea id="pasted" value={pasted} onChange={(e) => setPasted(e.target.value)} rows={4} className={FIELD} placeholder="Paste a policy, process or notes" />
          </div>
        </Section>
      )}

      {(error || warnings.length > 0) && (
        <div role="alert" className="rounded-md bg-error-tint px-4 py-3 text-sm font-semibold text-error">
          {error}
          {warnings.map((w) => <p key={w}>{w}</p>)}
        </div>
      )}

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-end gap-3 border-t border-line/25 bg-paper/95 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-lg sm:border sm:px-5">
        {busy && <p role="status" className="mr-auto text-sm font-semibold">{busy}</p>}
        <Link href={edit ? `${base}/${edit.id}` : base} className="px-3 text-sm font-semibold text-muted hover:text-ink">Cancel</Link>
        {edit ? (
          <button type="submit" disabled={!!busy} className={BTN_PRIMARY}>Save brief</button>
        ) : (
          <>
            <button type="submit" value="draft" disabled={!!busy} className={BTN_SECONDARY}>Save as draft</button>
            <button type="submit" value="design" disabled={!!busy} className={BTN_PRIMARY}>Save and design outline</button>
          </>
        )}
      </div>
    </form>
  );
}
