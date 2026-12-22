import { devOnly } from "@/app/course-preview/dev-only";
import { notFound } from "next/navigation";
import { ModuleSection } from "../../ModuleSection";
import { modules } from "../../course";

type Props = { params: Promise<{ module: string }> };

async function findModule({ params }: Props) {
  devOnly();
  const { module: id } = await params;
  const unit = modules.find(item => item.id === id);
  if (!unit) notFound();
  return unit;
}

export async function generateMetadata(props: Props) {
  return { title: (await findModule(props)).title };
}

export default async function ModuleOverview(props: Props) {
  const unit = await findModule(props);
  return <ModuleSection unit={unit} section={unit.sections[0]} />;
}
