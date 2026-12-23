import { notFound, redirect } from "next/navigation";
import { modulesFor } from "@/app/course-preview/genai-rag/course";
import { ModuleSection } from "@/app/course-preview/genai-rag/ModuleSection";
import { genaiHome, type EngineeringCourse } from "@/data/genai-rag/catalog";
import type { CompanyMember } from "@/lib/company/access";
import { genaiAccess } from "@/lib/company/genai-rag-access";
import { LoadError } from "../../OrgPanels";
import { Activity } from "./Activity";

export async function GenaiPage({ course, member, id, lesson, lab }: {
  course: EngineeringCourse; member: CompanyMember; id?: string; lesson?: string; lab?: string;
}) {
  const company = member.companySlug;
  const modules = modulesFor(course);
  const access = await genaiAccess(member, course);
  if (access === undefined) return <LoadError what="Your progress" />;
  if (!access) redirect(`/org/${company}/learning`);
  const { progress } = access;
  if (lab) return <Activity course={course} slug={lab} company={company} progress={progress} />;
  const index = modules.findIndex(item => item.id === id);
  const unit = modules[index];
  const section = unit?.sections.find(item => item.slug === (lesson ?? "overview"));
  if (!unit || !section || lesson === "overview") notFound();
  if (progress && !progress.open(index + 1)) redirect(genaiHome(company, course));
  return <ModuleSection course={course} unit={unit} section={section} company={company} progress={progress}
    scope={`${company}.${member.email}`} back={{ href: `/org/${company}/learning`, label: progress ? "My Upskill" : "Upskill" }} />;
}
