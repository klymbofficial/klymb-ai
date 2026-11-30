import type { OrbitVisual, Reference } from "../types";
import { S as STEWARD } from "../data-steward/sources";

/**
 * Sources for the DPDP Compliance course. Read when the course was written
 * (2026-11-30): the Gazette text of the Rules (G.S.R. 846(E), 13 November
 * 2025) was read in full from the copy at dpdpa.com; the Act's sections were
 * read from the same site's verbatim blocks, not its commentary, which has
 * errors. The Assam State Data Policy text was not available.
 */
export const S = {
  rules: {
    title: "Digital Personal Data Protection Rules, 2025 (G.S.R. 846(E), 13 November 2025)",
    source: "Gazette of India, Ministry of Electronics and Information Technology (copy hosted at dpdpa.com)",
    url: "https://www.dpdpa.com/DPDP_Rules_2025_English_only.pdf",
    note: "The Rules, with the Schedules. Always check against the MeitY or Gazette copy before relying on a clause.",
  },
  actSection7: {
    title: "Digital Personal Data Protection Act, 2023: section 7 (legitimate uses)",
    source: "dpdpa.com, verbatim text of the Act",
    url: "https://www.dpdpa.com/dpdpa2023/chapter-2/section7.html",
  },
  actSection8: {
    title: "Digital Personal Data Protection Act, 2023: section 8 (obligations of the Data Fiduciary)",
    source: "dpdpa.com, verbatim text of the Act",
    url: "https://www.dpdpa.com/dpdpa2023/chapter-2/section8.html",
  },
  actSection17: {
    title: "Digital Personal Data Protection Act, 2023: section 17 (exemptions)",
    source: "dpdpa.com, verbatim text of the Act",
    url: "https://www.dpdpa.com/dpdpa2023/chapter-4/section17.html",
  },
  actSchedule: {
    title: "Digital Personal Data Protection Act, 2023: the Schedule (penalties)",
    source: "dpdpa.com, verbatim text of the Act",
    url: "https://www.dpdpa.com/theschedule.html",
  },
  rulesSummary: {
    title: "Digital Personal Data Protection (DPDP) Rules, 2025: Key Highlights of the Newly Notified Framework",
    source: "SCC Online, 26 December 2025 (a legal summary)",
    url: "https://www.scconline.com/blog/post/2025/12/26/digital-personal-data-protection-rules-2025-key-highlights/",
  },
  asdp2026Devdiscourse: STEWARD.asdp2026Devdiscourse,
  asdp2026Sentinel: STEWARD.asdp2026Sentinel,
} satisfies Record<string, Reference>;

/** Course hero: the compliance cycle as an orbit around the officer. */
export const DPDP_COMPLIANCE_HERO: OrbitVisual = {
  kind: "orbit",
  center: "DPDP Officer",
  nodes: [
    { label: "Map", detail: "Find the personal data the department holds, why it holds it and where it goes." },
    { label: "Ground", detail: "Settle the lawful basis for each purpose: consent, or one of the Act's legitimate uses, such as the State's benefits." },
    { label: "Notify", detail: "Tell people what is collected and why, in plain English and Assamese, with a way to use their rights." },
    { label: "Respond", detail: "Handle access, correction, erasure, grievance and nomination requests on time, and keep the record." },
    { label: "Govern", detail: "Write the policies, assess the risks, close the gaps and report progress." },
    { label: "Prepare", detail: "Be ready for a personal data breach: detect, escalate, intimate and learn." },
  ],
};
