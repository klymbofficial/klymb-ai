import { strict as assert } from "node:assert";
import { test } from "node:test";
import robots from "../src/app/robots";
import sitemap from "../src/app/sitemap";
import { JsonLd } from "../src/components/JsonLd";
import { industries, programsForIndustry, programsForRole, roles } from "../src/data/catalog";
import { site } from "../src/data/config";
import { careerAreaListed, isListed, listedCourses } from "../src/data/course-cards";
import { HACKATHONS } from "../src/data/hackathon";
import { categoryMetadata } from "../src/lib/catalog-seo";
import { breadcrumbs, organization, publicMetadata, website } from "../src/lib/seo";

const pages = sitemap();
const paths = new Set(pages.map(({ url }) => new URL(url).pathname));

test("the sitemap contains unique clean public URLs and no synthetic modification dates", () => {
  assert.equal(paths.size, pages.length);
  for (const { url, lastModified } of pages) {
    const parsed = new URL(url);
    assert.equal(parsed.origin, site.url);
    assert.equal(parsed.search + parsed.hash, "");
    assert.equal(lastModified, undefined);
    assert.doesNotMatch(parsed.pathname, /^\/(admin|api|sales|org|assessment|dashboard|register|pay|join|offline|workshop)(\/|$)/);
    if (parsed.pathname.startsWith("/learn/")) assert.ok(["/learn/system-design", "/learn/ai-for-hr", "/learn/ai-for-project-managers", "/learn/vibe-code-to-production"].includes(parsed.pathname));
  }
  for (const path of ["/", "/courses", "/system-design", "/learn/system-design", "/organizations", "/refund-policy", "/webinar"]) {
    assert.ok(paths.has(path), path);
  }
  assert.equal(paths.has("/program"), careerAreaListed);
  assert.equal(paths.has("/tracks"), careerAreaListed);
  for (const course of listedCourses) {
    if (course.open && course.href) assert.ok(paths.has(course.href), course.href);
  }
  for (const { slug } of HACKATHONS) assert.ok(paths.has(`/hackathons/${slug}`));
  for (const slug of ["ai-cohort", "agentic-ai"]) assert.equal(paths.has(`/courses/${slug}`), isListed(slug));
});

test("a category is indexable and in the sitemap only if a listed course is available", () => {
  const categories = [
    ...roles.map((r) => ({ ...r, path: `/courses/roles/${r.slug}`, programs: programsForRole(r.slug) })),
    ...industries.map((i) => ({ ...i, path: `/courses/industries/${i.slug}`, programs: programsForIndustry(i.slug) })),
  ];
  for (const category of categories) {
    const { path, programs } = category;
    const open = programs.some((p) => p.status === "available" && isListed(p.slug));
    assert.equal(paths.has(path), open, path);
    assert.deepEqual(categoryMetadata(category, programs).robots, open ? undefined : { index: false, follow: true });
  }
});

test("crawler rules allow the entire sitemap, including the public outline and organizations page", () => {
  const config = robots();
  assert.equal(config.sitemap, site.url + "/sitemap.xml");
  const [rule] = [config.rules].flat();
  const matches = (pattern: string, path: string) => pattern.endsWith("$") ? path === pattern.slice(0, -1) : path.startsWith(pattern);
  const longest = (patterns: string | string[] | undefined, path: string) =>
    Math.max(0, ...[patterns ?? []].flat().filter((p) => matches(p, path)).map((p) => p.length));
  const allowed = (path: string) => longest(rule.allow, path) >= longest(rule.disallow, path);
  for (const path of paths) assert.ok(allowed(path), path);
  for (const path of ["/org", "/org/team", "/sales", "/admin", "/dashboard", "/learn/profile", "/api/auth", "/assessment/token"]) {
    assert.ok(!allowed(path), path);
  }
});

test("canonical and sharing URLs agree, and structured data safely links back to the site", () => {
  const metadata = publicMetadata("/webinar");
  assert.equal(metadata.openGraph?.url, metadata.alternates?.canonical);
  assert.equal(website.publisher["@id"], organization["@id"]);
  const data = breadcrumbs(["Courses", "/courses"], ["</script>", "/courses/example"]);
  const json = JsonLd({ data }).props.dangerouslySetInnerHTML.__html;
  assert.ok(!json.includes("<"));
  const parsed = JSON.parse(json);
  assert.equal(parsed["@context"], "https://schema.org");
  assert.deepEqual(parsed.itemListElement[1], {
    "@type": "ListItem", position: 2, name: "</script>", item: site.url + "/courses/example",
  });
});
