import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HackathonLanding } from "@/components/hackathon/landing/HackathonLanding";
import { HackathonMine } from "@/components/hackathon/landing/HackathonMine";
import { loadHackathonPage } from "@/components/hackathon/landing/load";
import { hackathonBySlug } from "@/data/hackathon";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ signin?: string }>;
};

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const hackathon = hackathonBySlug((await params).slug);
  if (!hackathon) return { title: "Hackathon" };
  return { title: hackathon.shortName, description: hackathon.tagline };
}

export default async function HackathonPage({ params, searchParams }: Props) {
  const hackathon = hackathonBySlug((await params).slug);
  if (!hackathon) notFound();
  const { landing, mine } = await loadHackathonPage((await searchParams).signin, hackathon);
  return <HackathonLanding {...landing} middle={<HackathonMine {...mine} />} />;
}
