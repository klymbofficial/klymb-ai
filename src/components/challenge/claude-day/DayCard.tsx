"use client";

import { type ReactNode, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import clsx from "clsx";

/**
 * A collapsible card on the Claude bootcamp's day page, as app.klymb.ai drew
 * it. A closed card only hides its content (it slides shut and goes inert):
 * a half-typed submission or quiz answer survives closing and reopening it.
 */
export function DayCard({
  title, icon, subtitle, defaultOpen = false, highlight = false, id, children,
}: {
  title: string;
  /** A rendered element: server components render this card, and a component reference can't cross into it. */
  icon: ReactNode;
  /** A short line under the title: what's inside, at a glance. */
  subtitle?: string;
  defaultOpen?: boolean;
  /** The card the day leads to (the deliverable): a teal edge to find it by. */
  highlight?: boolean;
  /** An anchor other parts of the page link to. */
  id?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <section
      id={id}
      className={clsx(
        "group/card relative scroll-mt-6 overflow-hidden rounded-2xl border bg-white transition-shadow duration-300",
        highlight ? "border-[#03535F]/40 shadow-[0_4px_18px_rgba(3,83,95,0.12)]" : "border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)]",
        open ? "shadow-[0_8px_24px_rgba(3,83,95,0.08)]" : "hover:shadow-[0_6px_18px_rgba(0,0,0,0.07)]",
      )}
    >
      {/* A teal edge while open (always, on the highlighted card), so the eye finds where it is. */}
      <span aria-hidden="true" className={clsx("absolute inset-y-0 left-0 w-1 bg-linear-to-b from-[#03535F] to-[#0E8C9B] transition-opacity duration-300", open || highlight ? "opacity-100" : "opacity-0")} />
      <h2>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition-colors hover:bg-[#F7FAFA] focus-visible:ring-2 focus-visible:ring-[#03535F] focus-visible:outline-none focus-visible:ring-inset md:px-6 md:py-5"
        >
          <span className="flex min-w-0 items-center gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#E7F2F3] to-[#D3EAEC] text-[#03535F] ring-1 ring-[#03535F]/10 transition-transform duration-300 group-hover/card:scale-105 [&_svg]:size-[18px]">
              {icon}
            </span>
            <span className="min-w-0">
              <span className="block font-heading text-base font-semibold text-[#0B1F22] md:text-lg">{title}</span>
              {subtitle && <span className="mt-0.5 block truncate text-xs text-[#6B7C7E] md:text-[13px]">{subtitle}</span>}
            </span>
          </span>
          <span className={clsx("flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300", open ? "rotate-180 border-[#03535F]/30 bg-[#E7F2F3] text-[#03535F]" : "border-[#E5E7EB] text-[#8F8F8F]")}>
            <ChevronDown aria-hidden="true" className="size-4" />
          </span>
        </button>
      </h2>
      <div className={clsx("grid transition-[grid-template-rows] duration-300 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div id={panelId} inert={!open} className="min-h-0 overflow-hidden">
          <div className="border-t border-[#EEF1F1] px-4 py-5 md:px-6 md:py-6">{children}</div>
        </div>
      </div>
    </section>
  );
}
