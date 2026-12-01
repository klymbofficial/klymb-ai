"use client";

import clsx from "clsx";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * MTD, last month and YTD as buttons; older finished months in a dropdown
 * once there are any. The choice lives in ?range= so a view can be shared.
 */
export function ReportRange({ current, months }: { current: string; months: { key: string; label: string; short: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const go = (key: string) => {
    const sp = new URLSearchParams(params.toString());
    sp.set("range", key);
    router.replace(`${pathname}?${sp}`, { scroll: false });
  };
  const [last, ...older] = months;
  const tabs = [{ key: "mtd", label: "MTD" }, ...(last ? [{ key: last.key, label: last.short }] : []), { key: "ytd", label: "YTD" }];
  const olderPicked = older.some((m) => m.key === current);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div role="group" aria-label="Period" className="inline-flex overflow-hidden rounded-lg border border-line/40 bg-card">
        {tabs.map((o) => (
          <button
            key={o.key}
            type="button"
            aria-pressed={o.key === current}
            title={o.key === last?.key ? `All of ${last.label}` : undefined}
            onClick={() => go(o.key)}
            className={clsx(
              "px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors",
              o.key === current ? "bg-ink text-paper" : "hover:bg-surface",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
      {older.length > 0 && (
        <select
          aria-label="Earlier month"
          value={olderPicked ? current : ""}
          onChange={(e) => e.target.value && go(e.target.value)}
          className={clsx("rounded-lg border border-line/40 bg-card px-2 py-1.5 text-xs font-bold", olderPicked && "bg-ink text-paper")}
        >
          <option value="">Earlier month…</option>
          {older.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
        </select>
      )}
    </div>
  );
}
