import { certificateDate } from "@/lib/certificate";

/** The climb in the band: a ridge with its summit marked, as in the PDF. */
function Ridge({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 330 210" preserveAspectRatio="none" className={className}>
      <path d="M0 210 L0 150 L70 70 L110 120 L180 30 L250 130 L290 95 L330 140 L330 210 Z" fill="rgba(0,0,0,.22)" />
      <path d="M0 150 L70 70 L110 120 L180 30 L250 130 L290 95 L330 140" fill="none" stroke="#f0868b" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <circle cx="180" cy="30" r="7" fill="#fff" />
    </svg>
  );
}

/**
 * A course certificate in design B (user, 5 Dec), as lib/certificate-pdf
 * draws it: a maroon band with the wordmark and the climb, then the learner,
 * the course, the date and the reference. On a phone the band sits on top;
 * from `sm` it is the A4 landscape page, scaled with the sheet's own width.
 * `score` is left out on the public check page.
 */
export function CertificateSheet({ name, courseTitle, what, passedAt, id, score }: {
  name: string; courseTitle: string; what: string; passedAt: string; id: string; score?: number;
}) {
  const facts: [string, string][] = [["Date", certificateDate(passedAt)], ["Certificate ID", id], ["Check it at", `klymb.ai/verify/${id}`]];
  return (
    <article id="certificate" aria-label="Certificate of completion" className="@container mx-auto w-full max-w-4xl overflow-hidden rounded-lg border border-line/30 bg-white text-ink shadow-sm">
      <div className="flex flex-col sm:grid sm:aspect-[1.414] sm:grid-cols-[29.4%_1fr]">
        <div className="relative overflow-hidden bg-[linear-gradient(160deg,#a50d16,#83050b_55%,#4a0206)] px-6 pt-6 pb-16 text-white sm:px-[4.3cqw] sm:pt-[5.7cqw] sm:pb-0">
          <p className="m-0 text-[28px] leading-none font-black tracking-[-0.03em] sm:text-[3.56cqw]">Klymb<span className="text-[#f0868b]">.</span></p>
          <p className="m-0 mt-6 text-[11px] font-black tracking-[0.3em] text-[#ffd0cd] sm:mt-[13.4cqw] sm:text-[1.25cqw]">CERTIFICATE</p>
          <p className="m-0 mt-1 text-[30px] leading-none font-black tracking-[-0.02em] sm:mt-[1.25cqw] sm:text-[3.92cqw]">of <br className="hidden sm:block" />completion</p>
          <Ridge className="absolute right-0 bottom-0 h-14 w-1/2 sm:left-0 sm:h-[18.7cqw] sm:w-full" />
        </div>
        <div className="flex flex-col px-6 py-8 sm:px-[6.8cqw] sm:py-0 sm:pr-[7.1cqw]">
          <div className="flex flex-1 flex-col justify-center sm:pt-[4cqw]">
            <p className="m-0 text-[15px] text-muted sm:text-[1.6cqw]">This certifies that</p>
            <p className="m-0 mt-2 text-[34px] leading-[1.03] font-black tracking-[-0.03em] break-words sm:mt-[1.25cqw] sm:text-[5.88cqw]">{name}</p>
            <div aria-hidden="true" className="mt-5 h-1.5 w-16 bg-[#c8102e] sm:mt-[2.3cqw] sm:h-[0.53cqw] sm:w-[6.4cqw]" />
            <p className="m-0 mt-6 text-[15px] text-muted sm:mt-[2.7cqw] sm:text-[1.6cqw]">has completed</p>
            <p className="m-0 mt-1 text-[22px] leading-tight font-black tracking-[-0.02em] text-red-strong sm:mt-[0.5cqw] sm:text-[3.2cqw]">{courseTitle}</p>
            <p className="m-0 mt-3 max-w-[560px] text-[14px] leading-relaxed text-muted sm:mt-[1.4cqw] sm:max-w-[50cqw] sm:text-[1.42cqw]">
              {what}{score !== undefined ? ` with a score of ${score}%` : ""}.
            </p>
          </div>
          <dl className="m-0 mt-8 grid grid-cols-1 gap-4 border-t border-[#e3e1e0] pt-5 sm:mt-0 sm:mb-[5.7cqw] sm:grid-cols-[0.9fr_0.9fr_1.6fr] sm:gap-[2.1cqw] sm:pt-[1.8cqw]">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-[11px] tracking-[0.12em] text-[#8a8785] uppercase sm:text-[1.07cqw]">{label}</dt>
                <dd className="m-0 mt-1 text-[15px] font-black break-all sm:mt-[0.5cqw] sm:text-[1.42cqw] sm:break-normal sm:whitespace-nowrap">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </article>
  );
}
