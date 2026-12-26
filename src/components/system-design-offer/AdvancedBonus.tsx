import { ADVANCED_LANGUAGE, ADVANCED_SIZE, ADVANCED_TITLE } from "@/data/system-design/advanced";
import { SD_OFFER } from "@/lib/sd-offer";

/** Above the claim form while the offer runs: the advanced course that comes with this one. */
export function AdvancedBonus() {
  return (
    <a href="#sd-advanced" className="flex flex-col gap-1 rounded-2xl border border-[#e7c97a] bg-[rgba(231,201,122,.12)] p-4 text-[#fbf6ee] no-underline">
      <span className="text-[11px] font-extrabold tracking-[.12em] text-[#f3d48a] uppercase">Free bonus · launching soon</span>
      <span className="text-lg leading-[1.15] font-extrabold">{ADVANCED_TITLE} course, free</span>
      <span className="text-sm leading-[1.45] text-pretty text-[#d9cfc2]">Join by {SD_OFFER.endsLabel} and get it at no extra cost. <span className="whitespace-nowrap">{ADVANCED_SIZE}.</span> {ADVANCED_LANGUAGE} <span className="font-bold whitespace-nowrap text-[#f3d48a] underline underline-offset-2">See what’s inside</span></span>
    </a>
  );
}
