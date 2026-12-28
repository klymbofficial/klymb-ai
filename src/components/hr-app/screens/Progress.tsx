"use client";

import clsx from "clsx";
import { useState } from "react";
import { Medal } from "@/components/achievements/Medal";
import { ShareAchievement } from "@/components/achievements/ShareAchievement";
import { Icon, type IconName } from "@/components/course-app/icons";
import { Bar, parallax, stagger, useCountUp } from "@/components/course-app/ui";
import { site } from "@/data/config";
import { MEDAL_FAMILIES } from "@/lib/achievements";
import type { App } from "../HrApp";
import { badgesOf, groupsOf, heat, longestStreak, percent, type DayBadge } from "../model";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

function BadgeTile({ b, selected, delay, pick }: { b: DayBadge; selected: boolean; delay: number; pick: () => void }) {
  const c = MEDAL_FAMILIES[b.family];
  return (
    <button
      type="button"
      disabled={!b.on}
      title={`${b.name}, ${b.on ? "earned" : "locked"}`}
      aria-pressed={b.on ? selected : undefined}
      onClick={pick}
      className={clsx("sd-a-pop relative flex flex-col items-center gap-2.5 rounded-[14px] border px-1.5 py-3.5 lg:gap-3 lg:px-2.5 lg:py-4", b.on ? "cursor-pointer transition-transform hover:-translate-y-0.5" : "cursor-default")}
      style={{
        animationDelay: `${delay}ms`,
        borderColor: b.on ? "rgba(32,30,29,.06)" : "rgba(32,30,29,.08)",
        background: b.on ? `linear-gradient(180deg, ${c.light} 0%, #fffdf9 72%)` : "#ece7df",
        boxShadow: b.on ? `0 1px 2px rgba(32,30,29,.06), 0 12px 24px -14px ${c.deep}66` : "none",
        outline: selected ? `2px solid ${c.base}` : undefined,
        outlineOffset: 2,
      }}
    >
      <Medal family={b.family} icon={b.icon} on={b.on} className="size-[62px] lg:size-[76px]" />
      <span className="flex flex-col items-center gap-[3px]">
        <span className="text-[10px] font-extrabold tracking-[0.12em] uppercase" style={{ color: b.on ? c.deep : "var(--sd-n-600)" }}>{c.label}</span>
        <span className={clsx("text-center text-[13px] leading-[1.2] font-extrabold", b.on ? "text-sd-ink" : "text-sd-n-700")}>{b.name}</span>
      </span>
    </button>
  );
}

