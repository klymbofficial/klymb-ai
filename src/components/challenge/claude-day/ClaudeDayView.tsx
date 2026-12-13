import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock, Cpu, Download, ExternalLink, FileOutput, Lightbulb, ListChecks,
  PencilLine, PlayCircle, Share2, Sparkles, SquareCheck, Terminal, Wrench,
} from "lucide-react";
import type { CurriculumDay, DayResource } from "@/types/curriculum";
import { Markdown } from "@/components/ui/Markdown";
import { CopyText } from "@/components/admin/CopyText";
import { DayCard } from "./DayCard";
import { GitHubMark } from "@/components/ui/BrandMarks";

const CHIPS = [
  { label: "ANTHROPIC", href: "https://www.linkedin.com/company/anthropicresearch/" },
  { label: "KLYMB AI", href: "https://www.linkedin.com/company/abtalks-on-ai/" },
] as const;

const button = "inline-flex items-center gap-2 rounded-lg bg-red px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-px hover:bg-red-press hover:shadow-md";
const muted = "text-muted";

/** "Label: the rest" → the label in bold, as app.klymb.ai's learning bullets read. */
function splitLabel(text: string): [string | null, string] {
  const i = text.indexOf(": ");
  return i > 0 && i < 60 ? [text.slice(0, i), text.slice(i + 2)] : [null, text];
}

/** A video this site plays itself (the bootcamp's own, from R2), rather than a page to open. */
const playable = (url: string) => url.startsWith("/api/claude-video/");

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/**
 * Days 0–10's guides carry the task themselves ("# Your task", or Day 0's
 * "# Step 1"), so the short step list would only repeat them (user, 5 Dec).
 * Later days' guides are an intro, and their steps stay the task.
 */
const guideHasSteps = (brief?: string) => !!brief && /^# (Your task|Step \d)/m.test(brief);

/** The guide's numbered steps, leaving out the optional, hints and troubleshooting sections. */
const guideStepCount = (brief: string) =>
  brief.split(/^# /m)
    .filter((part) => !/^(Optional|Hints|Common)/i.test(part))
    .reduce((n, part) => n + (part.match(/^\d+\. /gm)?.length ?? 0), 0);

const RESOURCE_KIND: Record<DayResource["kind"], string> = { watch: "Watch", read: "Read", use: "Tool", prep: "Prep" };

function Player({ src, title, label }: { src: string; title: string; label: string }) {
  return (
    <figure>
      <figcaption className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-ink">
        <span className="flex size-6 items-center justify-center rounded-full bg-red text-white"><PlayCircle aria-hidden="true" className="size-3.5" /></span>
        {label}
      </figcaption>
      <div className="overflow-hidden rounded-xl bg-black shadow-[0_12px_32px_rgba(131,5,11,0.18)] ring-1 ring-black/10">
        {/* Signed links expire, so the browser asks the route each time it loads the video. */}
        <video src={src} controls preload="metadata" playsInline controlsList="nodownload" className="aspect-video w-full" title={title}>
          Your browser can&apos;t play this video.
        </video>
      </div>
    </figure>
  );
}

function Glance({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-red-tint text-red [&_svg]:size-4">{icon}</span>
      <span className="min-w-0">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93]">{label}</span>
        <span className="block truncate text-sm font-semibold text-ink">{value}</span>
      </span>
    </div>
  );
}

/** A neighbouring page: its own link, since Day 0 lives apart from the numbered days. */
type NavDay = { href: string; day: number; title: string } | null;

/** A file Day 0 hands out (the starter kit), through the signed download route. */
export type DayDownload = { label: string; href: string; note: string; primary?: boolean };

/**
 * The Claude bootcamp's day page, in app.klymb.ai's design: a header, then a
 * stack of collapsible cards. The parts that act for the learner (the quick
 * quiz, the submission, the weekly quiz) come in from the page, which owns them.
 */
