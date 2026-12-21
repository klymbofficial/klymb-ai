"use client";

import { useState } from "react";
import { addSpend, importSpend, removeSpend, type SpendResult } from "@/app/admin/chatgpt-ads-actions";
import { AD_OFFERS, CHATGPT_CAMPAIGN, SPEND_COLUMNS, type AdOffer } from "@/lib/chatgpt-ads";

const input = "w-full rounded-md border border-line/50 bg-paper px-3 py-2 text-sm font-normal";
const label = "flex flex-col gap-1 text-xs font-bold";
const button = "bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-paper disabled:opacity-50";

function Outcome({ result }: { result: SpendResult | null }) {
  if (!result) return null;
  if (result.ok) return <p role="status" className="text-xs font-semibold">{result.message}</p>;
  return <ul role="alert" className="grid gap-1 text-xs font-semibold text-error">{result.problems.map((p) => <li key={p}>{p}</li>)}</ul>;
}

const FAILED: SpendResult = { ok: false, problems: ["That could not be sent. Check your connection and try again."] };

/** One day's actual spend for one ad. */
export function AddSpend({ today, ads }: { today: string; ads: { offer: AdOffer; adId: string }[] }) {
  const [f, setF] = useState({ day: today, adId: "", offer: "" as string, amount: "", impressions: "", clicks: "" });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SpendResult | null>(null);
  const set = (k: keyof typeof f, v: string) => setF((old) => ({ ...old, [k]: v }));
  return (
    <form
      className="card grid content-start gap-4 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const r = await addSpend(f).catch(() => FAILED);
        setBusy(false);
        setResult(r);
        if (r.ok) setF((old) => ({ ...old, amount: "", impressions: "", clicks: "" }));
      }}
    >
      <h3 className="font-bold">Enter one day</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={label}>Date (IST)
          <input required type="date" max={today} value={f.day} onChange={(e) => set("day", e.target.value)} className={input} />
        </label>
        <label className={label}>Ad ID
          <input
            required maxLength={64} list="known-ads" autoComplete="off" spellCheck={false} value={f.adId} className={`${input} font-mono`}
            onChange={(e) => {
              const adId = e.target.value;
              setF((old) => ({ ...old, adId, offer: ads.find((a) => a.adId === adId)?.offer ?? old.offer }));
            }}
          />
          <datalist id="known-ads">{ads.map((a) => <option key={`${a.offer}${a.adId}`} value={a.adId}>{CHATGPT_CAMPAIGN.offers[a.offer].label}</option>)}</datalist>
        </label>
        <label className={label}>Offer
          <select required value={f.offer} onChange={(e) => set("offer", e.target.value)} className={input}>
            <option value="">Choose one</option>
            {AD_OFFERS.map((o) => <option key={o} value={o}>{CHATGPT_CAMPAIGN.offers[o].label}</option>)}
          </select>
        </label>
        <label className={label}>Actual spend (₹)
          <input required inputMode="decimal" placeholder="0 if it cost nothing" value={f.amount} onChange={(e) => set("amount", e.target.value)} className={input} />
        </label>
        <label className={label}>Impressions (optional)
          <input inputMode="numeric" value={f.impressions} onChange={(e) => set("impressions", e.target.value)} className={input} />
        </label>
        <label className={label}>Clicks (optional)
          <input inputMode="numeric" value={f.clicks} onChange={(e) => set("clicks", e.target.value)} className={input} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className={button}>{busy ? "Saving…" : "Save spend"}</button>
        <Outcome result={result} />
      </div>
    </form>
  );
}

/** Many days, from a CSV file or cells pasted from a spreadsheet. */
export function ImportSpend() {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SpendResult | null>(null);
  return (
    <form
      className="card grid content-start gap-4 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const r = await importSpend(text).catch(() => FAILED);
        setBusy(false);
        setResult(r);
        if (r.ok) setText("");
      }}
    >
      <h3 className="font-bold">Import many days</h3>
      <label className={label}>CSV file
        <input type="file" accept=".csv,text/csv,text/plain" className="text-sm font-normal" onChange={async (e) => { const file = e.target.files?.[0]; if (file) { setText(await file.text()); setResult(null); } }} />
      </label>
      <label className={label}>Or paste rows
        <textarea required rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder={`${SPEND_COLUMNS.join(",")}\n2026-12-24,AD_ID,system-design,412.50,1800,24`} className={`${input} font-mono text-xs`} />
      </label>
      <p className="text-xs text-muted">If any line is wrong, nothing is saved. A day and ad already entered is replaced.</p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy || !text.trim()} className={button}>{busy ? "Importing…" : "Import"}</button>
        <Outcome result={result} />
      </div>
    </form>
  );
}

export function RemoveSpend({ day, adId }: { day: string; adId: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      <button
        type="button" disabled={busy} aria-label={`Remove spend for ${adId} on ${day}`} className="text-xs font-bold underline underline-offset-4 disabled:opacity-50"
        onClick={async () => {
          if (!window.confirm(`Remove the spend for ad ${adId} on ${day}? That day will show as missing until it is entered again.`)) return;
          setBusy(true);
          const r = await removeSpend(day, adId).catch(() => FAILED);
          setBusy(false);
          if (!r.ok) setError(r.problems[0]);
        }}
      >
        {busy ? "Removing…" : "Remove"}
      </button>
      {error && <span role="alert" className="block text-xs text-error">{error}</span>}
    </>
  );
}
