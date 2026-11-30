/**
 * The join page's map of the course: a short name and a part for each module,
 * by module slug (src/data/courses/data-analyst). The page draws one tile per
 * course module and falls back to the module's own title for one not listed
 * here, so a new module cannot go missing. tests/analyst-course.test.ts holds
 * this to the course.
 */
export type RoutePart = "Analyse" | "Govern" | "Privacy" | "Security" | "Capstone";

export const ANALYST_ROUTE: Record<string, { short: string; part: RoutePart }> = {
  "the-analysts-job": { short: "The analyst's job", part: "Analyse" },
  "know-your-data": { short: "Know your data", part: "Analyse" },
  "metadata-and-catalogues": { short: "Metadata and catalogues", part: "Analyse" },
  "data-quality": { short: "Data quality", part: "Analyse" },
  sql: { short: "SQL", part: "Analyse" },
  "preparing-data": { short: "Preparing data", part: "Analyse" },
  statistics: { short: "Statistics", part: "Analyse" },
  dashboards: { short: "Dashboards", part: "Analyse" },
  "classification-and-sharing": { short: "Classification and sharing", part: "Govern" },
  "dpdp-and-lawful-basis": { short: "DPDP and lawful basis", part: "Privacy" },
  "notices-consent-rights": { short: "Notices, consent and rights", part: "Privacy" },
  "security-fundamentals": { short: "Security fundamentals", part: "Security" },
  "access-logging-encryption": { short: "Access, logging and encryption", part: "Security" },
  "assessing-systems-vendors": { short: "Assessing systems and vendors", part: "Security" },
  "breach-and-incident-response": { short: "Breach and incident response", part: "Security" },
  "governance-capstone": { short: "Governance capstone", part: "Capstone" },
};

/** What a tile's part means, in a phrase that finishes "Part of …". */
export const PART_WORDS: Record<RoutePart, string> = {
  Analyse: "the analysis half",
  Govern: "keeping data lawful and safe",
  Privacy: "keeping data lawful and safe",
  Security: "keeping data lawful and safe",
  Capstone: "the finish",
};