export function ClaudeDayView({
  entry, moduleName, totalDays, submitted, knowledgeCheck, submit, weeklyQuiz, nav, downloads, community,
}: {
  entry: CurriculumDay;
  moduleName?: string;
  /** Days in the journey, for "Day 3 of 10". */
  totalDays: number;
  submitted: boolean;
  knowledgeCheck?: ReactNode;
  /** The submission form; none on Day 0, which only asks for the self-check. */
  submit?: ReactNode;
  weeklyQuiz?: ReactNode;
  nav: { prev: NavDay; next: NavDay };
  downloads?: readonly DayDownload[];
  /** Day 0: the WhatsApp group and the "I'm joining" LinkedIn post, after the starter kit. */
  community?: ReactNode;
}) {
  const setupDay = entry.day === 0;
  const difficulty = entry.tags[0];
  const setup = entry.resources.find((r) => r.kind === "watch" && playable(r.url));
  const resources = entry.resources.filter((r) => r !== setup);
  const videos = (entry.video ? 1 : 0) + (setup ? 1 : 0);
  const topics = entry.tags.slice(1);
  const guideIsTask = guideHasSteps(entry.brief);
  const stepCount = guideIsTask ? guideStepCount(entry.brief!) : entry.steps.length;

  return (
    <div className="@container space-y-5 text-ink">
      {/* Hero */}
      <header className="relative overflow-hidden rounded-3xl bg-linear-to-br from-red-press via-red to-[#a8141b] px-6 py-8 text-white shadow-[0_18px_40px_rgba(131,5,11,0.28)] sm:px-10 sm:py-10">
        {/* The day's number, large and faint, and two soft glows: depth without a picture. */}
        <span aria-hidden="true" className="pointer-events-none absolute -top-6 right-2 font-heading text-[9rem] leading-none font-black text-white/[0.07] select-none sm:-top-10 sm:right-6 sm:text-[13rem]">
          {String(entry.day).padStart(2, "0")}
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-red-soft/25 blur-3xl" />
        <span aria-hidden="true" className="pointer-events-none absolute -top-20 right-1/3 size-56 rounded-full bg-white/10 blur-3xl" />

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 uppercase tracking-wider ring-1 ring-white/20 backdrop-blur">
              <Sparkles aria-hidden="true" className="size-3.5" /> {setupDay ? "Day 0 · Before you start" : `Day ${entry.day} of ${totalDays}`}
            </span>
            {moduleName && <span className="rounded-full px-1 text-white/75">Week {entry.week} · {moduleName}</span>}
          </div>
          <h1 className="mt-4 max-w-3xl font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl">{entry.title}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-white/85 italic sm:text-[17px]">{entry.mission}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {difficulty && <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-red">{difficulty}</span>}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/20"><Clock aria-hidden="true" className="size-3.5" />~{entry.estimateMinutes} min</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/20">{submit ? <><GitHubMark className="size-3.5" />Deliverable: GitHub + LinkedIn</> : "Free · nothing to submit"}</span>
            {submitted && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-red"><CheckCircle2 aria-hidden="true" className="size-3.5" />Submitted</span>
            )}
          </div>
        </div>
      </header>

      {/* At a glance */}
      <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
        <Glance icon={<PlayCircle aria-hidden="true" />} label="Watch" value={videos ? plural(videos, "video") : "No video"} />
        <Glance icon={<ListChecks aria-hidden="true" />} label="Do" value={plural(stepCount, "step")} />
        <Glance icon={<Cpu aria-hidden="true" />} label={setupDay ? "Tools" : "Model"} value={setupDay ? entry.tool?.name ?? "Python" : entry.tool?.description.split(/\. |\(/)[0] ?? "Claude"} />
        <Glance icon={<PencilLine aria-hidden="true" />} label="Check" value={entry.quiz.length ? plural(entry.quiz.length, "question") : submit ? "Submit" : `check.py day${entry.day}`} />
      </div>

      {(entry.video || setup) && (
        <DayCard title="Tutorial Video" subtitle="Watch first, then build along" icon={<PlayCircle aria-hidden="true" />} defaultOpen>
          <div className="space-y-6">
            {setup && <Player src={setup.url} title={setup.label} label="First: welcome & setup" />}
            {entry.video && (playable(entry.video) ? (
              <Player src={entry.video} title={`Day ${entry.day}: ${entry.title}`} label={setup ? `Then: Day ${entry.day}` : setupDay ? "Welcome & setup" : `Day ${entry.day} walkthrough`} />
            ) : (
              <a href={entry.video} target="_blank" rel="noopener noreferrer" className={button}>
                <PlayCircle aria-hidden="true" className="size-4" /> Watch the walkthrough <ExternalLink aria-hidden="true" className="size-3" />
              </a>
            ))}
          </div>
        </DayCard>
      )}

      {downloads && downloads.length > 0 && (
        <DayCard title="Downloads" subtitle="The starter kit you'll use every day" icon={<Download aria-hidden="true" />} defaultOpen>
          <ul className="grid gap-3 sm:grid-cols-2">
            {downloads.map((d) => (
              <li key={d.href}>
                {/* A plain link: the route answers with a signed file, so the browser saves or opens it. */}
                <a
                  href={d.href}
                  className={`group flex h-full items-center gap-4 rounded-xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-md ${d.primary ? "border-red/40 bg-linear-to-br from-red-tint to-white" : "border-[#E5E7EB] hover:border-red/40"}`}
                >
                  <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${d.primary ? "bg-red text-white" : "bg-red-tint text-red"}`}>
                    <Download aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-heading font-semibold group-hover:underline">{d.label}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-[#6e6e73]">{d.note}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </DayCard>
      )}

      {community && (
        <DayCard title="Join the group, tell your network" subtitle="The WhatsApp group, then your post on LinkedIn" icon={<Share2 aria-hidden="true" />} defaultOpen>
          {community}
        </DayCard>
      )}

      {entry.tool && (
        <DayCard title="Tool of the Day" subtitle={`${entry.tool.name}: ${entry.tool.description.split(/\. |\(/)[0]}`} icon={<Wrench aria-hidden="true" />}>
          <div className="flex flex-col gap-4 rounded-xl border border-[#E5E7EB] bg-linear-to-br from-white to-[#faf7f6] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-heading font-semibold">{entry.tool.name}</p>
              <p className={`mt-1 text-sm leading-relaxed ${muted}`}>{entry.tool.description}</p>
            </div>
            {entry.tool.url && (
              <a href={entry.tool.url} target="_blank" rel="noopener noreferrer" className={`${button} shrink-0 self-start sm:self-auto`}>
                Open the docs <ExternalLink aria-hidden="true" className="size-3" />
              </a>
            )}
          </div>
        </DayCard>
      )}

      {!guideIsTask && entry.steps.length > 0 && (
        <DayCard title="Your Task" subtitle={`${plural(entry.steps.length, "step")} · work through them in order`} icon={<ListChecks aria-hidden="true" />} defaultOpen>
          <ol className="relative">
            {entry.steps.map((step, i) => (
              <li key={i} className="relative flex gap-4 pb-5 last:pb-0">
                {/* The line joining each step to the next. */}
                {i < entry.steps.length - 1 && <span aria-hidden="true" className="absolute top-8 bottom-0 left-[15px] w-px bg-linear-to-b from-red/35 to-red/10" />}
                <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-red shadow-sm ring-2 ring-red/25">{i + 1}</span>
                {/* Course steps are authored HTML (<code>, <strong>), as the other tracks' build steps are. */}
                <span
                  className="min-w-0 flex-1 rounded-xl px-1 pt-1 text-sm leading-relaxed [&_code]:rounded-md [&_code]:bg-red-tint [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[0.85em] [&_code]:text-red-press [&_strong]:text-red"
                  dangerouslySetInnerHTML={{ __html: step }}
                />
              </li>
            ))}
          </ol>
        </DayCard>
      )}

      {entry.brief && (
        <DayCard
          title={guideIsTask ? "Your Task: step by step" : "Step-by-Step Guide & Code"}
          subtitle={guideIsTask ? `${plural(stepCount, "step")} · code to type, hints and the check` : "The full walkthrough, code to type, hints and the check"}
          icon={guideIsTask ? <ListChecks aria-hidden="true" /> : <Terminal aria-hidden="true" />}
          defaultOpen={guideIsTask}
        >
          <Markdown
            text={entry.brief}
            className={`max-w-none text-sm leading-relaxed ${muted} [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-[#34302e] [&_pre]:bg-[#1d1b1a] [&_pre]:font-mono [&_pre]:text-xs [&_pre]:leading-relaxed [&_pre]:text-[#f5f2f1] [&_pre]:shadow-inner md:[&_pre]:text-[13px] [&_p.font-extrabold]:mt-7 [&_p.font-extrabold]:border-b [&_p.font-extrabold]:border-[#efeeee] [&_p.font-extrabold]:pb-2 [&_p.font-extrabold]:text-red`}
          />
        </DayCard>
      )}

      {(entry.concepts.length > 0 || entry.objectives.length > 0) && (
        <DayCard title="What You'll Learn" subtitle={entry.objectives.slice(0, 2).join(" · ")} icon={<Lightbulb aria-hidden="true" />}>
          {entry.objectives.length > 0 && (
            <ul className="mb-5 grid gap-2 sm:grid-cols-3">
              {entry.objectives.map((o) => (
                <li key={o} className="flex items-start gap-2 rounded-xl bg-[#faf7f6] p-3 text-sm font-medium text-ink">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-red" />{o}
                </li>
              ))}
            </ul>
          )}
          <ol className="grid gap-3 md:grid-cols-2">
            {entry.concepts.map((c, i) => {
              const [label, text] = splitLabel(c);
              return (
                <li key={c} className="flex items-start gap-3 rounded-xl border border-[#efeeee] p-4 transition-colors hover:border-red/25 hover:bg-[#fcfafa]">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-red-tint text-xs font-bold text-red">{i + 1}</span>
                  <p className="flex-1 text-sm leading-relaxed">
                    {label && <span className="font-semibold">{label}: </span>}
                    <span className={muted}>{text}</span>
                  </p>
                </li>
              );
            })}
          </ol>
          {topics.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {topics.map((t) => <span key={t} className="rounded-full border border-red/20 px-2.5 py-0.5 text-xs font-medium text-red">#{t}</span>)}
            </div>
          )}
        </DayCard>
      )}

      {resources.length > 0 && (
        <DayCard title="Resources" subtitle={plural(resources.length, "link")} icon={<BookOpen aria-hidden="true" />}>
          <ul className="grid gap-3 sm:grid-cols-2">
            {resources.map((r) => (
              <li key={r.url + r.label}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="group flex h-full items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] p-4 transition-all hover:-translate-y-0.5 hover:border-red/40 hover:shadow-md">
                  <span className="min-w-0">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-red">{RESOURCE_KIND[r.kind]}</span>
                    <span className="mt-0.5 block text-sm font-semibold break-words group-hover:underline">{r.label}</span>
                  </span>
                  <ExternalLink aria-hidden="true" className="size-4 shrink-0 text-[#8e8e93] transition-colors group-hover:text-red" />
                </a>
              </li>
            ))}
          </ul>
        </DayCard>
      )}

      {knowledgeCheck && (
        <DayCard title="Quick Quiz" subtitle={`Optional · ${plural(entry.quiz.length, "question")} on today's work`} icon={<PencilLine aria-hidden="true" />}>
          {knowledgeCheck}
        </DayCard>
      )}

      {entry.linkedinTemplate && (
        <DayCard title="LinkedIn Post Guidelines" subtitle="Build in public: a ready-made post to make your own" icon={<Share2 aria-hidden="true" />}>
          {entry.post && <p className={`mb-3 text-sm leading-relaxed ${muted}`}>{entry.post}</p>}
          <div className="overflow-hidden rounded-xl border border-[#E5E7EB]">
            <div className="flex items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#faf8f7] px-4 py-2.5">
              <span className="text-xs text-[#6e6e73]">A starting point: make it yours, then paste the post&apos;s link with your submission.</span>
              <CopyText
                text={entry.linkedinTemplate}
                label="Copy post"
                className="shrink-0 rounded-lg bg-red px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-press"
              />
            </div>
            <pre className="max-h-[22rem] overflow-auto bg-white p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap text-ink">{entry.linkedinTemplate}</pre>
          </div>
          <p className="mt-4 mb-2 text-xs font-semibold uppercase tracking-wider text-[#8e8e93]">Tag them in your post</p>
          <div className="flex flex-wrap items-center gap-2">
            {CHIPS.map((c) => (
              <a key={c.href} href={c.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full bg-red px-3 py-1 text-xs font-semibold text-white transition-all hover:-translate-y-px hover:bg-red-press">
                @{c.label}
              </a>
            ))}
          </div>
        </DayCard>
      )}

      <DayCard id="submit" title={submit ? "Your Deliverable" : "Your Check"} subtitle={!submit ? `Run python check.py day${entry.day}` : submitted ? "Submitted: nice work" : "Submit your GitHub and LinkedIn links"} icon={<FileOutput aria-hidden="true" />} defaultOpen highlight>
        <dl className={`${submit ? "mb-6" : ""} grid gap-3 sm:grid-cols-2`}>
          <div className="rounded-xl bg-[#faf7f6] p-4">
            <dt className="text-[11px] font-bold uppercase tracking-widest text-red">Expected</dt>
            <dd className="mt-1.5 text-sm leading-relaxed"><Markdown text={entry.deliverable} /></dd>
          </div>
          <div className="rounded-xl bg-[#faf7f6] p-4">
            <dt className="text-[11px] font-bold uppercase tracking-widest text-red">Done when</dt>
            <dd className={`mt-1.5 text-sm leading-relaxed ${muted}`}>{entry.reviewerChecks}</dd>
          </div>
        </dl>
        {submit}
      </DayCard>

      {weeklyQuiz && (
        <DayCard title="Weekly Quiz" subtitle={`End of week ${entry.week}: see what stuck`} icon={<SquareCheck aria-hidden="true" />}>
          {weeklyQuiz}
        </DayCard>
      )}

      {/* Day to day */}
      <nav aria-label="Days" className="grid gap-3 pt-2 sm:grid-cols-2">
        {nav.prev ? (
          <Link href={nav.prev.href} className="group flex items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-red/40 hover:shadow-md">
            <ArrowLeft aria-hidden="true" className="size-4 shrink-0 text-red transition-transform group-hover:-translate-x-0.5" />
            <span className="min-w-0"><span className="block text-xs text-[#8e8e93]">Day {nav.prev.day}</span><span className="block truncate text-sm font-semibold">{nav.prev.title}</span></span>
          </Link>
        ) : <span className="hidden sm:block" />}
        {nav.next && (
          <Link href={nav.next.href} className="group flex items-center justify-end gap-3 rounded-2xl bg-linear-to-br from-red to-[#a8141b] p-4 text-right text-white shadow-[0_8px_20px_rgba(131,5,11,0.2)] transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <span className="min-w-0"><span className="block text-xs text-white/70">Day {nav.next.day}</span><span className="block truncate text-sm font-semibold">{nav.next.title}</span></span>
            <ArrowRight aria-hidden="true" className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </nav>
    </div>
  );
}
