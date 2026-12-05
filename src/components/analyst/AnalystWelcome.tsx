"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, ChevronLeft } from "lucide-react";
import { experienceOptions } from "@/data/program";
import { ANALYST_CONSENT_LINE, CITY_MAX, linkedInState } from "@/lib/analyst-course";
import { DIAL_CODES, INDIA_DIAL, phoneOf } from "@/lib/sd-offer";
import "@/components/challenge/claude-welcome/claude-welcome.css";

type Step = 0 | 1 | 2 | 3 | 4;
const QUESTIONS = 4;

const field = "h-14 w-full rounded-2xl border border-black/10 bg-white px-4 text-[17px] text-ink outline-none transition-shadow placeholder:text-[#a1a1a6] focus:border-ink/30 focus:ring-4 focus:ring-black/5";
const primary = "inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-ink text-[17px] font-semibold text-white transition-all hover:bg-black active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-35 disabled:active:scale-100";
const quiet = "inline-flex h-11 w-full items-center justify-center rounded-xl text-[15px] font-medium text-[#6e6e73] transition-colors hover:text-ink disabled:opacity-50";
const title = "font-heading text-[32px] leading-[1.1] font-bold tracking-[-0.02em] text-ink sm:text-[40px]";
const lead = "mt-3 text-[17px] leading-snug text-[#6e6e73]";

const Spinner = () => <span aria-hidden="true" className="cw-spin size-5 rounded-full border-2 border-white/30 border-t-white" />;

/**
 * Enrolling in the Data Analyst course, the way the Claude bootcamp welcomes
 * people: one question a screen. Phone, city, experience (one tap), LinkedIn
 * (optional), then done. The name comes from Google. Nothing is saved until
 * the last question, in one call, so a half-finished enrolment leaves no row.
 * Pressing the last button is the agreement shown beneath it.
 */
