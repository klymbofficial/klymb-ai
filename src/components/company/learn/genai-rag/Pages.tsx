import { notFound, redirect } from "next/navigation";
import { modules } from "@/app/course-preview/genai-rag/course";
import { ModuleSection } from "@/app/course-preview/genai-rag/ModuleSection";
import { genaiHome } from "@/data/genai-rag/catalog";
import type { CompanyMember } from "@/lib/company/access";
import { genaiAccess } from "@/lib/company/genai-rag-access";
import { LoadError } from "../../OrgPanels";
import { Activity } from "./Activity";

export async function GenaiPage({ member, id, lesson, lab }: {
  member: CompanyMember; id?: string; lesson?: string; lab?: string;
}) {
  const company = member.companySlug;
  const access = await genaiAccess(member);
  if (access === undefined) return <LoadError what="Your progress" />;
  if (!access) redirect(`/org/${company}/learning`);
  const { progress } = access;
  if (lab) return <Activity slug={lab} company={company} progress={progress} />;
  const index = modules.findIndex(item => item.id === id);
  const unit = modules[index];
  const section = unit?.sections.find(item => item.slug === (lesson ?? "overview"));
  if (!unit || !section || lesson === "overview") notFound();
  if (progress && !progress.open(index + 1)) redirect(genaiHome(company));
  return <ModuleSection unit={unit} section={section} company={company} progress={progress}
    scope={`${company}.${member.email}`} />;
}
