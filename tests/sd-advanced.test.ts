import { strict as assert } from "node:assert";
import { test } from "node:test";
import { ADVANCED_LESSON_COUNT, ADVANCED_MODULES, ADVANCED_SIZE } from "../src/data/system-design/advanced";

test("the advanced outline is the approved curriculum: 7 modules, 48 lessons, none listed twice", () => {
  assert.deepEqual(ADVANCED_MODULES.map((m) => m.lessons.length), [3, 7, 11, 1, 15, 10, 1]);
  assert.equal(ADVANCED_LESSON_COUNT, 48);
  assert.equal(ADVANCED_SIZE, "7 modules · 48 lessons");
  assert.equal(new Set(ADVANCED_MODULES.flatMap((m) => m.lessons)).size, 48);
});
