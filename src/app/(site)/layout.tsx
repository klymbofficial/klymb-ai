import { publicMetadata } from "@/lib/seo";
import { Footer } from "@/components/layout/Footer";
import { CookieBanner } from "@/components/legal/CookieBanner";
import { LandingNav } from "@/components/landing/LandingNav";
import "@/components/landing/landing.css";

export const metadata = publicMetadata();

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        Skip to content
      </a>
      {/* The homepage's pill nav. .kl carries its tokens and font; `contents` gives the wrapper no box, so the bar still sticks for the whole page. */}
      <div className="kl contents">
        <LandingNav site />
      </div>
      <main id="main" className="flex-1">{children}</main>
      <Footer />
      <CookieBanner />
    </div>
  );
}
