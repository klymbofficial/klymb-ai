"use client";

import clsx from "clsx";
import Link from "next/link";
import type { AdvancedLessonView } from "@/lib/advanced-course";
import { pad } from "@/lib/course-app";
import { Icon } from "../icons";
import { Bar, parallax, stagger, useCountUp } from "../ui";
import { modulesOf } from "./AdvancedHome";

/** The Progress page, in the look of Essentials': lessons instead of days, as this course has no daily schedule. */
export function AdvancedProgress({ lessons }: { lessons: AdvancedLessonView[] }) {
  const done = lessons.filter((l) => l.done).length;
  const started = lessons.filter((l) => !l.done && l.parts > 0).length;
  const shown = useCountUp(done);
  return (
    <div className="sd-a-screen flex max-w-[1120px] flex-col gap-[22px] px-5 pt-2 pb-7 lg:gap-7 lg:p-0">
      <h1 className="m-0 text-[30px] tracking-[-0.02em] lg:border-b-2 lg:border-sd-divider lg:pb-4 lg:text-[42px] lg:tracking-[-0.03em]">Progress</h1>
      <div className="flex flex-col gap-[22px] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-start lg:gap-8">
        <div
          {...parallax}
          className="flex flex-col gap-0.5 overflow-hidden rounded-2xl px-[18px] pt-[18px] pb-4 text-[#fff7f2] lg:p-[22px]"
          style={{ background: "radial-gradient(120% 90% at 100% 0%, #a3121a 0%, var(--sd-accent) 55%, #5a0307 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.18), 0 14px 30px -12px rgba(90,3,7,.55), 0 2px 6px rgba(32,30,29,.12)" }}
        >
          <div className="flex items-start justify-between">
            <span className="sd-near inline-block text-8xl leading-[0.85] font-extrabold tracking-[-0.05em] lg:text-[128px]" aria-label={`${done}`}>{shown}</span>
            <Icon name="trending" size={40} />
          </div>
          <div className="mt-2 text-[22px] font-extrabold">{done === 1 ? "lesson" : "lessons"} done</div>
          <div className="text-[13px]">{done ? `${lessons.length - done} to go` : "Pass a lesson’s quiz to finish it."}</div>
        </div>
        <div className="rounded-2xl border border-[rgba(32,30,29,.07)] bg-[#fffdf9] px-[18px] py-4 shadow-[0_1px_2px_rgba(32,30,29,.05),0_10px_24px_-16px_rgba(32,30,29,.25)]">
          <div className="mb-2.5 flex items-baseline justify-between">
            <h2 className="sd-h6 text-xs">All {lessons.length} lessons</h2>
            <span className="flex items-center gap-3 text-xs text-sd-n-700">
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-[2px] bg-sd-accent" />{done} done</span>
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-[2px] bg-[#8a6a2b]" />{started} started</span>
            </span>
          </div>
          <div className="grid grid-cols-8 gap-[5px]">
            {lessons.map((l, i) => {
              const state = l.done ? "done" : l.parts ? "started" : "not started";
              return <Link key={l.id} prefetch={false} href={l.href} title={`${l.id} · ${l.title}`} aria-label={`${l.id} ${l.title}, ${state}`} className={clsx("sd-a-pop flex h-9 items-center justify-center rounded-lg text-[11px] font-bold no-underline", state === "not started" ? "bg-[#ebe5db] text-sd-n-700" : "text-white", state === "done" && "bg-sd-accent", state === "started" && "bg-[#8a6a2b]")} style={{ ...stagger(i, 12, 150), animationDuration: ".4s" }}>{l.id}</Link>;
            })}
          </div>
        </div>
      </div>
      <section aria-labelledby="adv-modules">
        <h2 id="adv-modules" className="sd-h6 mb-2">Modules</h2>
        <div className="border-t-2 border-sd-divider lg:grid lg:grid-cols-2 lg:gap-x-8">
          {modulesOf(lessons).map((m) => (
            <div key={m.mi} className="grid grid-cols-[32px_1fr_100px_36px] items-center gap-2.5 border-b border-sd-divider py-2.5">
              <span className={clsx("text-sm font-extrabold", m.n ? "text-sd-accent" : "text-sd-n-500")}>{pad(m.mi + 1)}</span>
              <span className="truncate text-sm">{m.title}</span>
              <Bar value={(m.n / m.lessons.length) * 100} grow className="h-1.5" style={stagger(m.mi, 40, 120)} />
              <span className="text-right text-xs font-semibold">{m.n}/{m.lessons.length}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
