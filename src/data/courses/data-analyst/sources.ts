import type { OrbitVisual, Reference } from "../types";
import { S as STEWARD } from "../data-steward/sources";
import { S as DPDP } from "../dpdp-compliance/sources";

/**
 * Sources for the Data Analyst course. The DPDP references were read in full
 * when the compliance material was written (2026-11-30); the standards and
 * frameworks in the security modules are added to this file as each was
 * checked. No invented citations.
 */
export const S = {
  dama: STEWARD.dama,
  mddsOverview: STEWARD.mddsOverview,
  mddsDemographic: STEWARD.mddsDemographic,
  apiSetuStandards: STEWARD.apiSetuStandards,
  nmds: STEWARD.nmds,
  ndap: STEWARD.ndap,
  rules: DPDP.rules,
  actSection7: DPDP.actSection7,
  actSection8: DPDP.actSection8,
  actSection17: DPDP.actSection17,
  actSchedule: DPDP.actSchedule,
  rulesSummary: DPDP.rulesSummary,
  openIntro: {
    title: "OpenIntro Statistics",
    source: "OpenIntro (a free textbook)",
    url: "https://www.openintro.org/book/os/",
    note: "A free, clear introduction to the statistics used in Module 7.",
  },
  dataVizBook: {
    title: "Data Visualization: A Practical Introduction",
    source: "Kieran Healy (free online edition)",
    url: "https://socviz.co/",
    note: "Principles of clear charts, with worked examples.",
  },
  nistCsf: {
    title: "NIST Cybersecurity Framework: FAQs",
    source: "National Institute of Standards and Technology (NIST)",
    url: "https://nist.gov/cyberframework/faqs",
    note: "NIST CSF 2.0 has six functions: Govern, Identify, Protect, Detect, Respond and Recover.",
  },
  certInDirections: {
    title: "Indian Computer Emergency Response Team Direction: Paradigm Shift in Cyber Incident Reporting",
    source: "Khaitan & Co (a legal summary of the CERT-In Directions of 28 April 2022)",
    url: "https://khaitanco.com/thought-leaderships/Indian-Computer-Emergency-Response-Team-Direction-Paradigm-Shift-in-Cyber-Incident-Reporting",
    note: "A secondary source. Read the Directions themselves, and ask your security team which apply to you.",
  },
  postgresSql: {
    title: "PostgreSQL documentation: The SQL Language",
    source: "The PostgreSQL Global Development Group",
    url: "https://www.postgresql.org/docs/current/sql.html",
    note: "The syntax used in this course's SQL examples. Other databases differ in small ways.",
  },
} satisfies Record<string, Reference>;

/** Course hero: the analyst's work as an orbit around the analyst. */
export const DATA_ANALYST_HERO: OrbitVisual = {
  kind: "orbit",
  center: "Data Analyst",
  nodes: [
    { label: "Know", detail: "Find what data exists, who owns it and what personal data it holds." },
    { label: "Trust", detail: "Profile it, fix or flag what is wrong, and document how good it is." },
    { label: "Analyse", detail: "Query, prepare and analyse it, and show what it means." },
    { label: "Permit", detail: "Check the data may be used for this purpose: classification, consent and the law." },
    { label: "Protect", detail: "Keep it secure: access, logs, encryption, vendors and safe sharing." },
    { label: "Respond", detail: "Spot a breach early, escalate it and help put it right." },
  ],
};
