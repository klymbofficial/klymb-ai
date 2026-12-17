"use client";

import clsx from "clsx";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { lab16CheckSample, lab16HuntFiles, submitLab, type SubmitLabResult } from "@/app/org/[slug]/(workspace)/learning/[course]/lab-actions";
import { BTN_PRIMARY, BTN_SECONDARY, PANEL } from "@/components/company/HiringParts";
import { Inline } from "@/components/company/learn/trust-ops/Inline";
import { TermHelp } from "@/components/company/learn/trust-ops/TermHelp";
import { HowThisWorks, Walkthrough } from "@/components/company/learn/trust-ops/Walkthrough";
import { SPECTROGRAM } from "@/data/trust-ops/glossary";
import { LAB_HUNT_WALK, LAB_INSPECT_WALK, LAB_MISSION_WALK, LAB_REVEAL_WALK, LAB_SAMPLE_WALK, WALK } from "@/data/trust-ops/walkthroughs";
import type { CaseFile, CaseMedia } from "@/data/trust-ops/types";
import { mediaHref, mediaOf } from "@/lib/trust-ops/media";
import { onClientLink, whereKey, type CourseWhere } from "@/lib/trust-ops/where";
import type { PublicLab, PublicTask } from "@/lib/trust-ops/scoring";

/**
 * Lab 1.6 as a workbench (user, 17 Dec: "I want the lab like" the Drive's
 * lab.html): four steps (Mission, Pick and inspect, Blind hunt, Reveal and
 * debrief), a sample list beside the sample, Generate from a chosen input,
 * zoom to 400% and frame stepping, and a case log. No timer (user, 17 Dec:
 * removed). One person, not a pair; typed notes are optional and not scored.
 * Work in progress stays in this browser; the server scores the submission
 * and records it, as for every lab.
 */

type Done = Extract<SubmitLabResult, { ok: true }>;
type Log = { input?: number; found?: string; missing?: string; bucket?: string; confidence?: string; tags?: string[]; next?: string };
type Hunt = { method?: string; bucket?: string; confidence?: string; clue?: string };
type Checked = { ok: boolean; answer: string; why: string };
type State = {
  view: number; agree: boolean; tab: number;
  pick: Record<string, number>; log: Record<string, Log>; saved: Record<string, boolean>; checked: Record<string, Checked>;
  files: Record<string, CaseMedia[]> | null; hunt: Record<string, Hunt>;
  done: Done | null; debrief: Record<string, string>;
};
const FRESH: State = { view: 0, agree: false, tab: 0, pick: {}, log: {}, saved: {}, checked: {}, files: null, hunt: {}, done: null, debrief: {} };

const STEPS = ["Mission", "Pick and inspect", "Blind hunt", "Reveal and debrief"];
const CONF = [{ id: "high", label: "High" }, { id: "medium", label: "Medium" }, { id: "low", label: "Low" }];
const DEBRIEF = [
  ["q1", "Which method was hardest to spot, and why?"],
  ["q2", "Did you find a clue that isn't on the list? Describe it."],
  ["q3", "If these files were forwarded on WhatsApp and screenshotted, which of your clues would survive? (Module 2 answers this properly.)"],
];
/** Keeps the current step or sample visible in a strip that scrolls sideways (phones). */
const intoView = (el: HTMLElement | null) => {
  const strip = el?.parentElement;
  if (el && strip && strip.scrollWidth > strip.clientWidth) strip.scrollLeft = el.offsetLeft - strip.offsetLeft - 16;
};
const FIELD = "w-full rounded-md border border-line/60 bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none";

function Chip({ on, onClick, children, disabled, tone }: { on: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean; tone?: "ok" | "bad" }) {
  return (
    <button type="button" role="radio" aria-checked={on} disabled={disabled} onClick={onClick}
      className={clsx("min-h-10 rounded-md border-2 px-3 py-1.5 text-left text-sm font-medium disabled:cursor-default",
        tone === "ok" ? "border-[#15803d] bg-[#e7f6ec] text-[#14532d]" : tone === "bad" ? "border-[#b91c1c] bg-[#fdf3f3] text-[#7a1f1f]"
        : on ? "border-ink bg-ink text-white" : "border-line/50 bg-white text-ink hover:border-ink")}>
      {children}
    </button>
  );
}

/** Finishing the "Pick and inspect" walkthrough with a sample on screen already covered the sample steps. */
const SAMPLE_COVERED = { id: WALK.labSample, target: "lab-viewer" };

