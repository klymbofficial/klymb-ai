import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { libraryCourses } from "../src/data/course-cards";
import { allTracks } from "../src/data/tracks";
import { shareCard, shareCardSlugs, shareTags } from "../src/lib/share-card";

const check = (dir: string) => spawnSync("node", ["scripts/check-share-cards.mjs", dir], { encoding: "utf8" });

test("every course and track has its own share card", () => {
  for (const { slug, name } of [...libraryCourses, ...allTracks]) {
    assert.ok(shareCardSlugs().includes(slug), slug);
    assert.ok(shareCard(slug)?.name, slug);
    const tags = JSON.stringify(shareTags(slug, { title: name, description: "About it" }));
    assert.ok(tags.includes(`/share-card/${slug}`), slug);
    assert.doesNotMatch(tags, /job-ready in 30 days/i);
  }
  assert.throws(() => shareTags("no-such-course", { title: "x", description: "x" }));
});

test("every course page uses it, and the build stops when one does not", () => {
  const ok = check(".");
  assert.equal(ok.status, 0, ok.stderr);
  const dir = mkdtempSync(join(tmpdir(), "share-"));
  try {
    cpSync("src/app", join(dir, "src/app"), { recursive: true });
    const page = join(dir, "src/app/(course)/learn/system-design/page.tsx");
    writeFileSync(page, readFileSync(page, "utf8").replace(/^.*\.\.\.shareTags\(.*$/m, ""));
    const out = check(dir);
    assert.equal(out.status, 1);
    assert.match(out.stderr, /learn\/system-design\/page\.tsx/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  for (const file of ["package.json", "scripts/vercel-build.sh"]) assert.match(readFileSync(file, "utf8"), /node scripts\/check-share-cards\.mjs/);
});
