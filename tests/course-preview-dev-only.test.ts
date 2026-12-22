import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const root = "src/app/course-preview";
const pages = ["genai-rag", "agentic-ai"].flatMap((c) =>
  (readdirSync(join(root, c), { recursive: true }) as string[]).filter((f) => f.endsWith("page.tsx")).map((f) => join(root, c, f)));

test("every local-only course preview page refuses by itself, before it reads a lesson", () => {
  assert.equal(pages.length, 8);
  for (const file of pages) {
    const code = readFileSync(file, "utf8");
    // The check is the first line of whichever function reads the content.
    assert.match(code, /function (CoursePreview|PreviewActivity|findModule|findLesson)\([^)]*\)[^{\n]* \{\n {2}devOnly\(\);/, file);
  }
});
