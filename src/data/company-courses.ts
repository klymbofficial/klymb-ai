/**
 * Courses shown only to companies, on their Upskill page (user, 12 Dec):
 * never in the B2C library, so they stay out of data/course-cards' list.
 * None has lessons or a page yet; each card reads "Preview course" on a red
 * button that opens nothing (user, 14 Dec), comes straight after Forward
 * Deployed Engineer on the Upskill page, and shows
 * no level, hours or lesson count. Add those only once the course is real.
 */
import type { LibraryCourse } from "@/data/course-cards";

type Own = Pick<LibraryCourse, "slug" | "name" | "summary" | "category" | "glyph" | "tint" | "industries">;

const companyOnly = (c: Own): LibraryCourse => ({ ...c, kind: "Company course", roles: [], open: true, free: false, href: null, card: null });

export const COMPANY_COURSES: readonly LibraryCourse[] = [
  companyOnly({ slug: "ai-in-governance", name: "AI in Governance", summary: "How AI is used and overseen in organisations and public services.", category: "Governance", glyph: "GV", tint: "plum", industries: ["any-industry"] }),
  companyOnly({ slug: "ai-in-healthcare", name: "AI in Healthcare", summary: "How AI is used in hospitals, clinics and health technology.", category: "Healthcare", glyph: "HC", tint: "teal", industries: ["healthcare"] }),
  companyOnly({ slug: "ai-in-supply-chain", name: "AI in Supply Chain", summary: "How AI is used in planning, inventory, logistics and supplier risk.", category: "Supply chain", glyph: "SC", tint: "amber", industries: ["any-industry"] }),
  companyOnly({ slug: "ai-literacy", name: "AI Literacy", summary: "What AI can and can't do, and how to use it safely at work.", category: "AI basics", glyph: "AL", tint: "sky", industries: ["any-industry"] }),
];
