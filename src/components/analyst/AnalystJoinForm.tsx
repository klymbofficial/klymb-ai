"use client";

import { metaPurchase } from "@/lib/meta-pixel";
import { useState } from "react";
import { experienceOptions } from "@/data/program";
import { ANALYST_CONSENT, ANALYST_PRICE, joinProblems, linkedInState } from "@/lib/analyst-course";
import { formatINR } from "@/lib/format";
import { loadCheckout, type RazorpaySuccess } from "@/lib/razorpay-checkout";
import { DIAL_CODES, INDIA_DIAL } from "@/lib/sd-offer";
import { keepPhoneChars } from "@/lib/phone-input";

const base = "box-border min-h-12 rounded-xl border border-ink/25 bg-paper px-4 py-3 text-[15px] text-ink outline-none focus:border-ink";
const input = `${base} w-full`;
const label = "mb-2 block text-sm font-bold";
const button = "flex items-center justify-between gap-4 rounded-full bg-red-strong px-[22px] py-4 text-[17px] font-extrabold text-white transition-[background-color,transform] duration-150 hover:bg-red-press active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60";

interface Initial { name: string; dial: string; phone: string; city: string; experience: string; linkedin: string }

const Arrow = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>;

/**
 * Two steps of the Data Analyst course. "enrol": the join form, free, which
 * opens the free part of Module 1; nothing here says there is a fee.
 * "pay": for someone already enrolled, the payment window, using the details
 * they enrolled with. Who is paying and the amount both come from the server.
 * On success either goes to Module 1.
 */
