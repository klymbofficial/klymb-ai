"use client";

import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveProfileAction } from "@/app/org/[slug]/(workspace)/learning/custom/actions";
import { BTN_PRIMARY, PANEL } from "@/components/company/HiringParts";
import { FIELD, HINT, LABEL } from "@/components/custom-course/Parts";
import { contrast, parseGlossary, readHex, VIDEO_BG, videoLook, type Profile } from "@/lib/custom-course/rules";

function Section({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section className={clsx(PANEL, "grid gap-6 p-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10 lg:p-8")}>
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        {intro && <p className="mt-1 text-sm text-muted">{intro}</p>}
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  );
}

function ColorField({ id, label, value, onChange, fallback }: { id: string; label: string; value: string; onChange: (v: string) => void; fallback: string }) {
  const hex = readHex(value);
  return (
    <div>
      <label htmlFor={id} className={LABEL}>{label}</label>
      <div className="flex items-center gap-2">
        <input type="color" aria-label={`${label} picker`} value={hex ?? fallback} onChange={(e) => onChange(e.target.value)} className="h-10 w-12 shrink-0 cursor-pointer rounded-md border border-line/50 bg-white p-1" />
        <input id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={fallback} maxLength={7} aria-invalid={!!value && !hex} className={`${FIELD} font-mono`} />
      </div>
    </div>
  );
}

/** One frame of a course video, as the company's settings would make it. */
function VideoFrame({ name, header, logoUrl, primary, accent }: { name: string; header: string; logoUrl: string | null; primary: string; accent: string }) {
  return (
    <div className="overflow-hidden rounded-lg shadow-[0_8px_30px_rgba(0,0,0,0.18)]" style={{ background: VIDEO_BG }} aria-label="Preview of a video frame" role="img">
      <div className="relative aspect-video p-[5%] text-white">
        <div className="flex items-center gap-3">
          {logoUrl ? (
            // A dark logo goes on a light card so it shows on the dark video.
            // eslint-disable-next-line @next/next/no-img-element
            <span className="rounded bg-white px-2 py-1"><img src={logoUrl} alt="" className="h-5 w-auto max-w-24 object-contain" /></span>
          ) : (
            <span className="rounded px-2 py-1 text-[0.6rem] font-extrabold uppercase tracking-wider" style={{ background: primary, color: VIDEO_BG }}>{name.slice(0, 18)}</span>
          )}
          <span className="truncate text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-white/70">{header || `${name} · Training`}</span>
        </div>
        <div className="absolute inset-x-[5%] top-[34%]">
          <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em]" style={{ color: accent }}>Video 2 of 6</p>
          <p className="mt-1.5 text-lg font-bold leading-tight sm:text-2xl" style={{ color: primary }}>Handling a customer refund</p>
          <span className="mt-2 block h-1 w-12 rounded-full" style={{ background: accent }} />
        </div>
        <p className="absolute inset-x-[12%] bottom-[7%] rounded bg-black/60 px-2 py-1 text-center text-[0.6rem] text-white/90 sm:text-xs">
          When a customer asks for a refund, start by checking the receipt date.
        </p>
      </div>
    </div>
  );
}

