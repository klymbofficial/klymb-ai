/**
 * Courses shown only to companies, on their Upskill page (user, 12 Dec):
 * never in the B2C library, so they stay out of data/course-cards' list.
 * None has lessons yet; each card's "Preview course" opens its outline in the
 * workspace (user, 22 Dec; data/company-outlines), comes straight after Forward
 * Deployed Engineer on the Upskill page, and shows
 * no level, hours or lesson count. Add those only once the course is real.
 * The healthcare three at the end are shown only to the companies given them.
 */
import type { LibraryCourse } from "@/data/course-cards";

type Own = Pick<LibraryCourse, "slug" | "name" | "summary" | "category" | "glyph" | "tint" | "industries">;

const companyOnly = (c: Own): LibraryCourse => ({ ...c, kind: "Company course", roles: [], open: true, free: false, href: null, card: null });

export const COMPANY_COURSES: readonly LibraryCourse[] = [
  companyOnly({ slug: "ai-in-governance", name: "AI in Governance", summary: "How AI is used and overseen in organisations and public services.", category: "Governance", glyph: "GV", tint: "plum", industries: ["any-industry"] }),
  companyOnly({ slug: "ai-in-healthcare", name: "AI in Healthcare", summary: "How AI is used in hospitals, clinics and health technology.", category: "Healthcare", glyph: "HC", tint: "teal", industries: ["healthcare"] }),
  companyOnly({ slug: "ai-in-supply-chain", name: "AI in Supply Chain", summary: "How AI is used in planning, inventory, logistics and supplier risk.", category: "Supply chain", glyph: "SC", tint: "amber", industries: ["any-industry"] }),
  companyOnly({ slug: "ai-literacy", name: "AI Literacy", summary: "What AI can and can't do, and how to use it safely at work.", category: "AI basics", glyph: "AL", tint: "sky", industries: ["any-industry"] }),
  ...HEALTHCARE_COURSES(),
];

/**
 * Three healthcare courses for revenue-cycle companies (user, 16 Dec: made
 * for Vee Healthtek, kept in Klymb's catalog so other healthcare companies
 * can have them later). Cards only, like the ones above. Unlike them, a
 * company sees these only once a Klymb admin sets them to Show for it at
 * /admin/companies (GRANT_ONLY_COURSES, lib/company/course-display).
 */
function HEALTHCARE_COURSES(): LibraryCourse[] {
  return [
    companyOnly({ slug: "ai-medical-coding-billing", name: "AI for Medical Coding and Billing", summary: "Use AI to suggest codes, check documentation and catch billing errors, on synthetic charts and within HIPAA.", category: "Healthcare", glyph: "MC", tint: "teal", industries: ["healthcare"] }),
    companyOnly({ slug: "ai-rcm-claims", name: "AI for Revenue Cycle Management and Claims Analysis", summary: "Use AI to sort denials, draft appeals and find underpayments, without exposing patient data.", category: "Healthcare", glyph: "RC", tint: "amber", industries: ["healthcare"] }),
    companyOnly({ slug: "ai-healthcare-analytics", name: "AI for Healthcare Analytics and Operational Productivity", summary: "Use AI to read A/R and productivity reports, spot trends and plan the team's work.", category: "Healthcare", glyph: "HA", tint: "blue", industries: ["healthcare"] }),
  ];
}

/**
 * Hidden from every company until a Klymb admin shows them to it: the
 * healthcare courses, and AI Content Integrity & Trust Operations
 * (src/data/trust-ops, user 17 Dec: "only companies given it").
 */
export const GRANT_ONLY_COURSES: readonly string[] = [...HEALTHCARE_COURSES().map((c) => c.slug), "content-integrity", "genai-rag", "agentic-ai-engineering"];
