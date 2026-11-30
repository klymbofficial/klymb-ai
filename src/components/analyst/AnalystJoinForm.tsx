"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { experienceOptions } from "@/data/program";
import { ANALYST_CONSENT, ANALYST_PRICE, joinProblems } from "@/lib/analyst-course";
import { formatINR } from "@/lib/format";
import { loadCheckout, type RazorpaySuccess } from "@/lib/razorpay-checkout";
import { DIAL_CODES, INDIA_DIAL } from "@/lib/sd-offer";

const field = "mt-2 w-full rounded-lg border border-line/50 bg-surface/60 px-4 py-3 text-[15px] outline-none focus:border-ink";

interface Initial { name: string; dial: string; phone: string; city: string; experience: string }

/**
 * The join form and the payment window. Who is paying comes from the signed-in
 * Google account on the server and the amount from the server too: this sends
 * only what the buyer typed. On success it goes straight to Module 1.
 */
export function AnalystJoinForm({ initial, email, firstModuleHref }: { initial: Initial; email: string; firstModuleHref: string }) {
  const [name, setName] = useState(initial.name);
  const [dial, setDial] = useState(initial.dial || INDIA_DIAL);
  const [phone, setPhone] = useState(initial.phone);
  const [city, setCity] = useState(initial.city);
  const [experience, setExperience] = useState(initial.experience);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    const problems = joinProblems({ name, dial, phone, city, experience, consent });
    if (problems.length) return setError(`Add ${problems.join(", ")}.`);

    setBusy(true);
    const fail = (message: string) => { setBusy(false); setError(message); };

    if (!(await loadCheckout()) || !window.Razorpay) return fail("Could not load the payment window. Check your connection and try again.");

    const res = await fetch("/api/analyst/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, dial, phone, city, experience, consent }),
    }).catch(() => null);
    const order = await res?.json().catch(() => null);
    if (res?.status === 409 && order?.enrolled) { window.location.assign(firstModuleHref); return; }
    if (res?.status === 401) return fail("Your sign-in has ended. Please sign in with Google again.");
    if (!res?.ok || !order?.order_id) return fail(order?.error ?? "Could not start the payment. Please try again.");

    const rzp = new window.Razorpay({
      key: order.key_id,
      order_id: order.order_id,
      amount: order.amount,
      currency: order.currency,
      name: "Klymb.ai",
      description: "Data Analyst course",
      prefill: order.prefill,
      theme: { color: "#83050B" },
      handler: async (r: RazorpaySuccess) => {
        const v = await fetch("/api/verify-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(r),
        }).catch(() => null);
        const out = await v?.json().catch(() => null);
        if (v?.ok && out?.ok) {
          setPaid(true);
          window.location.assign(firstModuleHref);
        } else fail(out?.error ?? `We could not confirm the payment. Email us with payment ID ${r.razorpay_payment_id}.`);
      },
      modal: { ondismiss: () => { setBusy(false); setError("Payment cancelled. You can try again any time."); } },
    });
    rzp.on("payment.failed", (r) => fail(r.error?.description ?? "The payment failed. No money was taken; please try again."));
    rzp.open();
  }

  if (paid) return <p role="status" className="rounded-card bg-card px-5 py-4 text-[15px] font-bold shadow-card">Payment received. Opening the course…</p>;

  return (
    <form onSubmit={pay} noValidate className="card max-w-xl p-6 sm:p-8">
      <p className="text-sm text-muted">Signed in as <strong className="text-ink">{email}</strong>. The course opens for this account.</p>

      <label htmlFor="aj-name" className="mt-5 block text-sm font-bold">Your name</label>
      <input id="aj-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} />

      <label htmlFor="aj-phone" className="mt-5 block text-sm font-bold">Phone</label>
      <div className="mt-2 flex gap-2">
        <select aria-label="Country code" value={dial} onChange={(e) => setDial(e.target.value)} className="rounded-lg border border-line/50 bg-surface/60 px-3 py-3 text-[15px] outline-none focus:border-ink">
          {DIAL_CODES.map((c) => <option key={c.dial} value={c.dial}>{c.flag} +{c.dial}</option>)}
        </select>
        <input id="aj-phone" type="tel" inputMode="tel" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-line/50 bg-surface/60 px-4 py-3 text-[15px] outline-none focus:border-ink" />
      </div>

      <label htmlFor="aj-city" className="mt-5 block text-sm font-bold">City</label>
      <input id="aj-city" autoComplete="address-level2" value={city} onChange={(e) => setCity(e.target.value)} className={field} />

      <label htmlFor="aj-exp" className="mt-5 block text-sm font-bold">Experience with data</label>
      <select id="aj-exp" value={experience} onChange={(e) => setExperience(e.target.value)} className={field}>
        <option value="">Choose one</option>
        {experienceOptions.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>

      <label htmlFor="aj-consent" className="mt-6 flex items-start gap-3 text-sm">
        <input id="aj-consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#83050B]" />
        <span>{ANALYST_CONSENT}</span>
      </label>

      {error && <p role="alert" className="mt-5 text-sm font-semibold text-red-deep">{error}</p>}

      <div className="mt-6">
        <Button type="submit" disabled={busy} soft arrow className="rounded-full px-7">
          {busy ? "Opening payment…" : `Pay ${formatINR(ANALYST_PRICE)} and start`}
        </Button>
      </div>
      <p className="mt-4 text-xs text-muted">Payments are processed securely by Razorpay.</p>
    </form>
  );
}
