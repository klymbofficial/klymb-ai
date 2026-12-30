import Link from "next/link";
import { ADVANCED_LANGUAGE, ADVANCED_MODULES, ADVANCED_SIZE, ADVANCED_TITLE } from "@/data/system-design/advanced";
import { SD_OFFER } from "@/lib/sd-offer";
import { Icon } from "./icons";
import { pad } from "@/lib/course-app";

/**
 * What the advanced course covers, under this course's own lessons. Its own
 * page decides who may open the lessons. `offer`: say who gets it free and link
 * there; not for a seat a company assigned, which didn't come from the offer.
 */
export function AdvancedCourse({ offer }: { offer: boolean }) {
  return (
    <section aria-labelledby="sd-advanced">
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <h3 id="sd-advanced" className="sd-h6">Next: {ADVANCED_TITLE}</h3>
        <span className="sd-tag sd-tag-accent rounded-md font-bold">Out now</span>
      </div>
      <p className="m-0 mb-3 text-sm leading-[1.45] text-pretty text-sd-n-800">
        {ADVANCED_SIZE}, for after Day 21.{offer && <> <b>Free for everyone who joins System Design by {SD_OFFER.endsLabel}.</b></>} {ADVANCED_LANGUAGE} It’s separate from your daily schedule and refund.
      </p>
      {offer && <Link href="/learn/system-design/advanced" className="sd-btn sd-btn-primary mb-3 h-12 justify-between gap-3 px-4 text-[15px] lg:w-[320px]">Open the Advanced course<Icon name="arrowR" size={18} /></Link>}
      <div className="border-t-2 border-sd-divider">
        {ADVANCED_MODULES.map((m, i) => (
          <details key={m.title} className="group border-b border-sd-divider">
            <summary className="grid min-h-11 cursor-pointer list-none grid-cols-[40px_1fr_20px] items-center gap-2.5 py-3.5 lg:grid-cols-[56px_1fr_20px] lg:gap-3.5 lg:py-4 lg:hover:bg-sd-ink/4 [&::-webkit-details-marker]:hidden">
              <span className="text-[22px] font-extrabold text-sd-n-500 lg:text-[28px]">{pad(i + 1)}</span>
              <span className="flex min-w-0 flex-col"><span className="text-[15px] leading-[1.2] font-extrabold lg:text-[17px]">{m.title}</span><span className="text-xs text-sd-n-700">{m.lessons.length} {m.lessons.length === 1 ? "lesson" : "lessons"}</span></span>
              <span className="flex text-sd-n-600 transition-transform duration-200 group-open:rotate-180"><Icon name="chevD" size={16} /></span>
            </summary>
            <ul className="m-0 flex list-none flex-col p-0 pb-3 pl-[50px] lg:pb-4 lg:pl-[70px]">
              {m.lessons.map((title) => <li key={title} className="py-1.5 text-sm leading-[1.35] text-pretty">{title}</li>)}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}
