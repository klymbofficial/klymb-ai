import assert from "node:assert/strict";
import test from "node:test";
import { COMPANY_COURSES } from "../src/data/company-courses";
import { outlineOf } from "../src/data/company-outlines";
import { UNTRACKED, previewHref } from "../src/lib/company/course-display";

test("every company-only course has an outline to open", () => {
  for (const c of COMPANY_COURSES) {
    const o = outlineOf(c.slug);
    assert.ok(o, `${c.slug} has no outline`);
    assert.ok(o.modules.length >= 5 && o.modules.every((m) => m.lessons.length > 0), c.slug);
  }
});

test("every course shown on Upskill opens something", () => {
  for (const c of UNTRACKED) {
    const href = previewHref(c, "acme");
    // A link into the workspace needs an outline behind it, or it is a 404.
    if (href.startsWith("/org/")) assert.ok(outlineOf(c.slug), c.slug);
    else assert.equal(href, c.href);
  }
  assert.equal(previewHref(COMPANY_COURSES[0], "acme"), `/org/acme/learning/${COMPANY_COURSES[0].slug}`);
});
