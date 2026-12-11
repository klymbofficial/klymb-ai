"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { ChevronDown, ChevronLeft } from "lucide-react";
import { finishWelcome, saveWelcomeLinkedin, saveWelcomePhone, type WelcomeResult } from "@/app/(learn)/learn/tracks/[slug]/welcome/actions";
import { normaliseLinkedinSlug } from "@/lib/learner/evidence";
import { DIAL_CODES, INDIA_DIAL, phoneOf } from "@/lib/sd-offer";
import { PHONE_OTP_REQUIRED } from "@/lib/phone-otp";
import { checkCode, OTP_LENGTH, otpConfigured, resendCode, sendCode, sendProblem } from "./msg91-widget";
import "./claude-welcome.css";
import { keepPhoneChars } from "@/lib/phone-input";

const RESEND_AFTER = 30;

/** "+919876543210" → "+91 98765 43210"; other countries just get a space after the code. */
const pretty = (dial: string, phone: string) => {
  const rest = phone.slice(dial.length + 1);
  return dial === INDIA_DIAL ? `+91 ${rest.slice(0, 5)} ${rest.slice(5)}` : `+${dial} ${rest}`;
};

type Step = 0 | 1 | 2 | 3;
const QUESTIONS = 3;

const field = "h-14 w-full rounded-2xl border border-black/10 bg-white px-4 text-[17px] text-ink outline-none transition-shadow placeholder:text-[#a1a1a6] focus:border-ink/30 focus:ring-4 focus:ring-black/5";
const primary = "inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-ink text-[17px] font-semibold text-white transition-all hover:bg-black active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-35 disabled:active:scale-100";
const quiet = "inline-flex h-11 w-full items-center justify-center rounded-xl text-[15px] font-medium text-[#6e6e73] transition-colors hover:text-ink";

const Spinner = () => <span aria-hidden="true" className="cw-spin size-5 rounded-full border-2 border-white/30 border-t-white" />;

/**
 * The Claude bootcamp's welcome: one question a screen, saved as each is
 * answered. Phone (required), LinkedIn (optional), then the WhatsApp group,
 * joined or left for later, and on to Day 0 (`next`).
 */
