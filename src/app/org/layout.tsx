import type { Metadata } from "next";

// Covers every workspace page, including new ones that only set a title.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function OrgLayout({ children }: { children: React.ReactNode }) {
  return children;
}
