import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { challengeLink, linkTag } from "../src/lib/challenge-link";
import { enrolLearner, type EnrolmentClient } from "../src/lib/learner/enrolment";
import { challengeSource, isMetaAd, isTestLink, SHARE_LINKS } from "../src/lib/lead-sources";

test("the address says which link was opened", () => {
  for (const [search, tag] of [
    ["", ""], ["?signin=failed", ""], ["?from=ig", "ig"], ["?from=College%20VIT!", "college-vit"],
    ["?utm_source=webinar&utm_campaign=claude-global&utm_medium=email", "webinar-claude-global"],
    ["?utm_source=ig&utm_campaign=ig", "ig"], ["?utm_source=linkedin", "linkedin"],
    ["?utm_source=meta&utm_medium=paid&utm_campaign=bootcamp", "meta-bootcamp"],
    ["?utm_source=meta&utm_medium=paid&utm_id=120257837134200583&utm_campaign=x", "meta-120257837134200583"],
  ]) assert.equal(challengeLink(search), tag, search);
  assert.equal(isMetaAd("meta-bootcamp"), true);
});

test("whatever a browser sends is short and plain, or nothing", () => {
  assert.equal(linkTag("<script>alert(1)</script>"), "script-alert-1-script");
  assert.ok(linkTag("a".repeat(500)).length <= 60);
  for (const bad of [undefined, null, 7, {}, ["ig"], "  ", "---"]) assert.equal(linkTag(bad), "");
});

test("the link is written with a new place, and never changes one they already have", async () => {
  const inserts: Record<string, unknown>[] = [];
  const client = (has: boolean): EnrolmentClient => ({
    findLearner: async () => (has ? { id: "1" } : null), findProfileLinks: async () => null, findPlatformUserId: async () => null,
    insertLearner: async (v) => { inserts.push(v); return { error: null }; },
  });
  const input = { email: "a@x.test", name: "A", track: "claude", cohortStart: "2026-12-30" };
  await enrolLearner(client(false), { ...input, sourceLink: "ig" });
  await enrolLearner(client(false), { ...input, sourceLink: "" });
  await enrolLearner(client(false), input);
  await enrolLearner(client(true), { ...input, sourceLink: "linkedin" });
  assert.deepEqual(inserts.map((i) => ("source_link" in i ? i.source_link : "left out")), ["ig", "", "left out"]);
});

test("the trail tells a plain link from one that was never kept", () => {
  const of = (tag: string | null) => challengeSource("claude", "Claude bootcamp", tag);
  assert.equal(of(null).name, "Claude bootcamp, link not saved");
  assert.equal(of("").name, "Claude bootcamp, link not marked");
  assert.deepEqual([of("ig").name, of("ig").kind, of("ig").url], ["Instagram · Claude bootcamp", "Socials", "/challenges/claude?from=ig"]);
  assert.equal(of("meta-bootcamp").kind, "Meta ad");
  assert.equal(isTestLink(of("test").key), true);
  assert.ok(SHARE_LINKS.some((s) => s.course === "Claude bootcamp" && s.links.some((l) => l.path === "/challenges/claude?from=ig")));
});

test("the link is kept with the press, never put in the address Google returns to", () => {
  const src = readFileSync(new URL("../src/components/challenge/ChallengeEnroll.tsx", import.meta.url), "utf8");
  assert.match(src, /startChallenge\(slug, linkOf\(\)\)/);
  assert.match(src, /await signInToEnroll\(slug\);/);
});