export function ClaudeWelcome({
  firstName, phone: savedPhone, linkedin: savedLinkedin, group, next,
}: {
  firstName: string;
  /** Their saved number, when they got that far before. */
  phone: { dial: string; number: string } | null;
  linkedin: string;
  group: string;
  next: string;
}) {
  // Back after leaving half-way: pick up at the first step not yet answered.
  const [step, setStep] = useState<Step>(savedPhone ? 1 : 0);
  const [direction, setDirection] = useState<"fwd" | "back">("fwd");
  const [dial, setDial] = useState(savedPhone?.dial ?? INDIA_DIAL);
  const [number, setNumber] = useState(savedPhone?.number ?? "");
  const [linkedin, setLinkedin] = useState(savedLinkedin);
  const [joined, setJoined] = useState(false);
  /** The Indian number a code was sent to: the phone step then asks for the code. */
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [wait, setWait] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<null | "main" | "skip">(null);
  const [, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  const go = (to: Step) => {
    setDirection(to > step ? "fwd" : "back");
    setError(null);
    setStep(to);
  };

  // The field of each question is ready to type into, as on a phone's own setup.
  useEffect(() => {
    if (step < 2) input.current?.focus({ preventScroll: true });
  }, [step, sentTo]);

  // The resend countdown.
  useEffect(() => {
    if (wait <= 0) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [wait]);

  const save = (which: "main" | "skip", call: () => Promise<WelcomeResult>, then: () => void) => {
    setError(null);
    setBusy(which);
    startTransition(async () => {
      let result: WelcomeResult;
      try {
        result = await call();
      } catch {
        result = { ok: false, error: "We couldn't reach the server. Check your connection and try again." };
      }
      setBusy(null);
      if (!result.ok) {
        setError(result.error);
        // A finish refused for want of a phone: back to that question.
        if (result.error.startsWith("Add your phone")) go(0);
        return;
      }
      then();
    });
  };

  const phoneOk = !!phoneOf(dial, number);
  const linkedinTyped = linkedin.trim().length > 0;
  const linkedinOk = !linkedinTyped || !!normaliseLinkedinSlug(linkedin);
  const india = dial === INDIA_DIAL;
  /** An SMS code first: Indian numbers, while the code step is switched on (lib/phone-otp.ts). */
  const needsCode = india && PHONE_OTP_REQUIRED;
  const nextLabel = next.endsWith("/setup") ? "Start Day 0" : `Continue to Day ${next.split("/").pop()}`;

  const submitPhone = (e: React.FormEvent) => {
    e.preventDefault();
    const phone = phoneOf(dial, number);
    if (!phone || busy) return;
    // Outside India the number is saved as typed (app.klymb.ai sends codes in India only).
    if (!needsCode) return save("main", () => saveWelcomePhone(dial, number), () => go(1));
    if (!otpConfigured) return setError("Phone verification isn't set up yet. Please try again a little later.");
    setError(null);
    setBusy("main");
    sendCode(phone).then(
      () => { setBusy(null); setCode(""); setDirection("fwd"); setSentTo(phone); setWait(RESEND_AFTER); },
      (e) => { setBusy(null); setError(sendProblem(e)); },
    );
  };

  const verify = (typed: string) => {
    if (typed.length !== OTP_LENGTH || busy) return;
    setError(null);
    setBusy("main");
    startTransition(async () => {
      let token: string | null = null;
      try {
        token = await checkCode(typed);
      } catch {
        setBusy(null);
        setError("We couldn't reach the OTP service. Try again.");
        return;
      }
      if (!token) {
        setBusy(null);
        setCode("");
        setError("That code isn't right. Check the SMS and try again.");
        return;
      }
      setBusy(null);
      save("main", () => saveWelcomePhone(dial, number, token), () => { setSentTo(null); go(1); });
    });
  };

  const resend = () => {
    if (wait > 0 || busy) return;
    setError(null);
    setWait(RESEND_AFTER);
    resendCode().catch((e) => { setWait(0); setError(sendProblem(e, true)); });
  };

  const changeNumber = () => {
    setDirection("back");
    setError(null);
    setSentTo(null);
    setCode("");
  };
  const submitLinkedin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkedinOk || busy) return;
    save("main", () => saveWelcomeLinkedin(linkedin), () => go(2));
  };
  const finish = (didJoin: boolean) => {
    if (busy) return;
    setJoined(didJoin);
    save(didJoin ? "main" : "skip", () => finishWelcome(didJoin), () => go(3));
  };

  const alert = error && <p role="alert" className="cw-shake rounded-xl bg-[#fff2ef] px-4 py-3 text-[15px] font-medium text-red">{error}</p>;

  return (
    <div className="w-full max-w-[440px]">
      {/* Where they are: three questions, then done. */}
      <div className="flex h-11 items-center gap-3">
        <button
          type="button"
          onClick={() => (sentTo && step === 0 ? changeNumber() : go((step - 1) as Step))}
          aria-label="Back"
          className={`-ml-2 inline-flex size-10 items-center justify-center rounded-full text-ink transition-opacity hover:bg-black/5 ${(step > 0 && step < 3) || (step === 0 && sentTo) ? "" : "pointer-events-none invisible"}`}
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

      <div key={`${step}${sentTo ? "-code" : ""}`} className={`cw-step cw-${direction} mt-8 sm:mt-12`}>
        {step === 0 && sentTo && (
          <form onSubmit={(e) => { e.preventDefault(); verify(code); }} className="flex flex-col">
            <h1 className="font-heading text-[32px] leading-[1.1] font-bold tracking-[-0.02em] text-ink sm:text-[40px]">Enter the code</h1>
            <p className="mt-3 text-[17px] leading-snug text-[#6e6e73]">
              Sent by SMS to <span className="font-semibold whitespace-nowrap text-ink">{pretty(dial, sentTo)}</span>.{" "}
              <button type="button" onClick={changeNumber} className="font-semibold text-ink underline underline-offset-4">Change</button>
            </p>
            {/* One real field, drawn as a box per digit: paste and the SMS autofill both land in it. */}
            <div className="group relative mt-8">
              <input
                ref={input}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                aria-label={`${OTP_LENGTH}-digit code`}
                maxLength={OTP_LENGTH}
                value={code}
                disabled={busy === "main"}
                onChange={(e) => {
                  const typed = e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH);
                  setCode(typed);
                  if (typed.length === OTP_LENGTH) verify(typed);
                }}
                className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
              />
              <div className="grid grid-cols-4 gap-3" aria-hidden="true">
                {Array.from({ length: OTP_LENGTH }, (_, i) => {
                  const here = i === Math.min(code.length, OTP_LENGTH - 1);
                  return (
                    <span
                      key={i}
                      className={`flex h-16 items-center justify-center rounded-2xl border bg-white font-heading text-[28px] font-semibold text-ink transition-all ${here ? "group-focus-within:border-ink/40 group-focus-within:ring-4 group-focus-within:ring-black/5" : ""} ${code[i] ? "border-ink/25" : "border-black/10"}`}
                    >
                      {code[i] ?? ""}
                    </span>
                  );
                })}
              </div>
            </div>
            <div className="mt-8 flex flex-col gap-3">
              {alert}
              <button type="submit" disabled={code.length !== OTP_LENGTH || !!busy} aria-busy={busy === "main"} className={primary}>
                {busy === "main" ? <Spinner /> : "Verify"}
              </button>
              <button type="button" onClick={resend} disabled={wait > 0 || !!busy} className={`${quiet} disabled:cursor-default`}>
                {wait > 0 ? `Resend code in 0:${String(wait).padStart(2, "0")}` : "Resend code"}
              </button>
            </div>
          </form>
        )}

        {step === 0 && !sentTo && (
          <form onSubmit={submitPhone} className="flex flex-col">
            <p className="text-[15px] font-semibold text-red">✓ You&apos;re enrolled, {firstName}.</p>
            <h1 className="mt-2 font-heading text-[32px] leading-[1.1] font-bold tracking-[-0.02em] text-ink sm:text-[40px]">What&apos;s your phone number?</h1>
            <p className="mt-3 text-[17px] leading-snug text-[#6e6e73]">
              For bootcamp reminders and updates. We never share it.{needsCode && " We'll text you a code to confirm it."}
            </p>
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
                onChange={(e) => { keepPhoneChars(e); setNumber(e.target.value); }}
                className={`${field} min-w-0`}
              />
            </div>
            <div className="mt-8 flex flex-col gap-3">
              {alert}
              <button type="submit" disabled={!phoneOk || !!busy} aria-busy={busy === "main"} className={primary}>
                {busy === "main" ? <Spinner /> : needsCode ? "Send code" : "Continue"}
              </button>
            </div>
          </form>
        )}

        {step === 1 && (
          <form onSubmit={submitLinkedin} className="flex flex-col">
            <h1 className="font-heading text-[32px] leading-[1.1] font-bold tracking-[-0.02em] text-ink sm:text-[40px]">Add your LinkedIn</h1>
            <p className="mt-3 text-[17px] leading-snug text-[#6e6e73]">Optional. You&apos;ll share your builds there, and we check posts against it.</p>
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
              aria-invalid={!linkedinOk}
              className={`${field} mt-8 ${linkedinOk ? "" : "border-red/50"}`}
            />
            {!linkedinOk && <p className="mt-2 text-[14px] text-red">Paste your profile link, like linkedin.com/in/yourname.</p>}
            <div className="mt-8 flex flex-col gap-3">
              {alert}
              <button type="submit" disabled={!linkedinTyped || !linkedinOk || !!busy} aria-busy={busy === "main"} className={primary}>
                {busy === "main" ? <Spinner /> : "Continue"}
              </button>
              <button type="button" onClick={() => go(2)} disabled={!!busy} className={quiet}>Skip for now</button>
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="flex flex-col">
            <span className="cw-pop inline-flex size-16 items-center justify-center rounded-[20px] bg-[#25d366] text-white shadow-[0_10px_24px_-8px_rgba(37,211,102,0.6)]" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="size-9" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.04 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.89.99 6.67 2.77a9.37 9.37 0 0 1 2.76 6.68c0 5.2-4.24 9.44-9.44 9.44m8.04-17.48A11.3 11.3 0 0 0 12.04.7C5.77.7.67 5.8.67 12.06c0 2 .52 3.96 1.52 5.68L.57 23.7l6.1-1.6a11.33 11.33 0 0 0 5.37 1.37h.01c6.26 0 11.36-5.1 11.36-11.36 0-3.03-1.18-5.89-3.33-8.03" /></svg>
            </span>
            <h1 className="mt-6 font-heading text-[32px] leading-[1.1] font-bold tracking-[-0.02em] text-ink sm:text-[40px]">Join the bootcamp group</h1>
            <p className="mt-3 text-[17px] leading-snug text-[#6e6e73]">Daily updates, help when you&apos;re stuck, and everyone else building alongside you.</p>
            <div className="mt-10 flex flex-col gap-3">
              {alert}
              {/* Opens WhatsApp in a new tab; this one moves on, so it's waiting when they come back. */}
              <a
                href={group}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => finish(true)}
                aria-busy={busy === "main"}
                className={`${primary} bg-red! hover:bg-red-press! ${busy ? "pointer-events-none opacity-60" : ""}`}
              >
                {busy === "main" ? <Spinner /> : "Join WhatsApp group"}
              </a>
              <button type="button" onClick={() => finish(false)} disabled={!!busy} className={quiet}>
                {busy === "skip" ? "Saving…" : "I'll join later"}
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col items-center text-center">
            <span className="cw-pop inline-flex size-20 items-center justify-center rounded-full bg-ink text-white" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path className="cw-tick" d="M5 12.5 10 17.5 19 7" /></svg>
            </span>
            <h1 className="mt-6 font-heading text-[32px] leading-[1.1] font-bold tracking-[-0.02em] text-ink sm:text-[40px]">You&apos;re all set</h1>
            <p className="mt-3 max-w-[340px] text-[17px] leading-snug text-[#6e6e73]">
              {joined ? "See you in the group. " : "The group link is on your dashboard whenever you're ready. "}
              Day 0 is a short welcome video and your starter kit.
            </p>
            <Link href={next} className={`${primary} mt-10 text-white! no-underline!`}>
              {nextLabel} <span aria-hidden="true">→</span>
            </Link>
            <Link href="/dashboard" className={`${quiet} mt-2 no-underline!`}>Go to your dashboard</Link>
          </div>
        )}
      </div>
    </div>
  );
}
