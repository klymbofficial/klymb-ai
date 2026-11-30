import type { OrbitVisual, Reference } from "../types";

/**
 * Sources for the Data Steward course. Only pages that were opened and read
 * when the course was written (2026-11-30); no invented citations. The Assam
 * policy text itself was not available, so the two news reports are cited for
 * what they report and the course never quotes a clause of it.
 */
export const S = {
  asdp2026Devdiscourse: {
    title: "Assam cabinet approves new data policy, to set up nodal agency",
    source: "Devdiscourse, May 2026 (news report)",
    url: "https://www.devdiscourse.com/article/politics/3915936-assam-cabinet-approves-new-data-policy-to-set-up-nodal-agency",
    note: "Reports the approval of the Assam State Data Policy 2026 and the Centre for Data Management.",
  },
  asdp2026Sentinel: {
    title: "Assam cabinet approves new State Data Policy 2026, sets up Centre for Data Management",
    source: "The Sentinel, May 2026 (news report)",
    url: "https://www.sentinelassam.com/topheadlines/assam-cabinet-approves-new-state-data-policy-2026-sets-up-centre-for-data-management-for-unified-ai-ready-database",
  },
  asdp2022: {
    title: "Assam State Data Policy 2022",
    source: "Information Technology Department, Government of Assam",
    url: "https://ditec.assam.gov.in/sites/default/files/public_utility/assam_state_data_policy_2022.pdf",
    note: "The earlier policy. News reports say the 2026 policy replaces it.",
  },
  mddsOverview: {
    title: "Metadata and Data Standards (MDDS): Overview Report",
    source: "e-Governance Standards, MeitY",
    url: "https://egovstandards.gov.in/sites/default/files/2021-07/Part%20I%20MDDS%20Overview%20Report_0.pdf",
  },
  mddsDemographic: {
    title: "MDDS Demographic, version 1.1",
    source: "e-Governance Standards, MeitY",
    url: "https://www.egovstandards.gov.in/sites/default/files/MDDS%20Demographic%20Ver1.1.pdf",
    note: "Standard data elements for person identification and land region codification.",
  },
  mddsMechanism: {
    title: "Institutional Mechanism for Formulation of Domain-specific Metadata and Data Standards in e-Governance",
    source: "e-Governance Standards, MeitY",
    url: "https://www.egovstandards.gov.in/sites/default/files/2021-07/Institutional%20Mechanism%20for%20Formulation%20of%20Domain%20specific%20Metadata%20and%20Data%20Standards%20in%20e-Governance.pdf",
  },
  apiSetuStandards: {
    title: "Data Standards",
    source: "API Setu",
    url: "https://www.apisetu.gov.in/data-standard",
  },
  nmds: {
    title: "National Metadata Structure (NMDS) 2.0",
    source: "Ministry of Statistics and Programme Implementation (MoSPI), 2024",
    url: "https://mospi.gov.in/sites/default/files/NMDS%202.0_05122024.pdf",
    note: "MoSPI's metadata structure for statistical products.",
  },
  ndap: {
    title: "National Data and Analytics Platform: Vision Document",
    source: "NITI Aayog",
    url: "https://niti.gov.in/sites/default/files/2023-02/Vision_Document_30_Jan.pdf",
  },
  dama: {
    title: "DAMA-DMBOK: Data Management Body of Knowledge",
    source: "DAMA International",
    url: "https://www.dama.org/cpages/body-of-knowledge",
    note: "The widely used reference for data governance, quality, metadata and stewardship roles.",
  },
} satisfies Record<string, Reference>;

/** Course hero: the steward's work as an orbit around the steward. */
export const DATA_STEWARD_HERO: OrbitVisual = {
  kind: "orbit",
  center: "Data Steward",
  nodes: [
    { label: "Inventory", detail: "Know what data the department holds, where it lives and who owns it." },
    { label: "Catalogue", detail: "Describe each dataset with metadata so others can find and understand it." },
    { label: "Quality", detail: "Profile the data, find the gaps and duplicates, and agree the fix." },
    { label: "Classify", detail: "Label each dataset by sensitivity so the right rules follow it." },
    { label: "Share", detail: "Run data-sharing requests through a clear, recorded approval path." },
    { label: "Report", detail: "Track progress and tell the Centre for Data Management what is moving and what is stuck." },
  ],
};
