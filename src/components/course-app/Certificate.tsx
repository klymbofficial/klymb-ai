"use client";

import clsx from "clsx";
import Link from "next/link";
import { createContext, useContext, useId, useState, type ReactNode } from "react";
import { CERT_NAME_MAX, certificateNameProblem, certificatePath, tidyCertificateName } from "@/lib/certificate";
import type { CourseState } from "@/lib/course-app";
import { FINAL_MARK } from "@/lib/sd-pace";
import { Icon } from "./icons";
import { track } from "./track";
import { useCourseUser } from "./user";

/** The learner's certificate reference once issued, read on the server and updated here after a claim. */
const Ctx = createContext<{ id: string | null; set: (id: string) => void }>({ id: null, set: () => {} });

export function CertificateProvider({ initial, children }: { initial: string | null; children: ReactNode }) {
  const [id, set] = useState(initial);
  return <Ctx.Provider value={{ id, set }}>{children}</Ctx.Provider>;
}

/** True once any try on the final reached the mark, practice retakes included. */
export const passedFinal = (s: CourseState) => !!s.progress?.finals.some((f) => f.score >= FINAL_MARK);

/**
 * The certificate, for someone who passed the final: confirm the name to
 * print, then open it. The name is locked once issued, so the form says so.
 */
export function CertificateCard({ className }: { className?: string }) {
  const { id, set } = useContext(Ctx);
  const user = useCourseUser();
  const field = useId();
  const [step, setStep] = useState<"offer" | "name">("offer");
  const [name, setName] = useState(user?.name ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const box = clsx("sd-a-in flex flex-col gap-3 rounded-xl border-2 border-sd-ink p-4", className);

  if (id) {
    return (
      <div className={box}>
        <span className="sd-kicker text-sd-accent-700">Certificate</span>
        <span className="text-lg leading-[1.2] font-extrabold">Your certificate is ready.</span>
        <span className="text-sm leading-[1.4] text-sd-n-800">Download it as a PDF or add it to your LinkedIn profile. We’ve emailed you the link too.</span>
        <Link href={certificatePath(id)} onClick={() => track("certificate", null, null, { choice: "view" })} className="sd-btn sd-btn-primary h-12 self-start px-5">View certificate<Icon name="arrowR" size={16} /></Link>
      </div>
    );
  }

  async function claim(e: React.FormEvent) {
    e.preventDefault();
    const problem = certificateNameProblem(name);
    if (problem) { setError(problem); return; }
    setBusy(true); setError(null);
    try {
      const res = await fetch("/api/sd/certificate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: tidyCertificateName(name) }) });
      const out = (await res.json().catch(() => null)) as { id?: string; error?: string } | null;
      if (!res.ok || !out?.id) { setError(out?.error ?? "We couldn’t make your certificate. Please try again."); return; }
      track("certificate", null, null, { choice: "claim" });
      set(out.id);
    } catch {
      setError("We couldn’t reach the server. Please try again.");
    } finally { setBusy(false); }
  }

  if (step === "name") {
    return (
      <form onSubmit={claim} className={box} noValidate>
        <span className="sd-kicker text-sd-accent-700">Certificate</span>
        <label htmlFor={field} className="text-lg leading-[1.2] font-extrabold">Your name, as it should be printed</label>
        <input id={field} className="sd-input min-h-12 text-lg font-bold" value={name} maxLength={CERT_NAME_MAX} onChange={(e) => { setName(e.target.value); setError(null); }} placeholder="Full name" autoComplete="name" aria-invalid={!!error} aria-describedby={`${field}-note`} />
        <span id={`${field}-note`} className="text-sm leading-[1.4] text-sd-n-800">Check the spelling. The name can’t be changed once the certificate is issued.</span>
        {error && <p role="alert" className="m-0 text-sm font-bold text-sd-accent-700">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className="sd-btn sd-btn-primary h-12 px-5">{busy ? "Issuing…" : "Issue my certificate"}</button>
          <button type="button" disabled={busy} onClick={() => setStep("offer")} className="sd-btn sd-btn-ghost h-12 px-3">Cancel</button>
        </div>
      </form>
    );
  }

  return (
    <div className={box}>
      <span className="sd-kicker text-sd-accent-700">You passed the course</span>
      <span className="text-lg leading-[1.2] font-extrabold">Get your certificate.</span>
      <span className="text-sm leading-[1.4] text-sd-n-800">With your name and a certificate ID anyone can check. Download it as a PDF or add it to LinkedIn.</span>
      <button type="button" onClick={() => { track("certificate", null, null, { choice: "open" }); setStep("name"); }} className="sd-btn sd-btn-primary h-12 self-start px-5">Get my certificate<Icon name="arrowR" size={16} /></button>
    </div>
  );
}
