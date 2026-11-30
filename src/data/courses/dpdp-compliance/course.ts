import type { Course } from "../types";
import { m1 } from "./m1-dpdp-essentials";
import { m2 } from "./m2-lawful-processing";
import { m3 } from "./m3-data-mapping";
import { m4 } from "./m4-notices-and-consent";
import { m5 } from "./m5-rights-requests";
import { m6 } from "./m6-governance-and-risk";
import { m7 } from "./m7-breach-readiness";
import { m8 } from "./m8-training-reporting-capstone";
import { DPDP_COMPLIANCE_HERO } from "./sources";

export const dpdpComplianceCourse: Course = {
  slug: "dpdp-compliance",
  title: "DPDP Compliance for Government Departments",
  tagline: "Map personal data, settle the lawful basis, write notices in English and Assamese, handle rights and get ready for a breach.",
  description:
    "A practical, text-first course for the DPDP Compliance, Rights and Breach Readiness role in a state data programme. It follows the work in the order you will meet it: the Act and Rules for a State department, lawful processing, data discovery and mapping, notices and consent in English and Assamese, Data Principal rights, privacy governance and risk, breach readiness, and training and reporting. Every module uses made-up departments, worked examples, templates, scenario quizzes and exercises with model answers. Statutory points were checked against the Gazette text of the Rules and the Act, and the course says where a point needs the CDM's legal adviser.",
  level: "Intermediate · no legal background needed",
  outcomes: [
    "Explain what the DPDP Act and Rules require of a State department, and which dates matter",
    "Settle and record the lawful basis, consent or a legitimate use, for each purpose",
    "Discover and map personal data, and keep a processing register",
    "Draft notices and consent requests in plain English, and produce a tested Assamese version",
    "Run a rights-request process for access, correction, erasure, grievance and nomination, with a register",
    "Assess privacy risk, run a gap assessment, and handle children's data and vendors",
    "Build a breach procedure around Rule 7's timings, keep a breach register and run a drill",
    "Train departments, support audits, report progress honestly and prepare for the role's interview",
  ],
  skills: [
    "DPDP Act and Rules",
    "Privacy Compliance",
    "Data Mapping",
    "Consent and Notice Management",
    "Bilingual Documentation",
    "Stakeholder Coordination",
  ],
  hero: DPDP_COMPLIANCE_HERO,
  modules: [m1, m2, m3, m4, m5, m6, m7, m8],
};
