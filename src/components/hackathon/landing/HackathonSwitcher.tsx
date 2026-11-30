import Link from "next/link";
import type { HackathonConfig } from "@/data/hackathon";
import "./hackathon-switcher.css";

type Item = { hackathon: HackathonConfig; enrolled: boolean };

/**
 * Tabs between the live hackathons, so someone enrolled in both can move from
 * one to the other. `hrefFor` says where each tab points: the learner app uses
 * `?event=<slug>`, the public site uses /hackathons/<slug>.
 */
export function HackathonSwitcher({ items, current, hrefFor }: { items: Item[]; current: string; hrefFor: (slug: string) => string }) {
  return (
    <nav className="hks" aria-label="Choose a hackathon">
      <ul>
        {items.map(({ hackathon, enrolled }) => {
          const active = hackathon.slug === current;
          return (
            <li key={hackathon.slug}>
              <Link href={hrefFor(hackathon.slug)} aria-current={active ? "page" : undefined} className={`hks-tab hks-tab--${hackathon.brand}${active ? " is-active" : ""}`} scroll={false}>
                <span className="hks-tab__name">
                  {hackathon.brand === "xpectrum" && <img src="/partners/xpectrum-logo.svg" alt="" width={24} height={14} />}
                  {hackathon.shortName}
                </span>
                {enrolled && <span className="hks-tab__badge">Enrolled</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
