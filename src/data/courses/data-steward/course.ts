import type { Course } from "../types";
import { m1 } from "./m1-role-and-policy";
import { m2 } from "./m2-inventories";
import { m3 } from "./m3-metadata-and-cataloguing";
import { m4 } from "./m4-data-quality";
import { m5 } from "./m5-classification-and-sharing";
import { m6 } from "./m6-working-with-departments";
import { m7 } from "./m7-mis-and-reporting";
import { m8 } from "./m8-sops-and-capstone";
import { DATA_STEWARD_HERO } from "./sources";

export const dataStewardCourse: Course = {
  slug: "data-steward",
  title: "Data Steward in Government",
  tagline: "Run the day-to-day of data governance: inventories, catalogues, quality, sharing and reporting.",
  description:
    "A practical, text-first course for the Data Steward role in a state data programme. It follows the work in the order you will meet it: your role and the policy, inventories, metadata and cataloguing, data quality and standards, classification and authorised sharing, working with departments, reporting, and the SOPs and templates that make it repeatable. Every module uses made-up departments, worked examples, templates, scenario quizzes and exercises with model answers.",
  level: "Beginner to intermediate · no programming needed",
  outcomes: [
    "Explain what a Data Steward does, and where the role stops and the Data Owner's begins",
    "Build and maintain data asset and system inventories, data dictionaries and a business glossary",
    "Describe a dataset in a catalogue entry that a stranger can find and understand",
    "Profile a dataset, log quality issues and get them fixed",
    "Apply standards such as MDDS and NMDS, and the code lists your CDM prescribes",
    "Classify data, spot personal data and run a data-sharing request to a recorded decision",
    "Run meetings, workshops and follow-ups with departments, and handle resistance",
    "Track progress, build dashboards and write status reports and briefs",
    "Draft SOPs and templates, and prepare for the role's interview",
  ],
  skills: [
    "Data Governance",
    "Data Stewardship",
    "Metadata Management",
    "Data Cataloguing",
    "Data Quality",
    "Data Standards (MDDS, NMDS)",
    "Stakeholder Coordination",
  ],
  hero: DATA_STEWARD_HERO,
  modules: [m1, m2, m3, m4, m5, m6, m7, m8],
};