/** The streak, the last five weeks, today's goal, the badges and the modules: System Design's Progress screen, for a daily course. */
export function ProgressScreen({ app }: { app: App }) {
  const unit = app.course.unit ?? "Day";
  const low = unit.toLowerCase();
  const rows = app.rows;
  const [selected, setSelected] = useState<string | null>(null);
  const shown = useCountUp(app.streak.current);
  const longest = longestStreak(app.doneAt, app.timeZone);
  const weeks = heat(app.doneAt, app.timeZone);
  const active = weeks.filter((h) => h === "on" || h === "today").length;
  const badges = badgesOf(app.course, rows, longest);
  const earned = badges.filter((b) => b.on);
  const share = earned.find((b) => b.name === selected) ?? earned[earned.length - 1];
  const groups = groupsOf(app.course, rows, app.progress);
  const met = app.streak.today;
  const finished = rows.every((r) => r.done);

  return (
    <div className="sd-a-screen flex w-full max-w-[1120px] flex-col gap-[22px] px-5 pt-2 pb-7 lg:gap-7 lg:p-0">
      <h2 className="m-0 text-[30px] tracking-[-0.02em] lg:border-b-2 lg:border-sd-divider lg:pb-4 lg:text-[42px] lg:tracking-[-0.03em]">Progress</h2>
      <div className="flex flex-col gap-[22px] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-start lg:gap-8">
        <div
          {...parallax}
          className="flex flex-col gap-0.5 overflow-hidden rounded-2xl px-[18px] pt-[18px] pb-4 text-[#fff7f2] lg:p-[22px]"
          style={{
            background: "radial-gradient(120% 90% at 100% 0%, #a3121a 0%, var(--sd-accent) 55%, #5a0307 100%)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,.18), 0 14px 30px -12px rgba(90,3,7,.55), 0 2px 6px rgba(32,30,29,.12)",
          }}
        >
          <div className="flex items-start justify-between">
            <span className="sd-near inline-block text-8xl leading-[0.85] font-extrabold tracking-[-0.05em] lg:text-[128px]" aria-label={`${app.streak.current}`}>{shown}</span>
            <Icon name="flame" size={40} />
          </div>
          <div className="mt-2 text-[22px] font-extrabold">day streak</div>
          <div className="text-[13px]">{app.streak.current ? `Longest: ${longest} ${longest === 1 ? "day" : "days"}` : `Pass a ${low}'s quiz to start it.`}</div>
        </div>
        <div className="rounded-2xl border border-[rgba(32,30,29,.07)] bg-[#fffdf9] px-[18px] py-4 shadow-[0_1px_2px_rgba(32,30,29,.05),0_10px_24px_-16px_rgba(32,30,29,.25)]">
          <div className="mb-2.5 flex items-baseline justify-between">
            <h6 className="sd-h6 text-xs">Last 5 weeks</h6>
            <span className="flex items-center gap-1.5 text-xs text-sd-n-700"><span className="size-2 rounded-[2px] bg-[#b08a3e]" />{active} active</span>
          </div>
          <div className="grid grid-cols-7 gap-[5px]">
            {DAYS.map((d, i) => <span key={i} className="text-[11px] text-sd-n-700">{d}</span>)}
            {weeks.map((h, i) => (
              <div
                key={i}
                aria-hidden="true"
                className={clsx("sd-a-pop aspect-square rounded-lg lg:aspect-auto lg:h-[30px]", h === "future" && "border-[1.5px] border-dashed border-sd-divider")}
                style={{ ...stagger(i, 12, 150), animationDuration: ".4s", background: h === "today" ? "var(--sd-accent)" : h === "on" ? "#b08a3e" : h === "off" ? "#ebe5db" : "transparent" }}
              />
            ))}
          </div>
        </div>
      </div>

      {!finished && (
        <section aria-label="Today’s goal" className="flex flex-col gap-2 border-t-2 border-sd-divider pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <h6 className="sd-h6 m-0">Today’s goal</h6>
            <span className="text-xs font-bold text-sd-accent-700">{met ? "Goal met" : `1 ${low} to go`}</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[40px] leading-none font-extrabold tracking-[-0.03em]">{met ? 1 : 0}</span>
            <span className="text-[15px] font-bold text-sd-n-700">/ 1 {low}</span>
          </div>
          <Bar value={met ? 100 : 0} className="h-1.5" />
          <span className="text-xs text-sd-n-700">{met ? "Your streak is safe for today." : `Pass today’s quiz to keep your streak.`}</span>
        </section>
      )}

      <div className="rounded-[20px] border border-[rgba(32,30,29,.06)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,.7),0_18px_40px_-28px_rgba(32,30,29,.35)] lg:p-6" style={{ background: "linear-gradient(180deg, #f7f2ea, #efe9df)" }}>
        <div className="mb-1 flex items-end justify-between gap-3">
          <h3 className="m-0 text-2xl leading-none tracking-[-0.03em] lg:text-[30px]">Badges</h3>
          <span className="text-[15px] font-extrabold">{earned.length}<span className="text-sd-n-600"> / {badges.length}</span></span>
        </div>
        <div className="my-2.5 flex gap-1">
          {badges.map((b) => <span key={b.name} className="h-1 flex-1 rounded-full" style={{ background: b.on ? MEDAL_FAMILIES[b.family].base : "rgba(32,30,29,.12)" }} />)}
        </div>
        <p className="mt-0 mb-4 text-[13px] text-sd-n-700">{earned.length ? "Tap an earned badge to share it." : `Finish a ${low} to earn your first.`}</p>
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3.5">
          {badges.map((b, i) => <BadgeTile key={b.name} b={b} selected={share?.name === b.name} delay={300 + i * 60} pick={() => setSelected(b.name)} />)}
        </div>
        {share && (
          <div className="mt-5">
            <ShareAchievement key={share.name} variant="poster" posterIcon={<Icon name={share.icon as IconName} size={40} />} badge={share} course={app.course.appHome?.name ?? app.course.title} courseUrl={`${site.url}${app.course.app ?? ""}`} initialName={app.user.name ?? ""} />
          </div>
        )}
      </div>

      <div>
        <h6 className="sd-h6 mb-2">{groups.length ? "Modules" : `${unit}s`}</h6>
        <div className="border-t-2 border-sd-divider lg:grid lg:grid-cols-2 lg:gap-x-8">
          {(groups.length
            ? groups.map((g) => ({ n: g.label, title: g.assessment ? `${g.title}${g.assessment.done ? " · test passed" : ""}` : g.title, value: (g.done / g.rows.length) * 100, on: g.done > 0, note: `${g.done}/${g.rows.length}` }))
            : rows.map((r) => ({ n: r.day, title: r.title, value: r.score ? percent(r.score) : 0, on: r.done, note: r.score ? `${percent(r.score)}%` : "–" }))
          ).map((x, i) => (
            <div key={x.n} className="grid grid-cols-[32px_1fr_100px_36px] items-center gap-2.5 border-b border-sd-divider py-2.5">
              <span className={clsx("text-sm font-extrabold", x.on ? "text-sd-accent" : "text-sd-n-500")}>{String(x.n).padStart(2, "0")}</span>
              <span className="truncate text-sm">{x.title}</span>
              <Bar value={x.value} grow className="h-1.5" style={stagger(i, 40, 120)} />
              <span className="text-right text-xs font-semibold">{x.note}</span>
            </div>
          ))}
        </div>
      </div>

      {app.signed && (
        <div className="flex flex-col gap-1 rounded-xl border-2 border-dashed border-sd-divider p-4">
          <span className="sd-kicker text-sd-accent-700">Your promises</span>
          <span className="text-lg font-extrabold italic">{app.signed.name}</span>
          <span className="text-xs text-sd-n-700">Learn honestly · one {low} at a time · signed {new Date(`${app.signed.date}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}</span>
        </div>
      )}
    </div>
  );
}