export function AnalystWelcome({ firstName, firstModuleHref }: { firstName: string; firstModuleHref: string }) {
  const [step, setStep] = useState<Step>(0);
  const [direction, setDirection] = useState<"fwd" | "back">("fwd");
  const [dial, setDial] = useState(INDIA_DIAL);
  const [number, setNumber] = useState("");
  const [city, setCity] = useState("");
  const [experience, setExperience] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [busy, setBusy] = useState<null | "main" | "skip">(null);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const go = (to: Step) => {
    setDirection(to > step ? "fwd" : "back");
    setError(null);
    setStep(to);
  };

  // The field of each question is ready to type into, as on a phone's own setup.
  useEffect(() => {
    if (step !== 2 && step < 4) input.current?.focus({ preventScroll: true });
  }, [step]);

  const india = dial === INDIA_DIAL;
  const phoneOk = !!phoneOf(dial, number);
  const cityOk = city.trim().length > 0 && city.trim().length <= CITY_MAX;
  const li = linkedInState(linkedin);

  async function enrol(withLinkedin: boolean) {
    if (busy) return;
    setError(null);
    setBusy(withLinkedin ? "main" : "skip");
    const res = await fetch("/api/analyst/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dial, phone: number, city, experience, linkedin: withLinkedin ? linkedin : "", consent: true }),
    }).catch(() => null);
    const out = await res?.json().catch(() => null);
    setBusy(null);
    if (res?.ok && out?.ok) return go(4);
    setError(res?.status === 401 ? "Your sign-in has ended. Please sign in with Google again." : out?.error ?? "We couldn't reach the server. Check your connection and try again.");
  }

  const alert = error && <p role="alert" className="cw-shake rounded-xl bg-[#fff2ef] px-4 py-3 text-[15px] font-medium text-red">{error}</p>;

  return (
    <div className="w-full max-w-[440px]">
      {/* Where they are: four questions, then done. */}
      <div className="flex h-11 items-center gap-3">
        <button
          type="button"
          onClick={() => go((step - 1) as Step)}
          aria-label="Back"
          className={`-ml-2 inline-flex size-10 items-center justify-center rounded-full text-ink transition-opacity hover:bg-black/5 ${step > 0 && step < 4 ? "" : "pointer-events-none invisible"}`}
        >
          <ChevronLeft className="size-6" aria-hidden="true" />
        </button>
        <div className="flex flex-1 gap-1.5" role="progressbar" aria-label="Your progress" aria-valuemin={0} aria-valuemax={QUESTIONS} aria-valuenow={Math.min(step, QUESTIONS)}>
          {Array.from({ length: QUESTIONS }, (_, i) => (
            <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-black/10">
              <span className="block h-full rounded-full bg-ink transition-[width] duration-500 ease-out" style={{ width: step > i ? "100%" : "0%" }} />
            </span>
          ))}
        </div>
        <span className="w-10" aria-hidden="true" />
      </div>

      <div key={step} className={`cw-step cw-${direction} mt-8 sm:mt-12`}>
        {step === 0 && (
          <form onSubmit={(e) => { e.preventDefault(); if (phoneOk) go(1); }} className="flex flex-col">
            <p className="text-[15px] font-semibold text-red">✓ Welcome, {firstName}.</p>
            <h1 className={`mt-2 ${title}`}>What&apos;s your phone number?</h1>
            <p className={lead}>For course updates and to arrange your interview. We never share it.</p>
            <div className="mt-8 flex gap-2">
              {/* The list names each country; closed, it shows just the flag and code. */}
              <div className="relative w-[108px] flex-none">
                <select
                  value={dial}
                  onChange={(e) => setDial(e.target.value)}
                  aria-label="Country code"
                  autoComplete="tel-country-code"
                  className={`${field} cursor-pointer appearance-none text-transparent`}
                >
                  {DIAL_CODES.map((c) => (
                    <option key={c.dial} value={c.dial} className="text-ink">{`${c.flag} ${c.name} (+${c.dial})`}</option>
                  ))}
                </select>
                <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-4 flex items-center gap-1.5 text-[17px] text-ink">
                  {DIAL_CODES.find((c) => c.dial === dial)?.flag} +{dial}
                  <ChevronDown className="size-4 text-[#a1a1a6]" />
                </span>
              </div>
              <input
                ref={input}
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                aria-label="Phone number"
                placeholder={india ? "98765 43210" : "Phone number"}
                maxLength={20}
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                className={`${field} min-w-0`}
              />
            </div>
            <div className="mt-8 flex flex-col gap-3">
              <button type="submit" disabled={!phoneOk} className={primary}>Continue</button>
            </div>
          </form>
        )}

        {step === 1 && (
          <form onSubmit={(e) => { e.preventDefault(); if (cityOk) go(2); }} className="flex flex-col">
            <h1 className={title}>Which city are you in?</h1>
            <p className={lead}>It helps us arrange your interview.</p>
            <input
              ref={input}
              autoComplete="address-level2"
              aria-label="City"
              placeholder="Guwahati"
              maxLength={CITY_MAX}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={`${field} mt-8`}
            />
            <div className="mt-8 flex flex-col gap-3">
              <button type="submit" disabled={!cityOk} className={primary}>Continue</button>
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="flex flex-col">
            <h1 className={title}>How much experience do you have with data?</h1>
            <p className={lead}>Any answer is fine. The course starts from the basics.</p>
            {/* One tap answers and moves on. */}
            <div role="radiogroup" aria-label="Experience with data" className="mt-8 flex flex-col gap-2.5">
              {experienceOptions.map((o) => {
                const on = experience === o;
                return (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => { setExperience(o); window.setTimeout(() => go(3), 180); }}
                    className={`flex h-14 items-center justify-between rounded-2xl border bg-white px-4 text-left text-[17px] text-ink transition-all active:scale-[0.99] ${on ? "border-ink ring-4 ring-black/5" : "border-black/10 hover:border-ink/30"}`}
                  >
                    {o}
                    {on && <Check className="size-5" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <form onSubmit={(e) => { e.preventDefault(); if (li === "ok") enrol(true); }} className="flex flex-col">
            <h1 className={title}>Add your LinkedIn</h1>
            <p className={lead}>Optional. Your interviewer sees it, so the interview can start from what you&apos;ve already done.</p>
            <input
              ref={input}
              type="url"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              aria-label="LinkedIn profile"
              placeholder="linkedin.com/in/yourname"
              maxLength={200}
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              aria-invalid={li === "bad"}
              className={`${field} mt-8 ${li === "bad" ? "border-red/50" : ""}`}
            />
            {li === "bad" && <p className="mt-2 text-[14px] text-red">Paste your profile link, like linkedin.com/in/yourname.</p>}
            <div className="mt-8 flex flex-col gap-3">
              {alert}
              <button type="submit" disabled={li !== "ok" || !!busy} aria-busy={busy === "main"} className={primary}>
                {busy === "main" ? <Spinner /> : "Continue"}
              </button>
              <button type="button" onClick={() => enrol(false)} disabled={!!busy} className={quiet}>
                {busy === "skip" ? "Saving…" : "Skip for now"}
              </button>
              <p className="mt-2 text-center text-[13px] leading-snug text-[#86868b]">{ANALYST_CONSENT_LINE}</p>
            </div>
          </form>
        )}

        {step === 4 && (
          <div className="flex flex-col items-center text-center">
            <span className="cw-pop inline-flex size-20 items-center justify-center rounded-full bg-ink text-white" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path className="cw-tick" d="M5 12.5 10 17.5 19 7" /></svg>
            </span>
            <h1 className={`mt-6 ${title}`}>You&apos;re enrolled</h1>
            <p className={`${lead} max-w-[340px]`}>Module 1 is about what an analyst actually does, and the three questions to ask of any dataset.</p>
            <Link href={firstModuleHref} className={`${primary} mt-10 text-white! no-underline!`}>
              Start Module 1 <span aria-hidden="true">→</span>
            </Link>
            <Link href="/dashboard" className={`${quiet} mt-2 no-underline!`}>Go to your dashboard</Link>
          </div>
        )}
      </div>
    </div>
  );
}
