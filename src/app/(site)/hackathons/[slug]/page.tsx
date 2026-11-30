import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HackathonLanding } from "@/components/hackathon/landing/HackathonLanding";
import { HackathonMine } from "@/components/hackathon/landing/HackathonMine";
import { HackathonSwitcher } from "@/components/hackathon/landing/HackathonSwitcher";
import { loadHackathonPage } from "@/components/hackathon/landing/load";
import { HACKATHONS, hackathonBySlug } from "@/data/hackathon";
import { myTeam } from "@/lib/hackathon";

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
  const { email, landing, mine } = await loadHackathonPage((await searchParams).signin, hackathon);
  const items = await Promise.all(HACKATHONS.map(async (h) => ({
    hackathon: h,
    enrolled: h.slug === hackathon.slug ? Boolean(landing.team) : email ? Boolean(await myTeam(email, h)) : false,
  })));
  return (
    <>
      <HackathonSwitcher items={items} current={hackathon.slug} hrefFor={(slug) => `/hackathons/${slug}`} />
      <HackathonLanding {...landing} middle={<HackathonMine {...mine} />} />
    </>
  );
}
