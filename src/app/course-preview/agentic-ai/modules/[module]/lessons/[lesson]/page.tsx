import { devOnly } from "@/app/course-preview/dev-only";
import { AGENTIC } from "@/data/genai-rag/catalog";
import { notFound } from "next/navigation";
import { modules } from "../../../../course";
import { ModuleSection } from "../../../../../genai-rag/ModuleSection";

type Props = { params: Promise<{ module: string; lesson: string }> };

async function findLesson({ params }: Props) {
  devOnly();
  const { module: id, lesson } = await params;
  const unit = modules.find(item => item.id === id);
  if (!unit) notFound();
  const section = unit.sections.find(item => item.slug === lesson);
  if (!section || section.slug === "overview") notFound();
  return { unit, section };
}

export async function generateMetadata(props: Props) {
  return { title: (await findLesson(props)).section.title };
}

export default async function LessonPage(props: Props) {
  return <ModuleSection course={AGENTIC} {...await findLesson(props)} />;
}
