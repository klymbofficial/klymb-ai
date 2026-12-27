import { JsonLd } from "@/components/JsonLd";
import { organization, publicMetadata, website } from "@/lib/seo";
import { Landing } from "@/components/landing/Landing";
import { redirectToDashboard } from "@/lib/learner/courses";

export const metadata = publicMetadata("/");

export default async function HomePage() {
  // A signed-in learner wants their courses, not the sales page.
  await redirectToDashboard();

  return (
    <>
      <JsonLd data={{ "@graph": [organization, website] }} />
      <Landing />
    </>
  );
}
