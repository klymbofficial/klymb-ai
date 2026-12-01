"use client";

import { useState } from "react";
import { addManualPayment } from "@/app/admin/payment-actions";

const input = "border border-line/60 bg-white px-3 py-2 text-sm font-normal focus:border-ink focus:outline-none";
const BLANK = { email: "", name: "", course: "system-design", amount: "", note: "" };

/**
 * For money paid outside Razorpay: records it, opens the course for that
 * email, and sends the same welcome and receipt a Razorpay buyer gets.
 */
export function AddPaymentForm() {
  const [f, setF] = useState(BLANK);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: keyof typeof BLANK, v: string) => setF((p) => ({ ...p, [k]: v }));

  return (
    <details className="card mb-8 p-5">
      <summary className="cursor-pointer text-sm font-extrabold">Add a payment made outside Razorpay</summary>
      <p className="mt-2 max-w-2xl text-xs text-muted">
        For someone who paid by bank transfer, PayPal or UPI to the team. This opens the course for their email and sends them the same
        welcome and receipt a Razorpay buyer gets. Ask them to sign in with exactly this Google account.
      </p>
      <form
        className="mt-4 flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!confirm(`Open ${f.course === "system-design" ? "System Design" : "Data Analyst"} for ${f.email.trim()} and email them now?`)) return;
          setBusy(true);
          setMsg(null);
          const r = await addManualPayment({ email: f.email, name: f.name, course: f.course, amountRupees: Number(f.amount), note: f.note });
          setBusy(false);
          if (!r.ok) return setMsg({ ok: false, text: r.message });
          setMsg({ ok: true, text: `Added (${r.reference}). ${f.email.trim()} can open the course now, and the welcome email is on its way.` });
          setF(BLANK);
        }}
      >
        <div className="flex flex-wrap gap-3">
          <label className="flex flex-[2_1_220px] flex-col gap-1 text-xs font-bold">
            Their Gmail
            <input required type="email" placeholder="name@gmail.com" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="off" spellCheck={false} className={input} />
          </label>
          <label className="flex flex-[2_1_180px] flex-col gap-1 text-xs font-bold">
            Name
            <input required maxLength={120} placeholder="Full name" value={f.name} onChange={(e) => set("name", e.target.value)} className={input} />
          </label>
          <label className="flex flex-[1_1_160px] flex-col gap-1 text-xs font-bold">
            Course
            <select value={f.course} onChange={(e) => set("course", e.target.value)} className={input}>
              <option value="system-design">System Design</option>
              <option value="data-analyst">Data Analyst</option>
            </select>
          </label>
          <label className="flex flex-[1_1_140px] flex-col gap-1 text-xs font-bold">
            Amount received (₹)
            <input required type="number" min={1} step="0.01" value={f.amount} onChange={(e) => set("amount", e.target.value)} className={input} />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-xs font-bold">
          How they paid (optional)
          <input maxLength={300} placeholder="e.g. $30 via PayPal from Pakistan, 1 Dec" value={f.note} onChange={(e) => set("note", e.target.value)} className={input} />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={busy} className="bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-paper disabled:opacity-50">
            {busy ? "Adding…" : "Add and send welcome"}
          </button>
          {msg && <p role={msg.ok ? "status" : "alert"} className={`text-xs font-semibold ${msg.ok ? "text-ink" : "text-error"}`}>{msg.text}</p>}
        </div>
      </form>
    </details>
  );
}
