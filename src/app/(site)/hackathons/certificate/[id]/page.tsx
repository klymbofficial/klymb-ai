import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { currentEmail } from "@/auth";
import { signInForCertificate } from "@/app/(site)/hackathons/actions";
import { CertificateActions, NameFix } from "@/components/certificate/CertificateActions";
import { NextHackathon } from "@/components/hackathon/NextHackathon";
import { site } from "@/data/config";
import { openHackathon } from "@/data/hackathon";
import { certificateIdOf, hackathonCertificatePath, linkedInAddUrl, verifyPath } from "@/lib/certificate";
import { canFixName, certificateById } from "@/lib/certificates";
import { NEXT_ADDRESS, awardLabel, certificateAlt } from "@/lib/hackathon-certificate/wording";
import { hackathonCertificateOf } from "@/lib/hackathon-certificates";

type Props = { params: Promise<{ id: string }> };

const load = cache(async (id: string) => {
  const cert = await certificateById(id);
  const made = cert && !cert.revokedAt ? await hackathonCertificateOf(cert) : null;
  return cert && made ? { cert, ...made } : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = certificateIdOf((await params).id);
  const c = id ? await load(id) : null;
  const robots = { index: false, follow: false };
  if (!c) return { title: "Certificate", robots };
  const title = `${c.cert.name}: ${awardLabel(c.award)}`;
  const next = openHackathon();
  const description = `${c.hackathon.name}, ${c.drawing.words.dates}. Sponsored by Xpectrum AI.${next ? ` ${next.shortName} is open: register at ${NEXT_ADDRESS}` : ""}`;
  return {
    title, description, robots,
    // A page's openGraph and twitter replace the layout's whole, so these repeat its site fields. The picture is opengraph-image.tsx.
    openGraph: { type: "website", siteName: "Klymb.ai", locale: "en_IN", title, description },
    twitter: { card: "summary_large_image", site: "@KlymbAI", title, description },
  };
}

/**
 * A hackathon certificate: see it, download it, add it to LinkedIn or share
 * it. It opens for anyone with the link, because many who took part have no
 * account here; signed in, the person it is for can correct their name once.
 * Whoever they share it with finds the next hackathon under it.
 */
export default async function HackathonCertificatePage({ params }: Props) {
  const { id: raw } = await params;
  const id = certificateIdOf(raw);
  if (!id) notFound();
  if (id !== raw) redirect(hackathonCertificatePath(id));
  const c = await load(id);
  if (!c) notFound();

  const { cert, hackathon, award, drawing } = c;
  const email = canFixName(cert) ? await currentEmail() : null;
  const path = hackathonCertificatePath(id);
  const verifyUrl = `${site.url}${verifyPath(id)}`;
  // A corrected name is a new picture, so nobody is shown the old one from a cache.
  const picture = `${path}/picture?v=${cert.nameFixedAt ? 2 : 1}`;
  const label = awardLabel(award);
  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 pt-12 pb-16 sm:px-6">
      <div className="flex flex-col gap-2">
        <p className="m-0 text-sm font-bold uppercase tracking-[0.2em] text-red-strong">{label}</p>
        <h1 className="display m-0 text-3xl [overflow-wrap:anywhere] sm:text-4xl">{cert.name}</h1>
        <p className="m-0 text-muted">{hackathon.name}, {drawing.words.dates}</p>
      </div>
      {email === cert.email && <NameFix id={id} current={cert.name} from="the name you registered with" />}
      <CertificateActions
        pdfUrl={`${path}/pdf`}
        linkedInUrl={linkedInAddUrl({ courseTitle: award.place ? `${hackathon.name}: ${label}` : hackathon.name, issuedAt: cert.passedAt, id, verifyUrl })}
        verifyUrl={verifyUrl}
        image={{ url: picture, file: `klymb-certificate-${id.toLowerCase()}.png` }}
        shareUrl={`${site.url}${path}`}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- already drawn at the size it is shown, for this one person */}
      <img src={picture} width={1123} height={794} alt={certificateAlt(drawing)} className="h-auto w-full rounded-md border border-line/30" />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-muted">
        <span>Certificate <Link href={verifyPath(id)} className="inline-flex min-h-11 items-center font-mono font-semibold text-ink underline underline-offset-2">{id}</Link></span>
        {canFixName(cert) && !email && (
          <form action={signInForCertificate}>
            <input type="hidden" name="id" value={id} />
            <span>Yours, with the name spelled wrong? </span>
            <button className="min-h-11 font-bold text-red-strong underline underline-offset-2">Sign in to fix it</button>
          </form>
        )}
      </div>
      <NextHackathon />
    </section>
  );
}
