import { certificateDate } from "@/lib/certificate";

/** Print the certificate alone, on one landscape A4 page. */
export const CERTIFICATE_PRINT_CSS = `@media print { @page { size: A4 landscape; margin: 0; } body * { visibility: hidden !important; } #certificate, #certificate * { visibility: visible !important; } #certificate { position: fixed; inset: 0; margin: 0; max-width: none; border-radius: 0; box-shadow: none; } }`;

/**
 * A course certificate, drawn the way the company courses draw theirs: the
 * learner's name, the course, the date and the reference. `score` is left
 * out on the public check page.
 */
export function CertificateSheet({ name, courseTitle, what, passedAt, id, score }: {
  name: string; courseTitle: string; what: string; passedAt: string; id: string; score?: number;
}) {
  return (
    <article id="certificate" aria-label="Certificate of completion" className="relative mx-auto flex w-full max-w-4xl flex-col gap-6 overflow-hidden rounded-lg border border-line/30 bg-white px-[7%] py-[9%] text-center text-ink shadow-sm sm:aspect-[1.414] sm:gap-0 sm:p-[5%] print:aspect-[1.414] print:gap-0 print:p-[5%]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-[2.5%] rounded border-2 border-red-strong/25" />
      <div className="flex items-center justify-between gap-4">
        <span className="text-[clamp(14px,2.2vw,22px)] font-black tracking-tight">KLYMB<span className="text-red-strong">.AI</span></span>
        <span className="font-mono text-[clamp(9px,1.2vw,12px)] font-semibold text-muted">{id}</span>
      </div>
      <div className="my-auto flex flex-col items-center">
        <p className="text-[clamp(10px,1.5vw,14px)] font-bold uppercase tracking-[0.25em] text-red-strong">Certificate of completion</p>
        <p className="mt-[3%] text-[clamp(11px,1.6vw,16px)] text-muted">This certifies that</p>
        <p className="display mt-2 break-words text-[clamp(22px,4.5vw,44px)] leading-tight">{name}</p>
        <p className="mt-3 text-[clamp(11px,1.6vw,16px)] text-muted">has completed</p>
        <p className="mt-1 text-[clamp(16px,2.8vw,28px)] font-bold">{courseTitle}</p>
        <p className="mt-3 max-w-xl text-[clamp(10px,1.4vw,14px)] text-muted">
          {what}{score !== undefined ? ` with a score of ${score}%` : ""}.
        </p>
      </div>
      <dl className="grid grid-cols-3 gap-4 border-t border-line/30 pt-[2.5%] text-[clamp(9px,1.3vw,13px)]">
        <div><dt className="text-muted">Date</dt><dd className="font-semibold">{certificateDate(passedAt)}</dd></div>
        <div><dt className="text-muted">Issued by</dt><dd className="font-semibold">Klymb.ai</dd></div>
        <div><dt className="text-muted">Check it at</dt><dd className="break-all font-semibold">klymb.ai/verify/{id}</dd></div>
      </dl>
    </article>
  );
}