function Chips({ label, options, value, onPick, disabled }: { label: string; options: { id: string; label: string }[]; value?: string; onPick: (id: string) => void; disabled?: boolean }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">{label}</p>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((o) => <Chip key={o.id} on={value === o.id} disabled={disabled} onClick={() => onPick(o.id)}>{o.label}</Chip>)}
      </div>
      {!disabled && <TermHelp labels={options.map((o) => o.label)} />}
    </div>
  );
}

// ── The viewer: zoom to 400% and drag; video frame by frame and slowed down ──

function Viewer({ files, href, label }: { files: CaseMedia[]; href: (n: string) => string; label: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const drag = useRef<{ x: number; y: number; l: number; t: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rate, setRate] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const main = files.find((f) => mediaOf(f.name)?.kind !== "image") ?? files[0];
  const kind = mediaOf(main.name)?.kind ?? "image";
  const picture = kind === "audio" ? files.find((f) => mediaOf(f.name)?.kind === "image") : kind === "image" ? main : null;

  const setZ = (z: number) => {
    setZoom(z);
    requestAnimationFrame(() => { const s = stage.current; if (s) { s.scrollLeft = (s.scrollWidth - s.clientWidth) / 2; s.scrollTop = (s.scrollHeight - s.clientHeight) / 2; } });
  };
  const step = (d: number) => { const v = vid.current; if (!v) return; v.pause(); v.currentTime = Math.max(0, Math.min(v.duration || 0, v.currentTime + d / 12)); };
  const speed = (r: number) => { setRate(r); if (vid.current) vid.current.playbackRate = r; };
  const BTN = "min-h-9 rounded border border-line/50 bg-white px-2.5 text-xs font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white";

  return (
    <figure className="overflow-hidden rounded-lg border border-line/40 bg-slate-50" aria-label={label}>
      {kind === "audio" && <audio src={href(main.name)} controls controlsList="nodownload" preload="metadata" className="w-full p-2" aria-label={main.alt} />}
      {kind === "audio" && <p className="px-3 text-xs text-muted"><b>Spectrogram:</b> {SPECTROGRAM}</p>}
      <div
        ref={stage}
        className={clsx("relative overflow-auto bg-[#111]", kind === "audio" ? "h-44 sm:h-56" : "h-64 sm:h-96", zoom > 1 && "cursor-grab")}
        onPointerDown={(e) => { if (zoom === 1 || !stage.current) return; drag.current = { x: e.clientX, y: e.clientY, l: stage.current.scrollLeft, t: stage.current.scrollTop }; stage.current.setPointerCapture(e.pointerId); e.preventDefault(); }}
        onPointerMove={(e) => { const d = drag.current; const s = stage.current; if (!d || !s) return; s.scrollLeft = d.l - (e.clientX - d.x); s.scrollTop = d.t - (e.clientY - d.y); }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
      >
        <div className="flex min-h-full items-center justify-center" style={{ width: `${zoom * 100}%`, height: zoom > 1 ? `${zoom * 100}%` : "100%" }}>
          {kind === "video"
            ? <video ref={vid} src={href(main.name)} preload="metadata" playsInline aria-label={main.alt} onContextMenu={(e) => e.preventDefault()}
                onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
                onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} onSeeked={(e) => setTime(e.currentTarget.currentTime)}
                className="h-full w-full object-contain" />
            // eslint-disable-next-line @next/next/no-img-element -- a private, signed lab file, shown as served
            : picture && <img src={href(picture.name)} alt={picture.alt} draggable={false} onContextMenu={(e) => e.preventDefault()} className="h-full w-full select-none object-contain" />}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 border-t border-line/30 bg-white p-2">
        {kind === "video" && (
          <>
            <button type="button" className={BTN} onClick={() => { const v = vid.current; if (v) { if (v.paused) v.play().catch(() => {}); else v.pause(); } }}>{playing ? "Pause" : "Play"}</button>
            <button type="button" className={BTN} aria-label="Previous frame" onClick={() => step(-1)}>◀ Frame</button>
            <button type="button" className={BTN} aria-label="Next frame" onClick={() => step(1)}>Frame ▶</button>
            {[1, 0.5, 0.25].map((r) => <button key={r} type="button" className={BTN} aria-pressed={rate === r} onClick={() => speed(r)}>{r}×</button>)}
            <span className="px-1 text-xs tabular-nums text-muted">{Math.floor(time / 60)}:{(time % 60).toFixed(1).padStart(4, "0")}</span>
          </>
        )}
        <span className="flex-1" />
        <span className="hidden text-xs text-muted sm:inline">{zoom > 1 ? "Drag to move" : "Zoom in for detail"}</span>
        {[1, 2, 4].map((z) => <button key={z} type="button" className={BTN} aria-pressed={zoom === z} onClick={() => setZ(z)}>{z * 100}%</button>)}
      </div>
    </figure>
  );
}

// ── The lab ──

export function LabWorkbench({ at, lab, preview, where, nextHref, nextLabel, homeHref, homeLabel }: {
  at: CourseWhere; lab: PublicLab; preview: boolean; where: Record<string, string>;
  nextHref: string | null; nextLabel: string; homeHref: string; homeLabel: string;
}) {
  const storeKey = `klymb-lab-1-6:${whereKey(at)}`;
  const [st, setSt] = useState<State>(FRESH);
  const [ready, setReady] = useState(false);
  const [busy, start] = useTransition();
  const [msg, setMsg] = useState("");
  const [generating, setGenerating] = useState(false);
  const [warned, setWarned] = useState(false);
  const [copied, setCopied] = useState("");
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from this browser after the first render
    try { const s = JSON.parse(localStorage.getItem(storeKey) ?? "null"); if (s) setSt({ ...FRESH, ...s }); } catch {}
    setReady(true);
  }, [storeKey]);
  useEffect(() => { if (ready) try { localStorage.setItem(storeKey, JSON.stringify(st)); } catch {} }, [st, ready, storeKey]);
  const set = (f: (s: State) => State) => setSt(f);

  const inspect = lab.sections[0];
  const huntSec = lab.sections[1];
  const cases = inspect.cases ?? [];
  const methodTask = huntSec.tasks.find((t) => t.id === "hunt-method") as Extract<PublicTask, { kind: "sort" }>;
  const bucketTask = huntSec.tasks.find((t) => t.id === "hunt-bucket") as Extract<PublicTask, { kind: "sort" }>;
  const tagTask = inspect.tasks.find((t) => t.id === "a-s6") as Extract<PublicTask, { kind: "tag" }>;
  const nextTask = inspect.tasks.find((t) => t.id === "s6-next") as Extract<PublicTask, { kind: "choice" }>;
  const categories = bucketTask.buckets;
  const items = methodTask.items;
  const href = (n: string) => mediaHref(at, lab.slug, n);
  const loggedCount = cases.filter((c) => st.saved[c.ref]).length;
  const answered = items.filter((it) => st.hunt[it.id]?.method && st.hunt[it.id]?.bucket).length;

  const go = (v: number) => {
    const to = v >= 1 && !st.agree ? 0 : v === 3 && !st.done ? 2 : v;
    set((s) => ({ ...s, view: to }));
    setMsg("");
    top.current?.scrollIntoView({ block: "start" });
  };

  const openSample = (i: number) => {
    setMsg("");
    set((s) => ({ ...s, tab: i }));
    document.getElementById("lab-top")?.scrollIntoView({ block: "start" });
  };

  // The hunt's files, once: a version of each the learner didn't generate.
  useEffect(() => {
    if (!ready || st.view !== 2 || st.files) return;
    let live = true;
    lab16HuntFiles(at, st.pick).then((f) => { if (live) { if (f) set((s) => ({ ...s, files: f })); else setMsg("The hunt couldn't load. Try again in a minute."); } });
    return () => { live = false; };
  }, [ready, st.view, st.files, st.pick, at]);

  const submit = () => {
    if (answered < items.length && !warned) { setWarned(true); setMsg(`${answered} of ${items.length} answered. Unanswered items count as wrong. Press again to submit.`); return; }
    const log: Record<string, string> = {};
    for (const c of cases) {
      const l = st.log[c.ref] ?? {}; const k = c.ref.toLowerCase();
      const inp = c.inputs?.[st.pick[c.ref] ?? -1]?.label;
      Object.assign(log, { [`${k}-input`]: inp ?? "", [`${k}-found`]: l.found ?? "", [`${k}-missing`]: l.missing ?? "", [`${k}-confidence`]: l.confidence ?? "" });
    }
    const answers = {
      ...Object.fromEntries(cases.map((c) => [`b-${c.ref.toLowerCase()}`, st.log[c.ref]?.bucket])),
      "a-s6": st.log.S6?.tags ?? [],
      "s6-next": st.log.S6?.next,
      "case-log": log,
      "hunt-method": Object.fromEntries(items.map((it) => [it.id, { bucket: st.hunt[it.id]?.method, confidence: st.hunt[it.id]?.confidence }])),
      "hunt-bucket": Object.fromEntries(items.map((it) => [it.id, { bucket: st.hunt[it.id]?.bucket }])),
      "hunt-clues": Object.fromEntries(items.map((it) => [it.id, st.hunt[it.id]?.clue ?? ""])),
    };
    start(async () => {
      const r = await submitLab(at, lab.slug, answers);
      if (!r.ok) { setMsg(r.message); return; }
      setWarned(false);
      set((s) => ({ ...s, done: r, view: 3 }));
      top.current?.scrollIntoView({ block: "start" });
    });
  };

  const stepDone = [st.agree, loggedCount === cases.length, !!st.done, !!st.done && Object.values(st.debrief).some((x) => x.trim())];

  if (!ready) return <div className={clsx(PANEL, "h-64 animate-pulse")} aria-busy="true" />;

  return (
    <div ref={top} id="lab-top" className="scroll-mt-4">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <p className="max-w-2xl text-sm text-muted">All samples were made for training only. Faces and voices belong to no real person. Real photos are from Pexels (free licence).</p>
        <HowThisWorks id={[WALK.labMission, WALK.labInspect, WALK.labHunt, WALK.labReveal][st.view] ?? WALK.labMission} />
      </div>
      <Walkthrough id={WALK.labMission} steps={LAB_MISSION_WALK} autoStart={st.view === 0} />
      <Walkthrough id={WALK.labInspect} steps={LAB_INSPECT_WALK} autoStart={st.view === 1} covers={SAMPLE_COVERED} />
      <Walkthrough id={WALK.labSample} steps={LAB_SAMPLE_WALK} autoStart={st.view === 1 && st.pick[cases[st.tab]?.ref] !== undefined} />
      <Walkthrough id={WALK.labHunt} steps={LAB_HUNT_WALK} autoStart={st.view === 2 && !!st.files} />
      <Walkthrough id={WALK.labReveal} steps={LAB_REVEAL_WALK} autoStart={st.view === 3} />

      <nav data-walk="lab-steps" aria-label="Lab steps" className="mb-5 flex gap-1 overflow-x-auto border-b border-line/30">
        {STEPS.map((s, i) => (
          <button key={s} ref={st.view === i ? intoView : undefined} type="button" onClick={() => go(i)} aria-current={st.view === i ? "step" : undefined}
            className={clsx("flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-sm font-semibold", st.view === i ? "border-red-strong text-ink" : "border-transparent text-muted hover:text-ink")}>
            <span className={clsx("grid size-6 place-items-center rounded-full text-xs", stepDone[i] ? "bg-[#15803d] text-white" : st.view === i ? "bg-ink text-white" : "bg-slate-100 text-muted")}>{stepDone[i] ? "✓" : i + 1}</span>
            {s}
          </button>
        ))}
      </nav>

      {preview && <p className="mb-4 rounded-md bg-[#e3ecfb] p-3 text-sm text-[#163d7a]">{onClientLink(at) ? "Preview: you can do the whole lab and see your score. It doesn't go on anyone's learner record." : "Preview: you can do the whole lab and see your score, but nothing is recorded."}</p>}

      {st.view === 0 && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <section className={clsx(PANEL, "p-5 sm:p-6")}>
            <h2 className="text-lg font-bold">Your mission</h2>
            <p className="mt-2 leading-7"><Inline text={lab.setup} /></p>
            <h3 className="mt-5 font-bold">Ground rules</h3>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-6">
              <li>Use only the inputs and samples in this lab.</li>
              <li>Never try these methods on public figures, colleagues who haven&rsquo;t agreed, minors, or anything sexual or violent.</li>
              <li>Nothing you generate here leaves the lab.</li>
              <li>If anything makes you uncomfortable, stop. You don&rsquo;t need to explain why.</li>
            </ol>
            <label data-walk="lab-agree" className="mt-5 flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-line/40 bg-slate-50 px-3 text-sm font-medium">
              <input type="checkbox" className="size-5 accent-[#b91c1c]" checked={st.agree} onChange={(e) => set((s) => ({ ...s, agree: e.target.checked }))} />
              I&rsquo;ve read the ground rules and agree to them.
            </label>
            <button type="button" className={clsx(BTN_PRIMARY, "mt-4 w-full sm:w-auto")} disabled={!st.agree} onClick={() => go(1)}>Start step 2: Pick and inspect <span aria-hidden="true">→</span></button>
          </section>
          <aside className="flex flex-col gap-4">
            <section className={clsx(PANEL, "p-4")}>
              <h2 className="font-bold">What you&rsquo;ll do</h2>
              <ol className="mt-2 space-y-2 text-sm">
                <li><b>2. Pick and inspect</b> · 12 min<br /><span className="text-muted">Generate six fakes; log a category and how sure you are</span></li>
                <li><b>3. Blind hunt</b> · 10 min<br /><span className="text-muted">Method, category and confidence for nine items</span></li>
                <li><b>4. Reveal and debrief</b> · 5 min<br /><span className="text-muted">Your score, the answer key, three questions</span></li>
              </ol>
            </section>
            <section className={clsx(PANEL, "p-4")}>
              <h2 className="font-bold">How to look</h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6">
                <li>Ask first: how much of this could be generated, one part or everything?</li>
                <li>Go straight to that method&rsquo;s weak spot: edges, mouth, hands, text, physics, breaths.</li>
                <li>Zoom images to 400%. Play video at 0.25× and step frame by frame.</li>
                <li>Use headphones for audio, and read the spectrogram.</li>
                <li>Two independent clues before calling something fake. One clue means low confidence.</li>
              </ul>
            </section>
          </aside>
        </div>
      )}

      {st.view === 1 && (() => {
        const c: CaseFile = cases[st.tab];
        const pick = st.pick[c.ref];
        const l = st.log[c.ref] ?? {};
        const saved = st.saved[c.ref];
        const ck = st.checked[c.ref];
        const isS6 = c.ref === "S6";
        const setLog = (p: Partial<Log>) => set((s) => ({ ...s, log: { ...s.log, [c.ref]: { ...s.log[c.ref], ...p } }, saved: { ...s.saved, [c.ref]: false } }));
        // After saving, the next sample still to log: the next one along, else any earlier one.
        const after = cases.slice(st.tab + 1).find((x) => !st.saved[x.ref]) ?? cases.find((x) => !st.saved[x.ref] && x.ref !== c.ref);
        const canSave = !!l.bucket && !!l.confidence && (!isS6 || (!!l.next && (l.tags?.length ?? 0) > 0));
        const save = () => {
          if (!canSave) { setMsg(isS6 ? "Choose a category, a confidence, the failing checks and the next step to save." : "Choose a category and a confidence to save."); return; }
          setMsg("");
          set((s) => ({ ...s, saved: { ...s.saved, [c.ref]: true } }));
          lab16CheckSample(at, `b-${c.ref.toLowerCase()}`, l.bucket!).then((r) => { if (r) set((s) => ({ ...s, checked: { ...s.checked, [c.ref]: r } })); });
        };
        return (
          <div className="grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
            <div data-walk="lab-samples" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
              {cases.map((x, i) => (
                <button key={x.ref} ref={st.tab === i ? intoView : undefined} type="button" onClick={() => { setMsg(""); set((s) => ({ ...s, tab: i })); }} aria-current={st.tab === i ? "true" : undefined}
                  className={clsx("flex min-h-11 shrink-0 items-center gap-2 rounded-md border-2 px-3 text-left text-sm font-semibold", st.tab === i ? "border-red-strong bg-red-tint" : "border-line/40 bg-white hover:border-ink")}>
                  <span className={clsx("grid size-5 shrink-0 place-items-center rounded-full border-2 text-[10px]", st.saved[x.ref] ? "border-[#15803d] bg-[#15803d] text-white" : "border-line/60")}>{st.saved[x.ref] ? "✓" : ""}</span>
                  {x.ref} · {x.title}
                </button>
              ))}
              <p className="hidden px-1 text-xs text-muted lg:block">{loggedCount} of {cases.length} samples logged</p>
            </div>

            <section className={clsx(PANEL, "min-w-0 p-5 sm:p-6")}>
              <h2 className="text-lg font-bold">{c.ref} · {c.title}</h2>
              <p className="mt-1 text-sm text-muted">Choose an input, then generate. Look first at: {where[c.ref]?.toLowerCase()}.</p>
              <div data-walk="lab-inputs" role="radiogroup" aria-label="Input" className="mt-4 grid gap-2 sm:grid-cols-3">
                {c.inputs?.map((inp, i) => (
                  <Chip key={inp.label} on={(l.input ?? pick) === i} onClick={() => setLog({ input: i })}>{inp.label}</Chip>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button data-walk="lab-generate" type="button" className={BTN_PRIMARY} disabled={generating}
                  onClick={() => {
                    const i = l.input ?? pick;
                    if (i === undefined) { setMsg("Choose an input first."); return; }
                    setMsg(""); setGenerating(true);
                    setTimeout(() => { setGenerating(false); set((s) => ({ ...s, pick: { ...s.pick, [c.ref]: i }, files: null })); }, 1100);
                  }}>
                  {generating ? "Generating…" : pick !== undefined ? "Generate again" : "Generate"}
                </button>
                <span className="text-sm text-muted" aria-live="polite">{generating ? "Generating…" : pick !== undefined ? `Generated from: ${c.inputs?.[pick]?.label}` : "Nothing generated yet"}</span>
              </div>

              {pick !== undefined && c.inputs?.[pick] && (
                <>
                  <div data-walk="lab-viewer" className="mt-4"><Viewer key={`${c.ref}-${pick}`} files={c.inputs[pick].files} href={href} label={`${c.ref} sample`} /></div>
                  {isS6 && <p className="mt-2 text-sm text-muted">Real speech has breaths, room sound in the gaps and energy right up to the top of the spectrogram.</p>}

                  <div data-walk="lab-log">
                  <h3 className="mt-6 font-bold">Log what you see</h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="text-sm font-semibold">Clue I found (what and where) <span className="font-normal text-muted">· optional</span>
                      <textarea className={clsx(FIELD, "mt-1.5 h-20")} value={l.found ?? ""} onChange={(e) => setLog({ found: e.target.value })} placeholder="e.g. jaw seam visible at 0:02 on the head turn" />
                    </label>
                    <label className="text-sm font-semibold">Clue I expected but didn&rsquo;t find <span className="font-normal text-muted">· optional</span>
                      <textarea className={clsx(FIELD, "mt-1.5 h-20")} value={l.missing ?? ""} onChange={(e) => setLog({ missing: e.target.value })} placeholder="e.g. expected a hairline seam, not visible" />
                    </label>
                  </div>
                  <div className="mt-4 flex flex-col gap-4">
                    <Chips label="Category" options={categories} value={l.bucket} onPick={(id) => setLog({ bucket: id })} />
                    <Chips label="Confidence" options={CONF} value={l.confidence} onPick={(id) => setLog({ confidence: id })} />
                    {isS6 && (
                      <>
                        <div>
                          <p className="mb-1.5 text-sm font-semibold"><Inline text={tagTask.prompt} /></p>
                          <div className="flex flex-wrap gap-2">
                            {tagTask.options.map((o) => {
                              const on = !!l.tags?.includes(o.id);
                              return <button key={o.id} type="button" role="checkbox" aria-checked={on} title={o.hint} onClick={() => setLog({ tags: on ? (l.tags ?? []).filter((x) => x !== o.id) : [...(l.tags ?? []), o.id] })}
                                className={clsx("min-h-10 rounded-md border-2 px-3 text-sm font-medium", on ? "border-ink bg-ink text-white" : "border-line/50 bg-white hover:border-ink")}>{on ? "✓ " : ""}{o.label}</button>;
                            })}
                          </div>
                        </div>
                        <div>
                          <p className="mb-1.5 text-sm font-semibold">{nextTask.prompt}</p>
                          <div role="radiogroup" aria-label="Next step" className="flex flex-col gap-2">
                            {nextTask.options.map((o) => <Chip key={o.id} on={l.next === o.id} onClick={() => setLog({ next: o.id })}>{o.label}</Chip>)}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  </div>
                  <div data-walk="lab-save" className="mt-4 flex flex-wrap items-center gap-3">
                    <button type="button" className={BTN_PRIMARY} onClick={save}>{saved ? "Saved ✓" : "Save to case log"}</button>
                    {!saved && l.bucket && <span className="text-xs text-muted">Not saved yet</span>}
                  </div>
                  {saved && ck && (
                    <div className={clsx("mt-4 rounded-md border-l-4 p-3 text-sm leading-6", ck.ok ? "border-[#15803d] bg-[#e7f6ec]" : "border-[#d97706] bg-[#fdf8f2]")}>
                      <p><b>Check yourself.</b> {ck.ok ? `${ck.answer}: you matched it.` : `It's ${ck.answer}; you chose ${categories.find((x) => x.id === l.bucket)?.label}.`} {ck.why}</p>
                      <p className="mt-1 text-muted"><Inline text={c.description} /></p>
                      <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-black/10 pt-3">
                        <span className="font-semibold text-ink">{loggedCount} of {cases.length} logged.</span>
                        {after
                          ? <button type="button" className={BTN_PRIMARY} onClick={() => openSample(cases.indexOf(after))}>Next: {after.ref} · {after.title} →</button>
                          : <button type="button" className={BTN_PRIMARY} onClick={() => go(2)}>All six logged. Go to the blind hunt →</button>}
                      </div>
                    </div>
                  )}
                </>
              )}
              {msg && <p role="alert" className="mt-3 text-sm font-semibold text-red-strong">{msg}</p>}

              <div data-walk="lab-sample-nav" className="mt-6 flex items-center justify-between gap-3 border-t border-line/25 pt-4">
                <button type="button" className={BTN_SECONDARY} disabled={st.tab === 0} onClick={() => { setMsg(""); set((s) => ({ ...s, tab: s.tab - 1 })); }}>← Previous</button>
                <span className="text-xs text-muted lg:hidden">{loggedCount} of {cases.length} logged</span>
                {st.tab < cases.length - 1
                  ? <button type="button" className={BTN_SECONDARY} onClick={() => { setMsg(""); set((s) => ({ ...s, tab: s.tab + 1 })); }}>Next sample →</button>
                  : <button type="button" className={BTN_PRIMARY} disabled={loggedCount < cases.length} onClick={() => go(2)} title={loggedCount < cases.length ? "Log all six samples first" : undefined}>Go to the blind hunt →</button>}
              </div>
            </section>
          </div>
        );
      })()}

      {st.view === 2 && (
        <div>
          <section className={clsx(PANEL, "mb-5 p-5")}>
            <h2 className="text-lg font-bold">Blind hunt</h2>
            <p className="mt-1 text-sm leading-6"><Inline text={huntSec.brief} /></p>
          </section>
          {!st.files ? (
            msg ? <p role="alert" className="text-sm font-semibold text-red-strong">{msg}</p> : <div className={clsx(PANEL, "h-48 animate-pulse")} aria-busy="true" />
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {items.map((it, i) => {
                const h = st.hunt[it.id] ?? {};
                const setH = (p: Partial<Hunt>) => set((s) => ({ ...s, hunt: { ...s.hunt, [it.id]: { ...s.hunt[it.id], ...p } } }));
                return (
                  <article key={it.id} data-walk={i === 0 ? "hunt-item" : undefined} className={clsx(PANEL, "min-w-0 p-4 sm:p-5")}>
                    <h3 className="flex items-center justify-between font-bold">Item {i + 1}{h.method && h.bucket && <span className="text-xs font-semibold text-[#15803d]">✓ Answered</span>}</h3>
                    <div className="mt-3"><Viewer files={st.files![it.id] ?? []} href={href} label={`Item ${i + 1}`} /></div>
                    <div className="mt-4 flex flex-col gap-4">
                      <Chips label="Method" options={methodTask.buckets} value={h.method} onPick={(id) => setH({ method: id })} disabled={!!st.done} />
                      <Chips label="Category" options={categories} value={h.bucket} onPick={(id) => setH({ bucket: id })} disabled={!!st.done} />
                      <Chips label="Confidence" options={CONF} value={h.confidence} onPick={(id) => setH({ confidence: id })} disabled={!!st.done} />
                      <label className="text-sm font-semibold">The clue that told you <span className="font-normal text-muted">· optional</span>
                        <input className={clsx(FIELD, "mt-1.5")} value={h.clue ?? ""} disabled={!!st.done} onChange={(e) => setH({ clue: e.target.value })} placeholder="What and where" />
                      </label>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          <div data-walk="hunt-bar" className="sticky bottom-0 z-20 -mx-4 mt-5 border-t border-line/30 bg-white/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-lg sm:border">
            <div className="flex flex-wrap items-center gap-3">
              <div className="h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-red-strong transition-all" style={{ width: `${(answered / items.length) * 100}%` }} /></div>
              <span className="text-sm font-semibold tabular-nums" aria-live="polite">{answered} of {items.length} answered</span>
              <button type="button" className={BTN_PRIMARY} disabled={busy || !st.files} onClick={() => (st.done ? go(3) : submit())}>{busy ? "Checking…" : st.done ? "See results" : "Submit and reveal answers"}</button>
            </div>
            {msg && st.files && <p role="alert" className="mt-2 text-sm font-semibold text-red-strong">{msg}</p>}
          </div>
        </div>
      )}

      {st.view === 3 && st.done && (() => {
        const r = st.done.result;
        const rule = r.rules[0];
        const score = rule?.got ?? 0;
        const mt = r.tasks.find((t) => t.id === "hunt-method");
        const bt = r.tasks.find((t) => t.id === "hunt-bucket");
        const inspectTasks = r.tasks.filter((t) => t.group === "inspect");
        const inspectRight = inspectTasks.filter((t) => t.score >= t.max - 1e-9).length;
        const logText = cases.map((c) => {
          const l = st.log[c.ref] ?? {};
          return `${c.ref} · ${c.title} · Input: ${c.inputs?.[st.pick[c.ref]]?.label ?? "-"} · Clue: ${l.found || "-"} · Not found: ${l.missing || "-"} · Category: ${categories.find((x) => x.id === l.bucket)?.label ?? "-"} · Confidence: ${l.confidence ?? "-"}`;
        }).join("\n");
        return (
          <div className="flex flex-col gap-5">
            <section data-walk="reveal-score" className={clsx(PANEL, "p-5 sm:p-6")}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <p className={clsx("shrink-0 whitespace-nowrap text-5xl font-bold tabular-nums", r.passed ? "text-[#15803d]" : "text-red-strong")}>{score}<span className="text-xl text-muted"> / {rule?.of ?? 9}</span></p>
                <div>
                  <h2 className="text-lg font-bold">{r.critical ? "Lab not passed: paying on a familiar voice fails it." : score >= 7 ? "Strong eye. You're ready for assessment 1.7." : score >= 6 ? "Passed. Review the items you missed before 1.7." : "Not passed yet. Read the answer key, then try again."}</h2>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {items.map((it, i) => { const ok = !!mt?.parts?.[i]?.ok && !!bt?.parts?.[i]?.ok; return <span key={it.id} title={ok ? "Right" : "Not right"} className={clsx("grid size-7 place-items-center rounded text-xs font-bold text-white", ok ? "bg-[#15803d]" : "bg-[#b91c1c]")}>{i + 1}</span>; })}
                  </div>
                  <p className="mt-2 text-sm text-muted">An item counts as right when both the method and the category match; 6 of 9 passes. Pick and inspect: {inspectRight} of {inspectTasks.length} right. This lab is practice; assessment 1.7 is what counts. {st.done.preview ? "Preview: nothing was recorded." : st.done.saved ? "Your result is saved." : ""}</p>
                </div>
              </div>
            </section>

            <section data-walk="reveal-key" className={clsx(PANEL, "overflow-hidden")}>
              <h2 className="border-b border-line/25 px-5 py-3 font-bold">Answer key</h2>
              <ol className="divide-y divide-line/15">
                {items.map((it, i) => {
                  const m = mt?.parts?.[i]; const b = bt?.parts?.[i]; const h = st.hunt[it.id] ?? {};
                  return (
                    <li key={it.id} className="grid gap-2 px-5 py-4 text-sm sm:grid-cols-[3rem_minmax(0,14rem)_minmax(0,1fr)]">
                      <span className={clsx("grid size-7 place-items-center rounded text-xs font-bold text-white", m?.ok && b?.ok ? "bg-[#15803d]" : "bg-[#b91c1c]")}>{i + 1}</span>
                      <div>
                        <p><span className="text-muted">You: </span><span className={m?.ok ? "text-[#14532d]" : "text-[#7a1f1f] line-through"}>{m?.got || "No answer"}</span> · <span className={b?.ok ? "text-[#14532d]" : "text-[#7a1f1f] line-through"}>{b?.got || "No answer"}</span>{h.confidence ? <span className="text-muted"> · {h.confidence}</span> : null}</p>
                        <p className="font-semibold">{m?.want} · {b?.want}</p>
                        {h.clue && <p className="mt-1 text-xs text-muted">Your clue: {h.clue}</p>}
                      </div>
                      <p className="leading-6">{m?.why}</p>
                    </li>
                  );
                })}
              </ol>
              {mt?.calibration && <p className="border-t border-line/25 px-5 py-3 text-sm text-muted">{mt.calibration}</p>}
            </section>

            <section data-walk="reveal-debrief" className={clsx(PANEL, "p-5 sm:p-6")}>
              <h2 className="font-bold">Debrief</h2>
              <p className="text-sm text-muted">One line each. Optional, and kept in this browser only.</p>
              {DEBRIEF.map(([k, q]) => (
                <label key={k} className="mt-4 block text-sm font-semibold">{q}
                  <textarea className={clsx(FIELD, "mt-1.5 h-16")} value={st.debrief[k] ?? ""} onChange={(e) => set((s) => ({ ...s, debrief: { ...s.debrief, [k]: e.target.value } }))} />
                </label>
              ))}
              <h3 className="mt-5 font-bold">Your case log</h3>
              <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap rounded-md bg-slate-50 p-3 text-xs leading-5">{logText}</pre>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button type="button" className={BTN_SECONDARY} onClick={async () => {
                  const txt = `Lab 1.6 results\nHunt score: ${score}/${rule?.of ?? 9}\n\n${logText}\n\nDebrief:\n${DEBRIEF.map(([k], i) => `${i + 1}. ${st.debrief[k] ?? ""}`).join("\n")}`;
                  try { await navigator.clipboard.writeText(txt); setCopied("Copied."); } catch { setCopied("Copy is blocked here: select the case log and copy it."); }
                }}>Copy case log and results</button>
                <span className="text-sm text-muted" aria-live="polite">{copied}</span>
              </div>
            </section>

            <div data-walk="reveal-actions" className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button type="button" className={BTN_SECONDARY} onClick={() => { setWarned(false); setMsg(""); setSt({ ...FRESH, agree: true, view: 1 }); top.current?.scrollIntoView({ block: "start" }); }}>Try again with new samples</button>
              <div className="flex flex-col gap-3 sm:flex-row">
                {homeHref !== nextHref && <Link href={homeHref} className={BTN_SECONDARY}>{homeLabel}</Link>}
                {nextHref && <Link href={nextHref} className={BTN_PRIMARY}>{nextLabel} <span aria-hidden="true">→</span></Link>}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
