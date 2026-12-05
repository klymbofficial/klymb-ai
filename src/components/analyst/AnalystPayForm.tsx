"use client";

import { useState } from "react";
import { ANALYST_PRICE } from "@/lib/analyst-course";
import { formatINR } from "@/lib/format";
import { loadCheckout, type RazorpaySuccess } from "@/lib/razorpay-checkout";

const button = "flex items-center justify-between gap-4 rounded-full bg-red-strong px-[22px] py-4 text-[17px] font-extrabold text-white transition-[background-color,transform] duration-150 hover:bg-red-press active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60";

const Arrow = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>;

/**
 * The pay step of the Data Analyst course, for someone already enrolled (free,
 * through the welcome steps). The payment window uses the details they enrolled
 * with; who is paying and the amount both come from the server. On success it
 * goes back to where the free part stopped.
 */
export function AnalystPayForm({ email, resumeHref, modules }: { email: string; resumeHref: string; modules: number }) {
  const [busy, setBusy] = useState(false);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const firstModuleHref = resumeHref;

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
          setPaid(true);
          window.location.assign(firstModuleHref);
        } else fail(out?.error ?? `We could not confirm the payment. Email us with payment ID ${r.razorpay_payment_id}.`);
      },
      modal: { ondismiss: () => { setBusy(false); setError("Payment cancelled. You can try again any time."); } },
    });
    rzp.on("payment.failed", (r) => fail(r.error?.description ?? "The payment failed. No money was taken; please try again."));
    rzp.open();
  }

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
