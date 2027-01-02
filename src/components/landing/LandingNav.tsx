"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AccountLink } from "@/components/layout/AccountLink";
import { useLogoClimb } from "@/components/layout/KlymbLogo";
import { paysFirst } from "@/lib/day-lock";
import { Brand, IconShieldCheck } from "./parts";

const LINKS = [
  { href: "#why", label: <>Why <Brand className="kl-brandword--nav" /></> },
  { href: "#who", label: "Who it's for" },
  { href: "#faq", label: "FAQ" },
];

/**
 * The floating pill nav. The wordmark plays its climb (useLogoClimb) on load,
 * every five seconds and on hover: the letters bounce in turn while the full
 * stop hops across them and lands back in place with a little pop.
 *
 * `site`: the (site) pages use it too. There the section links go back to the
 * homepage (/#why), and Log in shows on desktop as well, since those pages
 * have no hero with a Log in button of their own.
 */
export function LandingNav({ site = false }: { site?: boolean }) {
  const base = site ? "/" : "";
  // The money-back promise is about the 30-day tracks; on the free counseling page it would only confuse,
  // and the Data Analyst and AI Product Manager courses have no refunds, so it must not sit beside their fees.
  const pathname = usePathname();
  const noRefund = pathname.startsWith("/courses/data-analyst") || paysFirst(pathname.match(/^\/(?:courses|tracks)\/([^/]+)/)?.[1]);
  const free = pathname === "/counseling" || noRefund;
  const brand = useRef<HTMLAnchorElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  // The nav's height, as --kl-nav-h on the page, for anything that sticks just below it.
  useEffect(() => {
    const el = bar.current;
    const page = el?.closest<HTMLElement>(".kl");
    if (!el || !page) return;
    const set = () => page.style.setProperty("--kl-nav-h", `${Math.round(el.getBoundingClientRect().height)}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLogoClimb(brand);

  return (
    <div ref={bar} className={site ? "kl-navbar kl-navbar--site" : "kl-navbar"}>
      <nav className="kl-nav" aria-label="Main">
        <Link href="/" ref={brand} className="kl-brand" aria-label="Klymb home">
          <span className="kl-logo" aria-hidden="true">
            {"Klymb".split("").map((ch, i) => (
              <span key={i} data-logo-l="">{ch}</span>
            ))}
            <span data-logo-dot="" className="kl-dot">.</span>
          </span>
        </Link>
        <div className="kl-navlinks">
          {LINKS.map((l) => (
            <a key={l.href} href={base + l.href} className="kl-navlink">{l.label}</a>
          ))}
          <Link href="/counseling" className="kl-navlink">Free counseling</Link>
          <Link href="/teams" className="kl-navlink kl-navlink--teams" aria-current={pathname === "/teams" ? "page" : undefined}>For Teams</Link>
        </div>
        {site && <AccountLink className="kl-btn kl-btn-secondary kl-navlogin" />}
        {!free && (
          <span className="kl-pulse">
            <IconShieldCheck size={16} />
            100% money back
          </span>
        )}
        <PhoneMenu base={base} />
      </nav>
    </div>
  );
}

/**
 * Phones: a round menu button beside the money-back pill. It opens a card
 * with the sections and Log in (the hero on phones has no Log in button of
 * its own). The two bars turn into a cross; a link, Escape or a tap outside
 * closes it.
 */
function PhoneMenu({ base }: { base: string }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onDown = (e: globalThis.PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={wrap} className="kl-menu">
      <button
        ref={button}
        type="button"
        className={open ? "kl-menu-btn is-open" : "kl-menu-btn"}
        aria-label={open ? "Close menu" : "Menu"}
        aria-expanded={open}
        aria-controls="kl-menu-panel"
        onClick={() => setOpen(!open)}
      >
        <span />
        <span />
      </button>
      <div id="kl-menu-panel" className={open ? "kl-menu-panel is-open" : "kl-menu-panel"} inert={!open}>
        <ul>
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={base + l.href} onClick={() => setOpen(false)}>{l.label}</a>
            </li>
          ))}
          <li>
            <Link href="/counseling" onClick={() => setOpen(false)}>Free counseling</Link>
          </li>
          <li>
            <Link href="/teams" className="kl-menu-teams" onClick={() => setOpen(false)}>For Teams</Link>
          </li>
        </ul>
        <AccountLink className="kl-btn kl-btn-secondary kl-menu-login" />
      </div>
    </div>
  );
}
