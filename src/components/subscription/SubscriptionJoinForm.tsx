"use client";

import { metaPurchase } from "@/lib/meta-pixel";
import { useState } from "react";
import { joinProblems, linkedInState } from "@/lib/analyst-course";
import { PROFILE_MAX, STUDY_YEARS, SUBSCRIPTION_CONSENT, SUBSCRIPTION_NAME, SUBSCRIPTION_PRICE, SUBSCRIPTION_STAGES, profileProblems, stageOf } from "@/lib/subscription";
import { formatINR } from "@/lib/format";
import { loadCheckout, type RazorpaySuccess } from "@/lib/razorpay-checkout";
import { DIAL_CODES, INDIA_DIAL } from "@/lib/sd-offer";

const base = "box-border min-h-12 rounded-xl border border-ink/25 bg-paper px-4 py-3 text-[15px] text-ink outline-none focus:border-ink";
const input = `${base} w-full`;
const label = "mb-2 block text-sm font-bold";

interface Initial { name: string; dial: string; phone: string; city: string; experience: string; linkedin: string; college: string; branch: string; studyYear: string; company: string; jobRole: string }

const Arrow = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>;

/**
 * The subscription's join form and payment window, the Data Analyst form's
 * twin. Who is paying comes from the signed-in Google account on the server
 * and the amount from the server too: this sends only what the buyer typed.
 * On success it goes to the course library, where every course is open.
 */
