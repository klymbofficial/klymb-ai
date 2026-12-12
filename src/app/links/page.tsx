import type { Metadata } from "next";
import { contact, site, socials } from "@/data/config";

/**
 * The page the visiting-card QR opens: klymb.ai, email and every social, one
 * tap each. Sits outside the (site) group on purpose, so a phone that scans
 * the card gets the links straight away, without the nav and footer.
 */
export const metadata: Metadata = {
  title: "Links",
  description: "Klymb.ai on the web: the website, email, Instagram, YouTube, LinkedIn, Threads and X.",
  alternates: { canonical: "/links" },
};

type Icon = "web" | "mail" | "instagram" | "youtube" | "linkedin" | "threads" | "x";

function iconFor(label: string): Icon {
  const l = label.toLowerCase();
  if (l.startsWith("instagram")) return "instagram";
  if (l.startsWith("youtube")) return "youtube";
  if (l.startsWith("linkedin")) return "linkedin";
  if (l.startsWith("threads")) return "threads";
  return "x";
}

const PATHS: Record<Icon, React.ReactNode> = {
  web: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </>
  ),
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="m10 9.2 5 2.8-5 2.8z" fill="currentColor" />
    </>
  ),
  linkedin: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M7.5 10.5v6M7.5 7.5v.01M11.5 16.5v-6M11.5 13c0-1.5 1-2.5 2.3-2.5s2.2.9 2.2 2.5v3.5" />
    </>
  ),
  threads: (
    <path d="M16.5 11.2c-.4-2.4-2-3.7-4.3-3.7-2.6 0-4.2 1.9-4.2 4.5 0 2.8 1.7 4.6 4.3 4.6 2 0 3.6-1.2 3.6-2.9 0-1.6-1.4-2.6-3.3-2.6-1.6 0-2.6.8-2.6 1.9 0 1 .9 1.7 2 1.7 2.2 0 3.4-1.9 3.4-4.9 0-4.1-2.6-6.8-6.3-6.8C5.4 3 3 6.5 3 12s2.6 9 7.6 9c3.4 0 6-1.5 7.4-4.2" />
  ),
  x: <path d="M4 4l16 16M20 4 4 20" />,
};

function Glyph({ name }: { name: Icon }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

function Row({ href, icon, label, sub, primary, external }: { href: string; icon: Icon; label: string; sub: string; primary?: boolean; external?: boolean }) {
  return (
    <li>
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className={`flex min-h-16 items-center gap-4 rounded-2xl px-5 py-3.5 transition-colors ${
          primary ? "bg-red text-white hover:bg-red-press" : "border border-ink/10 bg-card text-ink hover:border-ink/40"
        }`}
      >
        <span className={`grid size-10 shrink-0 place-items-center rounded-full ${primary ? "bg-white/15" : "bg-surface"}`}>
          <Glyph name={icon} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold leading-tight">{label}</span>
          <span className={`block truncate text-sm ${primary ? "text-white/75" : "text-muted"}`}>{sub}</span>
        </span>
        <span aria-hidden="true" className={primary ? "text-white/80" : "text-muted"}>→</span>
      </a>
    </li>
  );
}

export default function LinksPage() {
  const host = new URL(site.url).host.replace(/^www\./, "");
  return (
    <main className="min-h-screen bg-paper px-4 pt-12 pb-32">
      <div className="mx-auto max-w-md">
        <header className="text-center">
          <span className="display text-3xl text-ink">
            KLYMB<span className="text-red">.AI</span>
          </span>
          <p className="mt-3 text-sm leading-relaxed text-muted">Become job-ready with real, reviewed work and interview preparation.</p>
        </header>

        <ul className="mt-9 space-y-3">
          <Row href="/" icon="web" label="Visit klymb.ai" sub={host} primary />
          {socials.map((s) => (
            <Row key={s.href} href={s.href} icon={iconFor(s.label)} label={s.label} sub={s.handle} external />
          ))}
          <Row href={`mailto:${contact.email}`} icon="mail" label="Email us" sub={contact.email} />
        </ul>
      </div>
    </main>
  );
}
