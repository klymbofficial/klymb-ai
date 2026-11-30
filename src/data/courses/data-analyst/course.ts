import type { Course } from "../types";
import { m1 } from "./m1-the-analysts-job";
import { m2 } from "./m2-know-your-data";
import { m3 } from "./m3-metadata-and-catalogues";
import { m4 } from "./m4-data-quality";
import { m5 } from "./m5-sql";
import { m6 } from "./m6-preparing-data";
import { m7 } from "./m7-statistics";
import { m8 } from "./m8-dashboards";
import { m9 } from "./m9-classification-and-sharing";
import { m10 } from "./m10-dpdp-and-lawful-basis";
import { m11 } from "./m11-notices-consent-rights";
import { m12 } from "./m12-security-fundamentals";
import { m13 } from "./m13-access-logging-encryption";
import { m14 } from "./m14-assessing-systems-vendors";
import { m15 } from "./m15-breach-and-incident-response";
import { m16 } from "./m16-governance-capstone";
import { DATA_ANALYST_HERO } from "./sources";

export const dataAnalystCourse: Course = {
  slug: "data-analyst",
  title: "Data Analyst: Governance, Privacy and Security",
  tagline: "Analyse data you can trust, use it lawfully and keep it safe.",
  description:
    "A practical, text-first course for the working data analyst. It covers the analytics itself, querying, preparing, analysing and presenting data, together with what makes it safe to rely on: finding and describing data, measuring its quality, classifying and sharing it properly, India's DPDP Act and Rules, and security and incident response. It is built from three real job descriptions, a data steward, a privacy compliance officer and a security readiness officer, turned into what an analyst needs in any organisation. Every module has worked examples, scenario quizzes and exercises with model answers.",
  level: "Beginner to intermediate · no programming needed to start",
  outcomes: [
    "Ask three questions of any dataset: can I trust it, may I use it for this, and is it safe?",
    "Inventory, describe and catalogue data, and measure and report its quality",
    "Query data with SQL, prepare it for analysis, and avoid the usual traps",
    "Analyse data soundly, separating association from causation, and present it honestly",
    "Classify data, give and request access sensibly, and run a sharing request to a recorded decision",
    "Explain India's DPDP Act and Rules, settle the lawful basis for each use, and support notices, consent and rights requests",
    "Understand security fundamentals: access, logging, encryption, backups, vendors and cloud risk",
    "Spot, report and help respond to a personal data breach, and keep one risk view and one honest report",
  ],
  skills: [
    "Data Analysis",
    "Data Governance",
    "Data Quality",
    "Metadata Management",
    "Privacy and the DPDP Act",
    "Information Security Basics",
    "SQL",
    "Statistics",
    "Dashboards and Reporting",
    "Incident Response",
  ],
  hero: DATA_ANALYST_HERO,
  modules: [m1, m2, m3, m4, m5, m6, m7, m8, m9, m10, m11, m12, m13, m14, m15, m16],
};
