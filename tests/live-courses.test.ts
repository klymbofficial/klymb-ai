import { strict as assert } from "node:assert";
import { test } from "node:test";
import { cardButton } from "../src/components/catalog/card-button";
import { isListed, libraryCourses, listedCourses, LIVE_COURSES, roadmapCourses } from "../src/data/course-cards";

test("every live course is a real library course, so a typo can't hide one", () => {
  for (const slug of LIVE_COURSES) assert.ok(libraryCourses.some((c) => c.slug === slug), `${slug} is in the library`);
});

test("outside development the library lists only the live courses", () => {
  assert.notEqual(process.env.NODE_ENV, "development");
  assert.deepEqual(listedCourses.map((c) => c.slug), libraryCourses.filter((c) => LIVE_COURSES.includes(c.slug)).map((c) => c.slug));
  assert.ok(listedCourses.some((c) => c.slug === "system-design"), "System Design is live");
  assert.ok(listedCourses.some((c) => c.slug === "claude"), "the Claude Challenge is taking enrolments");
  assert.equal(isListed("ai-cohort"), false);
  assert.equal(isListed("dsa-arrays"), false);
});

test("in development every course is listed, so unfinished ones can be checked locally", () => {
  const was = process.env.NODE_ENV;
  Object.assign(process.env, { NODE_ENV: "development" });
  try {
    for (const c of libraryCourses) assert.equal(isListed(c.slug), true, c.slug);
    assert.equal(isListed("dsa-arrays"), true);
  } finally {
    Object.assign(process.env, { NODE_ENV: was });
    if (was === undefined) delete (process.env as Record<string, string | undefined>).NODE_ENV;
  }
});

test("a card's button promises only what the course's page can do", () => {
  const run = { start: "2027-01-05", end: "2027-01-14" };
  const rows: [string, Parameters<typeof cardButton>[0], string][] = [
    ["open, with a page", { open: true, href: "/courses/x" }, "Enroll"],
    ["on the roadmap: its page only takes a reminder", { open: true, href: "/courses/x", run }, "Remind me"],
    ["open, no page yet", { open: true, href: null }, "Coming soon"],
    ["not available", { open: false, href: "/courses/x" }, "How to ask about this"],
  ];
  for (const [what, course, says] of rows) assert.equal(cardButton(course), says, what);
});

test("no roadmap course the library lists offers to enrol", () => {
  const listed = listedCourses.filter((c) => roadmapCourses.some((r) => r.slug === c.slug));
  assert.ok(listed.length > 0, "roadmap courses are listed");
  for (const c of listed) assert.equal(cardButton(c), "Remind me", c.slug);
});
