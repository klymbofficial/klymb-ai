import { strict as assert } from "node:assert";
import { test } from "node:test";
import { GRANT_ONLY_COURSES } from "../src/data/company-courses";
import { BUILT_COURSES, UPSKILL_COURSES, allShown, displayOf, parseDisplay, readDisplay, unbuiltSoon } from "../src/lib/company/course-display";

test("nothing stored: every course shows but the grant-only ones", () => {
  const map = readDisplay({});
  for (const c of UPSKILL_COURSES) assert.equal(displayOf(map, c.slug), GRANT_ONLY_COURSES.includes(c.slug) ? "hide" : "show");
  assert.deepEqual(readDisplay(null), {});
  assert.deepEqual(readDisplay([]), {});
});

test("reading drops unknown courses and values", () => {
  assert.deepEqual(readDisplay({ "system-design": "hide", "no-such-course": "hide", "ai-literacy": "maybe", claude: "soon" }), { "system-design": "hide", claude: "soon" });
});

test("saving keeps only soon and hide", () => {
  const r = parseDisplay({ "system-design": "show", "ai-literacy": "soon", claude: "hide" });
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(r.value, { "ai-literacy": "soon", claude: "hide" });
});

test("saving refuses unknown courses and values", () => {
  assert.equal(parseDisplay({ "no-such-course": "hide" }).ok, false);
  assert.equal(parseDisplay({ claude: "maybe" }).ok, false);
  assert.equal(parseDisplay("claude").ok, false);
});

test("shortcuts: all shown, or built shown and the rest coming soon", () => {
  assert.ok(Object.values(allShown()).every((d) => d === "show"));
  const soon = unbuiltSoon();
  for (const c of UPSKILL_COURSES) assert.equal(soon[c.slug], BUILT_COURSES.includes(c.slug) ? "show" : GRANT_ONLY_COURSES.includes(c.slug) ? "hide" : "soon");
  assert.equal(soon["ai-literacy"], "soon");
  assert.equal(soon["system-design"], "show");
});
