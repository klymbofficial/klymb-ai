import { strict as assert } from "node:assert";
import { test } from "node:test";
import { checkLinkedinPostUrl, isLinkedinShortLink, resolveLinkedinShortLink } from "../src/lib/learner/evidence";

const POST = "https://www.linkedin.com/posts/polam-arun-teja-39018440b_klymb-claudeai-aiengineering-share-7535342033717059584-aYCF/";

/** A stand-in for lnkd.in: answers each URL with the given status and Location. */
function fakeFetch(routes: Record<string, { status: number; location?: string } | "down">): typeof fetch {
  return (async (input: string | URL | Request) => {
    const route = routes[String(input)];
    if (!route || route === "down") throw new TypeError("fetch failed");
    return new Response(null, { status: route.status, headers: route.location ? { location: route.location } : {} });
  }) as typeof fetch;
}

test("lnkd.in short links are recognised", () => {
  assert.ok(isLinkedinShortLink("https://lnkd.in/p/dp-BRCWu"));
  assert.ok(isLinkedinShortLink("https://lnkd.in/gXyZ12"));
  assert.ok(!isLinkedinShortLink(POST));
  assert.ok(!isLinkedinShortLink("https://lnkd.in.evil.com/p/x"));
});

test("a short link is followed to the post, without its tracking query", async () => {
  const fetcher = fakeFetch({ "https://lnkd.in/p/dp-BRCWu": { status: 301, location: `${POST}?utm_source=share&utm_medium=member_desktop&rcm=ACoAA` } });
  assert.equal(await resolveLinkedinShortLink("https://lnkd.in/p/dp-BRCWu", fetcher), POST);
});

test("the followed short link passes the post check for its author only", async () => {
  const fetcher = fakeFetch({ "https://lnkd.in/p/dp-BRCWu": { status: 301, location: POST } });
  const resolved = await resolveLinkedinShortLink("https://lnkd.in/p/dp-BRCWu", fetcher);
  assert.equal(checkLinkedinPostUrl(resolved, "polam-arun-teja-39018440b"), null);
  assert.match(checkLinkedinPostUrl(resolved, "someone-else") ?? "", /not you/);
});

test("a short link to another site is refused", async () => {
  const fetcher = fakeFetch({ "https://lnkd.in/abc": { status: 301, location: "https://example.com/page" } });
  assert.equal(await resolveLinkedinShortLink("https://lnkd.in/abc", fetcher), "");
  const interstitial = fakeFetch({ "https://lnkd.in/abc": { status: 200 } });
  assert.equal(await resolveLinkedinShortLink("https://lnkd.in/abc", interstitial), "");
});

test("when LinkedIn cannot be reached the short link is kept for a reviewer", async () => {
  const link = "https://lnkd.in/p/dp-BRCWu";
  assert.equal(await resolveLinkedinShortLink(link, fakeFetch({ [link]: "down" })), link);
  assert.equal(checkLinkedinPostUrl(link, "polam-arun-teja-39018440b"), null);
});

test("full post links keep working, country subdomains included", () => {
  assert.equal(checkLinkedinPostUrl(POST, "polam-arun-teja-39018440b"), null);
  assert.equal(checkLinkedinPostUrl(POST.replace("www.", "in."), "polam-arun-teja-39018440b"), null);
  assert.equal(checkLinkedinPostUrl("https://www.linkedin.com/feed/update/urn:li:activity:7535342036472958976/", "x-y-z"), null);
  assert.match(checkLinkedinPostUrl("https://example.com/posts/x", "x-y-z") ?? "", /not a LinkedIn post link/);
});
