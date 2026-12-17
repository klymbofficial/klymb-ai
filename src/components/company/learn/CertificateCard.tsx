import type { ComponentProps } from "react";
import { BrandMark } from "@/components/company/BrandMark";
import { longDate } from "@/components/company/learn/LearnerParts";

/** Prints the certificate alone, on one landscape page. */
export const CERTIFICATE_PRINT_CSS = `@media print { @page { size: A4 landscape; margin: 0; } body * { visibility: hidden !important; } #certificate, #certificate * { visibility: visible !important; } #certificate { position: fixed; inset: 0; margin: 0; border-radius: 0; box-shadow: none; } }`;

/**
 * The certificate itself (user, 26 Nov; shared with AI Content Integrity on
 * 17 Dec): the learner's name, the course, what it took, the company, the
 * date and the ID.
 */
export function CertificateCard({ brand, name, course, detail, date, id }: { brand: Pick<ComponentProps<typeof BrandMark>, "name" | "logoUrl" | "logoAlt">; name: string; course: string; detail: string; date: string; id: string }) {
  return (
    <article id="certificate" aria-label="Certificate of completion" className="relative mx-auto flex aspect-[1.414] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-line/30 bg-white p-[5%] text-center shadow-sm">
      <div aria-hidden="true" className="pointer-events-none absolute inset-[2.5%] rounded border-2 border-red-strong/25" />
      <div className="flex items-center justify-between gap-4">
        <BrandMark name={brand.name} logoUrl={brand.logoUrl} logoAlt={brand.logoAlt} />
        <span className="text-[clamp(11px,1.4vw,14px)] font-semibold text-muted">Powered by <span className="font-black tracking-tight text-ink">Klymb.ai</span></span>
      </div>
      <div className="my-auto flex flex-col items-center">
        <p className="text-[clamp(10px,1.5vw,14px)] font-bold uppercase tracking-[0.25em] text-red-strong">Certificate of completion</p>
        <p className="mt-[3%] text-[clamp(11px,1.6vw,16px)] text-muted">This certifies that</p>
        <p className="display mt-2 break-words text-[clamp(22px,4.5vw,44px)] leading-tight">{name}</p>
        <p className="mt-3 text-[clamp(11px,1.6vw,16px)] text-muted">has completed</p>
        <p className="mt-1 text-[clamp(16px,2.8vw,28px)] font-bold">{course}</p>
        <p className="mt-3 max-w-xl text-[clamp(10px,1.4vw,14px)] text-muted">{detail}</p>
      </div>
      <dl className="grid grid-cols-3 gap-4 border-t border-line/30 pt-[2.5%] text-[clamp(9px,1.3vw,13px)]">
        <div><dt className="text-muted">Date</dt><dd className="font-semibold">{longDate(date)}</dd></div>
        <div><dt className="text-muted">Assigned by</dt><dd className="font-semibold">{brand.name}</dd></div>
        <div><dt className="text-muted">Certificate ID</dt><dd className="font-mono font-semibold">{id}</dd></div>
      </dl>
    </article>
  );
}
