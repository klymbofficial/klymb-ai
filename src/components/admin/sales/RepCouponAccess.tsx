"use client";

import Link from "next/link";
import { useState } from "react";
import { setRepCouponAccess } from "@/app/admin/coupon-actions";
import { input } from "@/components/admin/sales/styles";

/** On one intern's page: whether they may make coupon codes, and their own lowest price. */
export function RepCouponAccess({ email, on, minPrice, defaultMin, maxUses, full, codes }: {
  email: string; on: boolean; minPrice: number | null; defaultMin: number | null; maxUses: number | null; full: number; codes: number;
}) {
  const [enabled, setEnabled] = useState(on);
  const [price, setPrice] = useState(minPrice ? String(minPrice) : "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (defaultMin === null) {
    return (
      <p className="mt-2 text-sm text-muted">
        Set the default lowest price and people per code in <Link href="/admin/coupons" className="font-bold underline">Coupons</Link> first, then turn coupons on here.
      </p>
    );
  }

  return (
    <form
      className="mt-3 flex flex-col gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setMsg(null);
        const r = await setRepCouponAccess({ email, on: enabled, minPrice: price });
        setBusy(false);
        setMsg(r.ok ? { ok: true, text: enabled ? "Saved. They can make codes now." : "Saved. They can't make new codes." } : { ok: false, text: r.message });
      }}
    >
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="size-4 accent-ink" />
        Can make coupon codes
      </label>
      <label className="flex max-w-xs flex-col gap-1 text-xs font-bold">
        Their lowest price (₹)
        <input type="number" min={1} max={full} step={1} placeholder={`Default: ${defaultMin}`} value={price} onChange={(e) => setPrice(e.target.value)} disabled={!enabled} className={`${input} disabled:opacity-50`} />
      </label>
      <p className="text-xs text-muted">
        Codes go from their lowest price up to ₹{full.toLocaleString("en-IN")} (full price, just to track the sale), each for up to {maxUses} people. They&apos;ve made {codes} {codes === 1 ? "code" : "codes"}; see them in <Link href="/admin/coupons" className="font-bold underline">Coupons</Link>.
        Turning this off stops new codes; ones already made keep working until you pause them.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className="bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-paper disabled:opacity-50">{busy ? "Saving…" : "Save"}</button>
        {msg && <p role={msg.ok ? "status" : "alert"} className={`text-xs font-semibold ${msg.ok ? "text-ink" : "text-error"}`}>{msg.text}</p>}
      </div>
    </form>
  );
}
