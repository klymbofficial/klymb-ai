import { strict as assert } from "node:assert";
import { test } from "node:test";
import { GRANT_ONLY_COURSES } from "../src/data/company-courses";
import { UPSKILL_COURSES, displayOf, everyDisplay, parseDisplay, readDisplay, unbuiltSoon } from "../src/lib/company/course-display";
import { LEARNING_PATHS, pathForTeam, visibleSteps } from "../src/lib/company/learning-paths";
import { VEE_COMPANY, VEE_TEAMS } from "../src/lib/dev-login";

const known = new Set(UPSKILL_COURSES.map((c) => c.slug));

test("every path names real courses, each once", () => {
  for (const p of LEARNING_PATHS) {
    assert.ok(p.courses.length > 0, p.slug);
    assert.equal(new Set(p.courses).size, p.courses.length, p.slug);
    for (const c of p.courses) assert.ok(known.has(c), `${p.slug}: ${c}`);
  }
});

test("no team name leads to two paths", () => {
  const seen = new Map<string, string>();
  for (const p of LEARNING_PATHS) for (const t of p.teams) {
    const k = t.toLowerCase();
    assert.ok(!seen.has(k) || seen.get(k) === p.slug, t);
    seen.set(k, p.slug);
  }
});

test("a team's path is found by name, ignoring case, spacing and & vs and", () => {
  assert.equal(pathForTeam("Medical Coding")?.slug, "medical-coding");
  assert.equal(pathForTeam("  medical   coding ")?.slug, "medical-coding");
  assert.equal(pathForTeam("Billing and AR")?.slug, "billing-ar");
  assert.equal(pathForTeam("A/R")?.slug, "billing-ar");
  assert.equal(pathForTeam("Engineering"), null);
  assert.equal(pathForTeam(null), null);
  for (const t of VEE_TEAMS) assert.ok(pathForTeam(t), t);
});

test("a path drops the courses a company can't see, keeping the order", () => {
  const p = pathForTeam("Quality & Compliance")!;
  assert.deepEqual(visibleSteps(p, () => true), [...p.courses]);
  assert.deepEqual(visibleSteps(p, (s) => s !== p.courses[1]), [p.courses[0], p.courses[2]]);
});

test("the healthcare courses, AI Content Integrity and Gen AI are hidden until an admin shows them", () => {
  assert.equal(GRANT_ONLY_COURSES.length, 6);
  assert.ok(GRANT_ONLY_COURSES.includes("genai-rag"));
  assert.ok(GRANT_ONLY_COURSES.includes("agentic-ai-engineering"));
  for (const slug of GRANT_ONLY_COURSES) {
    assert.ok(known.has(slug), slug);
    assert.equal(displayOf({}, slug), "hide");
    assert.equal(displayOf(readDisplay({ [slug]: "show" }), slug), "show");
    assert.equal(unbuiltSoon()[slug], "hide");
  }
  // Show is stored for them, and Hide (their default) isn't.
  const r = parseDisplay({ [GRANT_ONLY_COURSES[0]]: "show", [GRANT_ONLY_COURSES[1]]: "hide", "ai-literacy": "show" });
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(r.value, { [GRANT_ONLY_COURSES[0]]: "show" });
  // Other courses still show by default, and a stored "show" for them is dropped as their default.
  assert.equal(displayOf({}, "ai-literacy"), "show");
  assert.deepEqual(readDisplay({ "ai-literacy": "show" }), {});
  assert.equal(everyDisplay({})[GRANT_ONLY_COURSES[0]], "hide");
});

test("Vee Healthtek's demo company is shown all three healthcare courses", () => {
  const map = readDisplay(VEE_COMPANY.courses);
  for (const slug of ["ai-medical-coding-billing", "ai-rcm-claims", "ai-healthcare-analytics"]) assert.equal(displayOf(map, slug), "show");
  assert.equal(displayOf(map, "content-integrity"), "hide");
  assert.equal(displayOf(map, "genai-rag"), "hide");
});
