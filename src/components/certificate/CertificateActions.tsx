"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { CERT_NAME_MAX, certificateNameProblem, tidyCertificateName } from "@/lib/certificate";

const PRIMARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border-2 border-red-strong bg-red-strong px-4 text-sm font-bold text-white hover:border-red-press hover:bg-red-press disabled:opacity-50";
const SECONDARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border-2 border-ink bg-white px-4 text-sm font-bold text-ink hover:bg-ink hover:text-paper disabled:opacity-50";

/**
 * Download the PDF, add to LinkedIn, and copy the public check link. A
 * hackathon's certificate can also be downloaded as a picture (`image`), and
 * copies its own page's link instead (`shareUrl`).
 */
export function CertificateActions({ pdfUrl, linkedInUrl, verifyUrl, image, shareUrl }: {
  pdfUrl: string; linkedInUrl: string; verifyUrl: string; image?: { url: string; file: string }; shareUrl?: string;
}) {
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");
  const link = shareUrl ?? verifyUrl;
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <a href={pdfUrl} download className={PRIMARY}>Download PDF</a>
        {image && <a href={image.url} download={image.file} className={SECONDARY}>Download picture</a>}
        <a href={linkedInUrl} target="_blank" rel="noopener noreferrer" className={SECONDARY}>Add to LinkedIn profile</a>
        <button type="button" onClick={copy} className={SECONDARY}>{shareUrl ? "Copy link" : "Copy check link"}</button>
      </div>
      <p role="status" className="m-0 min-h-5 text-sm text-muted">
        {copied === "ok" ? `Link copied. Anyone with it can ${shareUrl ? "see" : "check"} your certificate.` : copied === "fail" ? `Copy this link: ${link}` : ""}
      </p>
    </div>
  );
}

/**
 * For a certificate the team issued from the name on the account (or, for a
 * hackathon, the name they registered with): one correction of the spelling,
 * then it's locked like any other.
 */
export function NameFix({ id, current, from = "the name on your account" }: { id: string; current: string; from?: string }) {
  const router = useRouter();
  const field = useId();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(current);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const problem = certificateNameProblem(name);
    if (problem) { setError(problem); return; }
    if (tidyCertificateName(name) === current) { setOpen(false); return; }
    setBusy(true); setError(null);
    try {
      const res = await fetch(`/api/certificates/${id}/name`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: tidyCertificateName(name) }) });
      const out = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) { setError(out?.error ?? "We couldn’t save the name. Please try again."); return; }
      setOpen(false);
      router.refresh();
    } catch {
      setError("We couldn’t reach the server. Please try again.");
    } finally { setBusy(false); }
  }

  if (!open) {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border border-line/40 bg-white px-4 py-3 text-sm">
        <span>We printed {from}. Spelled wrong?</span>
        <button type="button" onClick={() => setOpen(true)} className="min-h-11 font-bold text-red-strong underline underline-offset-2">Fix my name</button>
      </div>
    );
  }
  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-2 rounded-md border border-line/40 bg-white px-4 py-3">
      <label htmlFor={field} className="text-sm font-bold">Your name, as it should be printed</label>
      <input id={field} value={name} maxLength={CERT_NAME_MAX} onChange={(e) => { setName(e.target.value); setError(null); }} autoComplete="name" aria-invalid={!!error} aria-describedby={`${field}-note`} className="min-h-11 rounded-md border-2 border-line/50 px-3 text-base font-bold focus:border-red-strong focus:outline-none" />
      <span id={`${field}-note`} className="text-sm text-muted">You can change it once. After that it’s locked.</span>
      {error && <p role="alert" className="m-0 text-sm font-bold text-red-strong">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className={PRIMARY}>{busy ? "Saving…" : "Save name"}</button>
        <button type="button" disabled={busy} onClick={() => { setOpen(false); setName(current); setError(null); }} className={SECONDARY}>Cancel</button>
      </div>
    </form>
  );
}
