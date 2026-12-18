import { strict as assert } from "node:assert";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { mediaSlug, modules, sectionHref } from "../src/app/course-preview/genai-rag/course";

const media = join(process.cwd(), "course-media", "genai-rag");

test("Gen AI course follows the workbook order with independent practice sheets", () => {
  assert.deepEqual(modules.map(unit => unit.id), ["1", "2", "3", "4", "5", "6", "capstone"]);
  const hrefs = new Set<string>();
  for (const { id, sections } of modules) {
    assert.equal(sections[0].slug, "overview");
    assert.equal(sections.at(-1)?.slug, "summary");
    assert.equal(sections.length, id === "6" ? 5 : 7);
    for (const [index, section] of sections.entries()) {
      const href = sectionHref(id, section.slug);
      assert.ok(!hrefs.has(href) && section.blocks.length > 0, href);
      hrefs.add(href);
      if (index === 0 || index === sections.length - 1) continue;
      const no: string = `${id === "capstone" ? "C" : id}.${index}`;
      assert.equal(section.slug, no.toLowerCase().replace(".", "-"));
      const { lab } = section;
      assert.ok(lab && lab.no === no && lab.review && lab.worksheet.length > 0, no);
      assert.ok(lab.worksheet.every(prompt => prompt.trim()), no);
      assert.equal(new Set(lab.worksheet).size, lab.worksheet.length, no);
      if (id !== "capstone") {
        assert.ok(lab.blocks.length && lab.questions?.length === 4, no);
        assert.ok(lab.questions.every(({ q, a }) => q.trim() && a.trim()), no);
      }
    }
  }
  const practice = modules.at(-1)?.sections.at(-1)?.blocks.find(block => block.type === "kc");
  assert.ok(practice?.questions.length === 12 && practice.questions.every(item => item.a), "capstone practice");
});

test("Each recorded section has its own video, poster and ordered captions", () => {
  const videos = new Set(["introduction"]);
  for (const { id, sections } of modules) {
    assert.ok(statSync(join(media, mediaSlug(id, "workbook.pdf"))).size > 0);
    for (const section of sections) {
      const file = mediaSlug(id, section.slug);
      assert.equal(Boolean(section.duration), id !== "6" && id !== "capstone", file);
      if (!section.duration) continue;
      assert.ok(!videos.has(file), file);
      videos.add(file);
    }
  }
  for (const video of videos) {
    const base = join(media, video);
    assert.ok(statSync(base + ".mp4").size > 0 && statSync(base + ".jpg").size > 0, video);
    const captions = readFileSync(base + ".vtt", "utf8");
    assert.ok(captions.startsWith("WEBVTT"), video);
    let previous = "";
    for (const [, start, end] of captions.matchAll(/^([\d:.]+) --> ([\d:.]+)\r?$/gm)) {
      assert.ok(start >= previous && start < end, video);
      previous = end;
    }
    assert.ok(previous, video);
  }
});
