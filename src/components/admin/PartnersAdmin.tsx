"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createPartner, recordPartnerPayout, setPartnerActive, updatePartner } from "@/app/admin/partner-actions";
import { CopyText } from "@/components/admin/CopyText";
import { PARTNER_DEFAULT_PCT, PARTNER_KINDS, type PartnerInput } from "@/lib/partners";

const input = "border border-line/60 bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none";
const label = "flex flex-col gap-1 text-xs font-bold";
const BLANK: PartnerInput = { name: "", kind: "creator", code: "", price: "", pct: String(PARTNER_DEFAULT_PCT), contact: "", note: "", fee: "" };

/** The fields for one partner, for adding and for editing. */
function Fields({ v, set, full }: { v: PartnerInput; set: (v: PartnerInput) => void; full: number }) {
  const on = (k: keyof PartnerInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => set({ ...v, [k]: k === "code" ? e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") : e.target.value });
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <label className={label}>Name<input className={input} value={v.name} onChange={on("name")} maxLength={120} placeholder="Pratham" required /></label>
      <label className={label}>Type
        <select className={input} value={v.kind} onChange={on("kind")}>{PARTNER_KINDS.map((k) => <option key={k.key} value={k.key}>{k.label}</option>)}</select>
      </label>
      <label className={label}>Link code<input className={`${input} font-mono`} value={v.code} onChange={on("code")} maxLength={20} placeholder="PRATHAM" required /><span className="font-normal text-muted">klymb.ai/p/{v.code || "CODE"}</span></label>
      <label className={label}>Price through the link (₹)<input className={input} inputMode="numeric" value={v.price} onChange={on("price")} placeholder={`Blank = normal price`} /><span className="font-normal text-muted">Full price is ₹{full.toLocaleString("en-IN")}</span></label>
      <label className={label}>Commission %<input className={input} inputMode="numeric" value={v.pct} onChange={on("pct")} /><span className="font-normal text-muted">0 for a discount-only link</span></label>
      <label className={label}>Fixed fee paid (₹)<input className={input} inputMode="numeric" value={v.fee ?? ""} onChange={on("fee")} placeholder="Blank = none" /><span className="font-normal text-muted">For cost per sale and ROI</span></label>
      <label className={label}>Contact<input className={input} value={v.contact} onChange={on("contact")} maxLength={200} placeholder="Instagram, phone or email" /></label>
      <label className={`${label} sm:col-span-2 lg:col-span-3`}>Note<input className={input} value={v.note} onChange={on("note")} maxLength={500} placeholder="Deal terms, where they'll post…" /></label>
    </div>
  );
}

/** Adds a creator or faculty member. */
export function AddPartner({ full }: { full: number }) {
  const router = useRouter();
  const [v, setV] = useState(BLANK);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      className="card flex flex-col gap-4 p-5"
      onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await createPartner(v); setMsg(r.ok ? `Added. Their link is klymb.ai/p/${r.code}` : r.message); if (r.ok) { setV(BLANK); router.refresh(); } }); }}
    >
      <h2 className="text-sm font-extrabold">Add a creator or faculty member</h2>
      <Fields v={v} set={setV} full={full} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-paper disabled:opacity-40">{pending ? "Adding…" : "Add partner"}</button>
        {msg && <span role="status" className="text-xs text-muted">{msg}</span>}
      </div>
    </form>
  );
}

/** Edit, pause and copy link for one partner. */
export function PartnerControls({ id, link, active, start: startValues, full }: { id: string; link: string; active: boolean; start: PartnerInput; full: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [v, setV] = useState(startValues);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <CopyText text={link} className="underline underline-offset-2" />
        <button type="button" onClick={() => setOpen(!open)} className="border border-line/50 px-2 py-1 font-bold hover:bg-surface">{open ? "Close" : "Edit"}</button>
        <button
          type="button" disabled={pending}
          onClick={() => { if (active && !window.confirm("Pause this link? It will open the normal page at the normal price and credit nobody until you turn it back on.")) return; start(async () => { const r = await setPartnerActive(id, !active); setMsg(r.ok ? "" : r.message); router.refresh(); }); }}
          className="border border-line/50 px-2 py-1 font-bold hover:bg-surface disabled:opacity-50"
        >{active ? "Pause" : "Turn on"}</button>
      </div>
      {open && (
        <form
          className="flex flex-col gap-3 border-t border-line/20 pt-3"
          onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await updatePartner(id, v); setMsg(r.ok ? "Saved." : r.message); if (r.ok) { setOpen(false); router.refresh(); } }); }}
        >
          <Fields v={v} set={setV} full={full} />
          <p className="m-0 text-xs text-muted">A new link code keeps the old link working. A new commission applies to sales from now on.</p>
          <button type="submit" disabled={pending} className="self-start bg-ink px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-paper disabled:opacity-40">Save</button>
        </form>
      )}
      {msg && <span role="status" className="text-[11px] text-muted">{msg}</span>}
    </div>
  );
}

/** "Mark paid": what was paid to one partner for one month. */
export function PartnerPayoutForm({ id, month, suggested }: { id: string; month: string; suggested: number }) {
  const router = useRouter();
  const [rupees, setRupees] = useState(suggested > 0 ? String(suggested / 100) : "");
  const [method, setMethod] = useState("upi");
  const [reference, setReference] = useState("");
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await recordPartnerPayout({ id, month, rupees, method, reference }); setMsg(r.ok ? "Saved." : r.message); if (r.ok) { setReference(""); router.refresh(); } }); }}
      className="flex flex-wrap items-center gap-1.5"
    >
      <input aria-label="Amount paid in rupees" inputMode="decimal" value={rupees} onChange={(e) => setRupees(e.target.value)} placeholder="₹" className="w-20 border border-line/50 bg-white px-2 py-1 text-xs" />
      <select aria-label="How it was paid" value={method} onChange={(e) => setMethod(e.target.value)} className="border border-line/50 bg-white px-1.5 py-1 text-xs">
        <option value="upi">UPI</option><option value="bank">Bank</option><option value="other">Other</option>
      </select>
      <input aria-label="Reference" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="UTR / ref" maxLength={120} className="w-24 border border-line/50 bg-white px-2 py-1 text-xs" />
      <button type="submit" disabled={pending || !rupees} className="bg-ink px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-paper disabled:opacity-40">Mark paid</button>
      {msg && <span role="status" className="w-full text-[11px] text-muted">{msg}</span>}
    </form>
  );
}