export function AnalystJoinForm({ initial, email, firstModuleHref, mode = "enrol", modules = 16 }: { initial: Initial; email: string; firstModuleHref: string; mode?: "enrol" | "pay"; modules?: number }) {
  const [name, setName] = useState(initial.name);
  const [dial, setDial] = useState(initial.dial || INDIA_DIAL);
  const [phone, setPhone] = useState(initial.phone);
  const [city, setCity] = useState(initial.city);
  const [experience, setExperience] = useState(initial.experience);
  const [linkedin, setLinkedin] = useState(initial.linkedin);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const li = linkedInState(linkedin);

  async function enrol(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    const problems = joinProblems({ name, dial, phone, city, experience, linkedin, consent });
    if (problems.length) return setError(`Add ${problems.join(", ")}.`);

    setBusy(true);
    const res = await fetch("/api/analyst/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, dial, phone, city, experience, linkedin, consent }),
    }).catch(() => null);
    const out = await res?.json().catch(() => null);
    if (res?.ok && out?.ok) { window.location.assign(firstModuleHref); return; }
    setBusy(false);
    setError(res?.status === 401 ? "Your sign-in has ended. Please sign in with Google again." : out?.error ?? "Could not enrol you right now. Please try again.");
  }

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    const fail = (message: string) => { setBusy(false); setError(message); };

    if (!(await loadCheckout()) || !window.Razorpay) return fail("Could not load the payment window. Check your connection and try again.");

    const res = await fetch("/api/analyst/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ saved: true }),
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
          metaPurchase(order, "Data Analyst");
          setPaid(true);
          window.location.assign(firstModuleHref);
        } else fail(out?.error ?? `We could not confirm the payment. Email us with payment ID ${r.razorpay_payment_id}.`);
      },
      modal: { ondismiss: () => { setBusy(false); setError("Payment cancelled. You can try again any time."); } },
    });
    rzp.on("payment.failed", (r) => fail(r.error?.description ?? "The payment failed. No money was taken; please try again."));
    rzp.open();
  }

  if (mode === "pay") {
    return (
      <form onSubmit={pay} noValidate aria-label="Unlock the Data Analyst course" className="grid gap-[18px]">
        <span className="text-xs uppercase tracking-[0.12em] text-red-deep">You finished the free part</span>
        <p className="display text-[clamp(26px,2.6vw,34px)] leading-[1.05] tracking-[-0.03em]">Unlock all {modules} modules and the interview for {formatINR(ANALYST_PRICE)}.</p>
        <p className="text-[15px] leading-relaxed text-ink/80">Paid once. Your progress so far is kept, and you carry on from where you stopped.</p>
        <p className="text-sm text-ink/75">Signed in as <strong className="text-ink">{email}</strong>. The course opens for this account.</p>
        {error && <p role="alert" className="text-sm font-semibold text-red-deep">{error}</p>}
        {paid && <p role="status" className="rounded-xl bg-paper px-4 py-3 text-[15px] font-bold">Payment received. Opening the course…</p>}
        <div className="grid gap-2.5">
          <button type="submit" disabled={busy || paid} className={button}>
            {paid ? "Payment received" : busy ? "Opening payment…" : `Pay ${formatINR(ANALYST_PRICE)} and continue`}
            <Arrow />
          </button>
          <span className="text-[13px] text-ink/70">Payments are processed securely by Razorpay.</span>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={enrol} noValidate aria-label="Enrol in the Data Analyst course" className="grid gap-[18px]">
      <p className="text-sm text-ink/75">Signed in as <strong className="text-ink">{email}</strong>. The course opens for this account.</p>

      <div>
        <label htmlFor="aj-name" className={label}>Your name</label>
        <input id="aj-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={input} />
      </div>

      <div>
        <label htmlFor="aj-phone" className={label}>Phone</label>
        <div className="flex gap-2">
          <select aria-label="Country code" value={dial} onChange={(e) => setDial(e.target.value)} className={`${base} w-auto flex-none cursor-pointer`}>
            {DIAL_CODES.map((c) => <option key={c.dial} value={c.dial}>{c.flag} +{c.dial}</option>)}
          </select>
          <input id="aj-phone" type="tel" inputMode="tel" autoComplete="tel-national" value={phone} onChange={(e) => { keepPhoneChars(e); setPhone(e.target.value); }} className={`${base} min-w-0 flex-1`} />
        </div>
      </div>

      <div className="grid gap-[18px] [grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))]">
        <div>
          <label htmlFor="aj-city" className={label}>City</label>
          <input id="aj-city" autoComplete="address-level2" value={city} onChange={(e) => setCity(e.target.value)} className={input} />
        </div>
        <div>
          <label htmlFor="aj-exp" className={label}>Experience with data</label>
          <select id="aj-exp" value={experience} onChange={(e) => setExperience(e.target.value)} className={`${input} cursor-pointer`}>
            <option value="">Choose one</option>
            {experienceOptions.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="aj-li" className={label}>LinkedIn profile <span className="font-normal text-ink/65">(optional)</span></label>
        <input
          id="aj-li"
          type="text"
          inputMode="url"
          autoComplete="url"
          placeholder="linkedin.com/in/your-name"
          value={linkedin}
          onChange={(e) => setLinkedin(e.target.value)}
          aria-invalid={li === "bad"}
          aria-describedby="aj-li-help"
          className={`${input} ${li === "bad" ? "border-red-strong" : ""}`}
        />
        {li === "bad"
          ? <p id="aj-li-help" role="alert" className="mt-2 text-[13px] text-red-deep">That doesn’t look like a LinkedIn profile link. It should look like linkedin.com/in/your-name. Or leave it blank.</p>
          : <p id="aj-li-help" className="mt-2 text-[13px] text-ink/70">Your interviewer sees it, so the interview can start from what you’ve already done.</p>}
      </div>

      <label htmlFor="aj-consent" className="flex cursor-pointer items-start gap-3 text-sm leading-normal">
        <input id="aj-consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-[3px] h-[18px] w-[18px] flex-none accent-[#83050B]" />
        <span>{ANALYST_CONSENT}</span>
      </label>

      {error && <p role="alert" className="text-sm font-semibold text-red-deep">{error}</p>}

      <button type="submit" disabled={busy} className={button}>
        {busy ? "Enrolling…" : "Enrol and start reading"}
        <Arrow />
      </button>
    </form>
  );
}