export function ProfileForm({ slug, profile, companyName, logoUrl, brandAccent, editable }: { slug: string; profile: Profile; companyName: string; logoUrl: string | null; brandAccent: string | null; editable: boolean }) {
  const router = useRouter();
  const [p, setP] = useState(profile);
  const [primary, setPrimary] = useState(profile.primary_color ?? "");
  const [accent, setAccent] = useState(profile.accent_color ?? "");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const fallback = brandAccent ?? "#e0464d";
  const look = videoLook({ primary_color: readHex(primary), accent_color: readHex(accent) }, fallback);
  const glossary = parseGlossary(p.glossary);
  const set = (k: keyof Profile) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setP({ ...p, [k]: e.target.value });
  const adjusted = readHex(primary) && look.primary !== readHex(primary);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveProfileAction(slug, { ...p, primary_color: primary, accent_color: accent });
          setMsg(r.ok ? { ok: true, text: "Saved. New scripts and videos use it." } : { ok: false, text: r.error });
          router.refresh();
        });
      }}
      className="space-y-5"
    >
      <fieldset disabled={!editable || pending} className="space-y-5">
        <Section title="About the company" intro="Every outline and script is written with this in mind.">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="industry" className={LABEL}>Industry</label>
              <input id="industry" value={p.industry} onChange={set("industry")} maxLength={120} placeholder="e.g. Retail banking" className={FIELD} />
            </div>
            <div>
              <label htmlFor="audience" className={LABEL}>Usual learners</label>
              <input id="audience" value={p.audience} onChange={set("audience")} maxLength={400} placeholder="e.g. Branch staff and call-centre agents" className={FIELD} />
            </div>
          </div>
          <div>
            <label htmlFor="about" className={LABEL}>What the company does</label>
            <textarea id="about" value={p.about} onChange={set("about")} rows={4} maxLength={4000} className={FIELD} placeholder="A few sentences: products, customers, where you work." />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="tone" className={LABEL}>Tone</label>
              <input id="tone" value={p.tone} onChange={set("tone")} maxLength={400} placeholder="e.g. Warm, direct, no jargon" className={FIELD} />
            </div>
            <div>
              <label htmlFor="avoid" className={LABEL}>Words never to use</label>
              <input id="avoid" value={p.avoid} onChange={set("avoid")} maxLength={400} placeholder="e.g. cheap, guys, simply" className={FIELD} />
            </div>
          </div>
        </Section>

        <Section title="Glossary" intro="Your own terms, so scripts use them correctly and the narrator says them right.">
          <div>
            <label htmlFor="glossary" className={LABEL}>One term per line</label>
            <textarea id="glossary" value={p.glossary} onChange={set("glossary")} rows={6} maxLength={8000} className={`${FIELD} font-mono text-xs leading-relaxed`} placeholder={"KYC = Know Your Customer checks | kay-why-see\nNPS = Net Promoter Score"} />
            <p className={HINT}><code>term = meaning</code>, and optionally <code>| how it&apos;s said</code>. {glossary.length} term{glossary.length === 1 ? "" : "s"} read.</p>
          </div>
        </Section>

        <Section title="Video brand" intro="Your colours, logo and header replace Klymb's on every video.">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="space-y-5">
              <div>
                <label htmlFor="video_header" className={LABEL}>Video header</label>
                <input id="video_header" value={p.video_header} onChange={set("video_header")} maxLength={80} placeholder={`${companyName} · Training`} className={FIELD} />
              </div>
              <div>
                <label htmlFor="spoken_name" className={LABEL}>How the narrator says your name</label>
                <input id="spoken_name" value={p.spoken_name} onChange={set("spoken_name")} maxLength={120} placeholder={companyName} className={FIELD} />
                <p className={HINT}>Spell it as it sounds, e.g. &ldquo;Ack-sen-chur&rdquo;.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <ColorField id="primary" label="Primary colour" value={primary} onChange={setPrimary} fallback={fallback} />
                <ColorField id="accent" label="Accent colour" value={accent} onChange={setAccent} fallback={readHex(primary) ?? fallback} />
              </div>
              {adjusted && (
                <p className="rounded-md bg-[#e3ecfb] px-3 py-2 text-xs text-[#163d7a]">
                  Your primary colour is lightened to <span className="font-mono font-bold">{look.primary}</span> on video so it stays readable on the dark background (contrast {contrast(look.primary, VIDEO_BG).toFixed(1)}:1).
                </p>
              )}
              <p className="text-xs text-muted">The logo comes from your workspace branding{logoUrl ? "" : " (none published yet)"}.</p>
            </div>
            <div>
              <p className={LABEL}>Preview</p>
              <VideoFrame name={companyName} header={p.video_header} logoUrl={logoUrl} primary={look.primary} accent={look.accent} />
            </div>
          </div>
        </Section>
      </fieldset>

      {editable && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          {msg && <p role={msg.ok ? "status" : "alert"} className={clsx("mr-auto text-sm font-semibold", msg.ok ? "text-[#14532d]" : "text-error")}>{msg.text}</p>}
          <button type="submit" disabled={pending} className={BTN_PRIMARY}>{pending ? "Saving…" : "Save profile"}</button>
        </div>
      )}
    </form>
  );
}
