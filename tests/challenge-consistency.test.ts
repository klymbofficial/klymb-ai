import assert from "node:assert/strict";
import { test } from "node:test";
import { challengeContent } from "../src/data/challenges";
import { challenges } from "../src/data/tracks";
import { libraryCourses } from "../src/data/course-cards";
import { PAGE as workshop } from "../src/data/workshop";
import { products } from "../src/data/products";
import { WEBINAR } from "../src/lib/webinar";
import { CLAUDE_DAYS } from "../src/components/challenge/claude-days";
import { CLAUDE_READY_DAYS, challengeDuration } from "../src/data/challenge-settings";

test("Claude's catalog and curriculum agree on the promised 30 days", () => {
  const track = challenges.find((c) => c.slug === "claude")!;
  const card = libraryCourses.find((c) => c.slug === "claude")!;
  assert.equal(challengeContent.claude.days.length, 30);
  assert.equal(track.becomes, "30-day challenge");
  assert.equal(card.kind, track.becomes);
  assert.equal(card.card?.lessons, 30);
  assert.match(workshop.footer, /30 days/);
  const bootcampAgenda = WEBINAR.agenda.find(([title]) => title.includes("Bootcamp"));
  assert.ok(bootcampAgenda);
  assert.match(bootcampAgenda[1], /30-day bootcamp/);
  assert.equal(CLAUDE_DAYS.length, CLAUDE_READY_DAYS, "landing page and curriculum must expose the same number of ready days");
});

test("an unknown challenge cannot silently inherit a default duration", () => {
  assert.throws(() => challengeDuration("unknown"), /Unknown challenge/);
  assert.throws(() => challengeDuration("toString"), /Unknown challenge/);
});

test("the product menu does not advertise every challenge as 60 days", () => {
  const product = products.find((p) => p.href === "/challenges");
  assert.ok(product);
  assert.doesNotMatch(product.name, /60|sixty/i);
});

test("other challenges keep their 60-day curricula and labels", () => {
  for (const c of challenges.filter((c) => c.slug !== "claude")) {
    assert.equal(challengeContent[c.slug as keyof typeof challengeContent].days.length, 60);
    assert.equal(c.becomes, "60-day challenge");
  }
});
