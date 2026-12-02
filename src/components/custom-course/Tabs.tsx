"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Courses · Company profile · Document library. "Courses" stays on for a course's own pages. */
export function CourseTabs({ base }: { base: string }) {
  const pathname = usePathname();
  const tabs = [
    { href: base, label: "Courses", on: pathname === base || (/^\/org\/[^/]+\/learning\/custom\/(new|[0-9a-f-]{36})/.test(pathname)) },
    { href: `${base}/profile`, label: "Company profile", on: pathname.startsWith(`${base}/profile`) },
    { href: `${base}/library`, label: "Document library", on: pathname.startsWith(`${base}/library`) },
  ];
  return (
    <nav aria-label="Custom courses" className="mb-6 flex gap-1 overflow-x-auto border-b border-line/25">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.on ? "page" : undefined}
          className={clsx(
            "-mb-px shrink-0 border-b-2 px-3 pb-2.5 pt-1 text-sm font-semibold transition-colors",
            t.on ? "border-red-strong text-ink" : "border-transparent text-muted hover:text-ink",
          )}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

/** Looks again every `seconds` while something is being made on the server. */
export function AutoRefresh({ seconds = 6 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = window.setInterval(() => router.refresh(), seconds * 1000);
    return () => window.clearInterval(id);
  }, [router, seconds]);
  return null;
}
