import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HackathonLanding } from "@/components/hackathon/landing/HackathonLanding";
import { HackathonMine } from "@/components/hackathon/landing/HackathonMine";
import { HackathonSwitcher } from "@/components/hackathon/landing/HackathonSwitcher";
import { loadHackathonPage } from "@/components/hackathon/landing/load";
import { HACKATHONS, NEXT_HACKATHON, hackathonBySlug } from "@/data/hackathon";
import { myTeam, publishedResults } from "@/lib/hackathon";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ signin?: string }>;
};

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const hackathon = hackathonBySlug((await params).slug);
  if (!hackathon) return { title: "Hackathon" };
  // Shared on LinkedIn once the winners are out, the preview names them (its image lists them too).
  const winners = await publishedResults(hackathon);
  const names = winners.map((w) => w.team);
  const top = ["the winner", "the winner", "the top two", "the top three"][Math.min(names.length, 3)];
  const title = names.length > 0 ? `${hackathon.name} winners` : hackathon.name;
  const description = names.length > 0
    ? `${names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0]}: ${top}, and what each one did differently.`
    : hackathon.tagline;
  return {
    title: hackathon.shortName,
    description: hackathon.tagline,
    // A page's openGraph and twitter replace the layout's whole, so these repeat its site fields.
    openGraph: { type: "website", siteName: "Klymb.ai", locale: "en_IN", title, description },
    twitter: { card: "summary_large_image", site: "@KlymbAI", title, description },
  };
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
      {/* The tabs join the events on /hackathons. The next one's page stands alone. */}
      {hackathon !== NEXT_HACKATHON && <HackathonSwitcher items={items} current={hackathon.slug} hrefFor={(slug) => `/hackathons/${slug}`} />}
      <HackathonLanding {...landing} middle={<HackathonMine {...mine} />} />
    </>
  );
}
