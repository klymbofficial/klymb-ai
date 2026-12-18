import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NavProgress } from "@/components/company/NavFeedback";
import { KlymbLogo } from "@/components/layout/KlymbLogo";
import { contact } from "@/data/config";
import { courseTitle, home } from "./course";

export const metadata: Metadata = {
  title: { default: courseTitle, template: `%s · ${courseTitle}` },
  description: "Build an assistant that answers from your documents and cites its sources.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <div className="min-h-screen bg-paper [html:has(&)]:scroll-auto!">
      <NavProgress />
      <header className="border-b border-line/25 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <KlymbLogo href={home} label="Course home" />
          <p className="text-sm text-muted">Course preview</p>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6 lg:px-8 lg:pt-8">
        {children}
        <p className="mt-12 border-t border-line/25 pt-5 text-sm text-muted">
          Questions about this course? Write to <a href={`mailto:${contact.email}`} className="font-semibold text-ink hover:underline">{contact.email}</a>.
        </p>
      </main>
    </div>
  );
}