export function SubscriptionJoinForm({ initial, email, doneHref }: { initial: Initial; email: string; doneHref: string }) {
  const [name, setName] = useState(initial.name);
  const [dial, setDial] = useState(initial.dial || INDIA_DIAL);
  const [phone, setPhone] = useState(initial.phone);
  const [city, setCity] = useState(initial.city);
  const [experience, setExperience] = useState(initial.experience);
  const [linkedin, setLinkedin] = useState(initial.linkedin);
  const [college, setCollege] = useState(initial.college);
  const [branch, setBranch] = useState(initial.branch);
  const [studyYear, setStudyYear] = useState(initial.studyYear);
  const [company, setCompany] = useState(initial.company);
  const [jobRole, setJobRole] = useState(initial.jobRole);
  const stage = stageOf(experience);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const li = linkedInState(linkedin);

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    const problems = [
      ...joinProblems({ name, dial, phone, city, experience, linkedin, consent }, SUBSCRIPTION_STAGES),
      ...profileProblems(stage, { college, branch, studyYear, company, jobRole }),
    ];
    if (problems.length) return setError(`Add ${problems.join(", ")}.`);

    setBusy(true);
    const fail = (message: string) => { setBusy(false); setError(message); };

    if (!(await loadCheckout()) || !window.Razorpay) return fail("Could not load the payment window. Check your connection and try again.");

    const res = await fetch("/api/subscription/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, dial, phone, city, experience, linkedin, consent, college, branch, studyYear, company, jobRole }),
    }).catch(() => null);
    const order = await res?.json().catch(() => null);
    if (res?.status === 409 && order?.enrolled) { window.location.assign(doneHref); return; }
    if (res?.status === 401) return fail("Your sign-in has ended. Please sign in with Google again.");
    if (!res?.ok || !order?.order_id) return fail(order?.error ?? "Could not start the payment. Please try again.");

    const rzp = new window.Razorpay({
      key: order.key_id,
      order_id: order.order_id,
      amount: order.amount,
      currency: order.currency,
      name: "Klymb.ai",
      description: SUBSCRIPTION_NAME,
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
          metaPurchase(order, SUBSCRIPTION_NAME);
          setPaid(true);
          window.location.assign(doneHref);
        } else fail(out?.error ?? `We could not confirm the payment. Email us with payment ID ${r.razorpay_payment_id}.`);
      },
      modal: { ondismiss: () => { setBusy(false); setError("Payment cancelled. You can try again any time."); } },
    });
    rzp.on("payment.failed", (r) => fail(r.error?.description ?? "The payment failed. No money was taken; please try again."));
    rzp.open();
  }

  return (
    <form onSubmit={pay} noValidate aria-label={`Join ${SUBSCRIPTION_NAME}`} className="grid gap-[18px]">
      <p className="text-sm text-ink/75">Signed in as <strong className="text-ink">{email}</strong>. Every course opens for this account.</p>

      <div>
        <label htmlFor="sj-name" className={label}>Your name</label>
        <input id="sj-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={input} />
      </div>

      <div>
        <label htmlFor="sj-phone" className={label}>Phone</label>
        <div className="flex gap-2">
          <select aria-label="Country code" value={dial} onChange={(e) => setDial(e.target.value)} className={`${base} w-auto flex-none cursor-pointer`}>
            {DIAL_CODES.map((c) => <option key={c.dial} value={c.dial}>{c.flag} +{c.dial}</option>)}
          </select>
          <input id="sj-phone" type="tel" inputMode="tel" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(e.target.value)} className={`${base} min-w-0 flex-1`} />
        </div>
      </div>

      <div className="grid gap-[18px] [grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))]">
        <div>
          <label htmlFor="sj-city" className={label}>City</label>
          <input id="sj-city" autoComplete="address-level2" value={city} onChange={(e) => setCity(e.target.value)} className={input} />
        </div>
        <div>
          <label htmlFor="sj-exp" className={label}>Where are you now?</label>
          <select id="sj-exp" value={experience} onChange={(e) => setExperience(e.target.value)} className={`${input} cursor-pointer`}>
            <option value="">Choose one</option>
            {SUBSCRIPTION_STAGES.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      </div>

      {/* Asked by stage: students and freshers about their studies, working people about their job. */}
      {(stage === "student" || stage === "fresher") && (
        <div className="grid gap-[18px] [grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))]">
          <div className="col-span-full">
            <label htmlFor="sj-college" className={label}>College name</label>
            <input id="sj-college" autoComplete="organization" maxLength={PROFILE_MAX.college} value={college} onChange={(e) => setCollege(e.target.value)} className={input} />
          </div>
          <div>
            <label htmlFor="sj-branch" className={label}>Branch</label>
            <input id="sj-branch" placeholder="e.g. Computer Science" maxLength={PROFILE_MAX.branch} value={branch} onChange={(e) => setBranch(e.target.value)} className={input} />
          </div>
          {stage === "student" && (
            <div>
              <label htmlFor="sj-year" className={label}>Year of study</label>
              <select id="sj-year" value={studyYear} onChange={(e) => setStudyYear(e.target.value)} className={`${input} cursor-pointer`}>
                <option value="">Choose one</option>
                {STUDY_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          )}
        </div>
      )}
      {stage === "working" && (
        <div className="grid gap-[18px] [grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))]">
          <div>
            <label htmlFor="sj-company" className={label}>Company</label>
            <input id="sj-company" autoComplete="organization" maxLength={PROFILE_MAX.company} value={company} onChange={(e) => setCompany(e.target.value)} className={input} />
          </div>
          <div>
            <label htmlFor="sj-role" className={label}>Role</label>
            <input id="sj-role" autoComplete="organization-title" placeholder="e.g. Software Engineer" maxLength={PROFILE_MAX.jobRole} value={jobRole} onChange={(e) => setJobRole(e.target.value)} className={input} />
          </div>
        </div>
      )}

      <div>
        <label htmlFor="sj-li" className={label}>LinkedIn profile <span className="font-normal text-ink/65">(optional)</span></label>
        <input
          id="sj-li"
          type="text"
          inputMode="url"
          autoComplete="url"
          placeholder="linkedin.com/in/your-name"
          value={linkedin}
          onChange={(e) => setLinkedin(e.target.value)}
          aria-invalid={li === "bad"}
          aria-describedby="sj-li-help"
          className={`${input} ${li === "bad" ? "border-red-strong" : ""}`}
        />
        {li === "bad"
          ? <p id="sj-li-help" role="alert" className="mt-2 text-[13px] text-red-deep">That doesn’t look like a LinkedIn profile link. It should look like linkedin.com/in/your-name. Or leave it blank.</p>
          : <p id="sj-li-help" className="mt-2 text-[13px] text-ink/70">Your mentor sees it, so career guidance can start from what you’ve already done.</p>}
      </div>

      <label htmlFor="sj-consent" className="flex cursor-pointer items-start gap-3 text-sm leading-normal">
        <input id="sj-consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-[3px] h-[18px] w-[18px] flex-none accent-[#83050B]" />
        <span>{SUBSCRIPTION_CONSENT}</span>
      </label>

      {error && <p role="alert" className="text-sm font-semibold text-red-deep">{error}</p>}
      {paid && <p role="status" className="rounded-xl bg-paper px-4 py-3 text-[15px] font-bold">Payment received. Opening your courses…</p>}

      <div className="grid gap-2.5">
        <button
          type="submit"
          disabled={busy || paid}
          className="flex items-center justify-between gap-4 rounded-full bg-red-strong px-[22px] py-4 text-[17px] font-extrabold text-white transition-[background-color,transform] duration-150 hover:bg-red-press active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {paid ? "Payment received" : busy ? "Opening payment…" : `Pay ${formatINR(SUBSCRIPTION_PRICE)} and subscribe`}
          <Arrow />
        </button>
        <span className="text-[13px] text-ink/70">Payments are processed securely by Razorpay.</span>
      </div>
    </form>
  );
}
