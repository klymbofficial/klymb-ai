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

/** Outline marks for klymb.ai and email, which have no brand logo. */
function Glyph({ name }: { name: "web" | "mail" }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === "web" ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
        </>
      ) : (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
        </>
      )}
    </svg>
  );
}

/** Each company's own mark in its own colours, drawn by hand (no logo files downloaded). */
function BrandLogo({ name }: { name: Exclude<Icon, "web" | "mail"> }) {
  const box = { viewBox: "0 0 24 24", width: 40, height: 40, "aria-hidden": true } as const;
  switch (name) {
    case "instagram":
      return (
        <svg {...box}>
          <defs>
            <radialGradient id="ig-grad" cx="0.3" cy="1.07" r="1.3">
              <stop offset="0" stopColor="#fdf497" />
              <stop offset="0.05" stopColor="#fdf497" />
              <stop offset="0.45" stopColor="#fd5949" />
              <stop offset="0.6" stopColor="#d6249f" />
              <stop offset="0.9" stopColor="#285aeb" />
            </radialGradient>
          </defs>
          <rect width="24" height="24" rx="6" fill="url(#ig-grad)" />
          <rect x="5" y="5" width="14" height="14" rx="4.2" fill="none" stroke="#fff" strokeWidth="1.7" />
          <circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" strokeWidth="1.7" />
          <circle cx="16.1" cy="7.9" r="1" fill="#fff" />
        </svg>
      );
    case "youtube":
      return (
        <svg {...box}>
          <rect x="0.5" y="4" width="23" height="16" rx="4.6" fill="#ff0000" />
          <path d="M9.6 8.4 15.9 12l-6.3 3.6z" fill="#fff" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...box}>
          <rect width="24" height="24" rx="4" fill="#0a66c2" />
          <rect x="5.3" y="9.6" width="2.8" height="8.9" fill="#fff" />
          <circle cx="6.7" cy="6.6" r="1.6" fill="#fff" />
          <path d="M10.4 9.6h2.7v1.3c.5-.9 1.6-1.5 2.9-1.5 2.3 0 3.3 1.4 3.3 3.9v5.2h-2.8v-4.7c0-1.3-.4-2.1-1.5-2.1-1.2 0-1.8.8-1.8 2.1v4.7h-2.8z" fill="#fff" />
        </svg>
      );
    case "threads":
      return (
        <svg {...box}>
          <rect width="24" height="24" rx="6" fill="#000" />
          <path
            d="M15.6 11.4c-.3-2-1.6-3-3.5-3-2.1 0-3.4 1.5-3.4 3.6 0 2.3 1.4 3.7 3.5 3.7 1.6 0 2.9-1 2.9-2.3 0-1.3-1.1-2.1-2.7-2.1-1.3 0-2.1.6-2.1 1.5 0 .8.7 1.4 1.6 1.4 1.8 0 2.8-1.5 2.8-4 0-3.3-2.1-5.5-5.1-5.5C6.9 4.7 5 7.5 5 12s2.1 7.3 6.1 7.3c2.8 0 4.9-1.2 6-3.4"
            fill="none"
            stroke="#fff"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "x":
      return (
        <svg {...box}>
          <rect width="24" height="24" rx="6" fill="#000" />
          <g transform="translate(5.4 5.4) scale(0.55)" fill="#fff">
            <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
          </g>
        </svg>
      );
  }
}

function Mark({ name, primary }: { name: Icon; primary?: boolean }) {
  if (name === "web" || name === "mail") {
    return (
      <span className={`grid size-10 shrink-0 place-items-center rounded-full ${primary ? "bg-white/15" : "bg-surface"}`}>
        <Glyph name={name} />
      </span>
    );
  }
  return (
    <span className="grid size-10 shrink-0 place-items-center">
      <BrandLogo name={name} />
    </span>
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
        <Mark name={icon} primary={primary} />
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
