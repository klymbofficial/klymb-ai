import "server-only";
import { viewOf, type CompanyMember } from "./access";
import { learner } from "./genai-rag-data";
import { db } from "@/lib/db/client";
import { GENAI } from "@/data/genai-rag/catalog";
import { loadCourseDisplay } from "./course-display-data";
import { displayOf } from "./course-display";
import { loadTrustOpsPeople } from "./trust-ops-data";

export async function genaiAccess(member: CompanyMember) {
  const sql = db();
  if (!sql) return undefined;
  const record = await learner(sql, member);
  if (record === undefined) return undefined;
  if (record) return { sql, progress: record.progress, assignment: record.assignment };
  if (viewOf(member) === "self") return null;
  const display = await loadCourseDisplay(sql, member.companyId);
  if (displayOf(display, GENAI) !== "show") {
    const people = await loadTrustOpsPeople(sql, member, GENAI);
    if (!people?.some(person => person.assigned)) return null;
  }
  return { sql, progress: null, assignment: null };
}
