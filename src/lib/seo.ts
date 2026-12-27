import type { Metadata } from "next";
import { contact, site, socials } from "@/data/config";

// Next resolves "./" against the current route, including dynamic slugs, without
// the query string. Keep this on public routes so private URLs never become og:url.
export function publicMetadata(canonical = "./"): Metadata {
  return {
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName: "Klymb.ai",
      locale: "en_IN",
      url: canonical,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Klymb.ai" }],
    },
  };
}

export const organization = {
  "@type": "Organization",
  "@id": `${site.url}/#organization`,
  name: "Klymb.ai",
  url: site.url,
  logo: `${site.url}/brand/klymb-logo.png`,
  email: contact.email,
  sameAs: socials.map((s) => s.href),
};

export const website = {
  "@type": "WebSite",
  "@id": `${site.url}/#website`,
  name: "Klymb.ai",
  alternateName: "Klymb",
  url: site.url,
  publisher: { "@id": organization["@id"] },
};

export function breadcrumbs(...items: [name: string, path: string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: new URL(path, site.url).href,
    })),
  };
}
