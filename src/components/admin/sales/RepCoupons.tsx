"use client";

import { useState } from "react";
import { createRepCoupon, setRepCouponPaused } from "@/app/sales/coupon-actions";
import { input } from "@/components/admin/sales/styles";
import type { CouponRules } from "@/lib/sd-coupons";

export interface RepCouponRow { code: string; price: number; max_uses: number | null; paused_at: string | null; note: string | null; created_at: string; used: number }

const status = (r: RepCouponRow) => (r.paused_at ? "Paused" : r.max_uses !== null && r.used >= r.max_uses ? "Used up" : "Active");

/** The intern's form for a new code, and their codes with link, uses and pause. */
export function RepCoupons({ rules, full, rows, siteUrl }: { rules: CouponRules | null; full: number; rows: RepCouponRow[]; siteUrl: string }) {
  return (
    <div className="flex flex-col gap-8">
      {rules ? <Create rules={rules} full={full} /> : (
        <div className="card p-6 text-sm">
          <p className="font-bold">Coupon codes aren&apos;t open yet</p>
          <p className="mt-1 text-muted">Your manager hasn&apos;t set the limits for interns&apos; codes. Ask them to.</p>
        </div>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-line/30 text-xs uppercase tracking-wider text-muted">
            <tr><th className="px-4 py-3">Code</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Used</th><th className="px-4 py-3">Status</th><th className="px-4 py-3" /></tr>
          </thead>
          <tbody className="divide-y divide-line/20">
            {rows.map((r) => {
              const st = status(r);
              return (
                <tr key={r.code} className={st === "Active" ? "" : "text-muted"}>
                  <td className="px-4 py-3">
                    <div className="font-mono font-semibold">{r.code}</div>
                    {r.note && <div className="text-xs text-muted">{r.note}</div>}
                    <CopyLink url={`${siteUrl}/system-design?coupon=${r.code}`} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">₹{r.price.toLocaleString("en-IN")} <span className="text-xs text-muted">({Math.round((1 - r.price / full) * 100)}% off)</span></td>
                  <td className="whitespace-nowrap px-4 py-3">{r.used}{r.max_uses !== null ? ` of ${r.max_uses}` : ""}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold">{st}</td>
                  <td className="px-4 py-3"><Pause code={r.code} paused={!!r.paused_at} /></td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={5} className="px-4 py-6 text-center text-muted">You haven&apos;t made any codes yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Create({ rules, full }: { rules: CouponRules; full: number }) {
  const blank = { code: "", price: String(rules.min_price), maxUses: String(rules.max_uses), note: "" };
  const [f, setF] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: keyof typeof blank, v: string) => setF((p) => ({ ...p, [k]: v }));

  return (
    <form
      className="card flex flex-col gap-4 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setMsg(null);
        const r = await createRepCoupon(f);
        setBusy(false);
        if (!r.ok) return setMsg({ ok: false, text: r.message });
        setMsg({ ok: true, text: `${f.code.trim().toUpperCase()} is live. Copy its link below and send it.` });
        setF(blank);
      }}
    >
      <p className="text-sm text-muted">
        Your limits: price from <b className="text-ink">₹{rules.min_price.toLocaleString("en-IN")}</b> to ₹{(full - 1).toLocaleString("en-IN")}, and each code for up to <b className="text-ink">{rules.max_uses} {rules.max_uses === 1 ? "person" : "people"}</b>.
      </p>
      <div className="flex flex-wrap gap-3">
        <label className="flex flex-[2_1_200px] flex-col gap-1 text-xs font-bold">
          Code
          <input required maxLength={20} placeholder="e.g. ROHAN399" value={f.code} onChange={(e) => set("code", e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} className={`${input} font-mono`} />
        </label>
        <label className="flex flex-[1_1_120px] flex-col gap-1 text-xs font-bold">
          Price (₹)
          <input required type="number" min={rules.min_price} max={full - 1} step={1} value={f.price} onChange={(e) => set("price", e.target.value)} className={input} />
        </label>
        <label className="flex flex-[1_1_140px] flex-col gap-1 text-xs font-bold">
          How many people
          <input required type="number" min={1} max={rules.max_uses} step={1} value={f.maxUses} onChange={(e) => set("maxUses", e.target.value)} className={input} />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-xs font-bold">
        Note for you (optional)
        <input maxLength={120} placeholder="Who it's for, e.g. ABES batch" value={f.note} onChange={(e) => set("note", e.target.value)} className={input} />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className="bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-paper disabled:opacity-50">{busy ? "Saving…" : "Make code"}</button>
        {msg && <p role={msg.ok ? "status" : "alert"} className={`text-xs font-semibold ${msg.ok ? "text-ink" : "text-error"}`}>{msg.text}</p>}
      </div>
    </form>
  );
}

function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" onClick={() => void navigator.clipboard?.writeText(url).then(() => setCopied(true))} className="mt-1 text-xs underline underline-offset-2 hover:text-ink">
      {copied ? "Link copied" : "Copy link"}
    </button>
  );
}

function Pause({ code, paused }: { code: string; paused: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <span className="flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          if (!paused && !window.confirm(`Pause ${code}? It stops working at checkout until you turn it back on.`)) return;
          setBusy(true);
          const r = await setRepCouponPaused(code, !paused);
          setBusy(false);
          if (!r.ok) setError(r.message);
        }}
        className="rounded-md border border-line/50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider hover:bg-surface disabled:opacity-50"
      >
        {busy ? "Saving…" : paused ? "Turn on" : "Pause"}
      </button>
      {error && <span role="alert" className="text-xs text-error">{error}</span>}
    </span>
  );
}
