import { strict as assert } from "node:assert";
import { describe, test } from "node:test";
import { labHref, moduleHref, videoHref } from "../src/data/trust-ops/course";
import { mediaHref } from "../src/lib/trust-ops/media";
import { previewCodeOk } from "../src/lib/trust-ops/preview-link";
import { courseHome, readWhere, whereKey } from "../src/lib/trust-ops/where";

const CODE = "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0";
const env = { CONTENT_INTEGRITY_PREVIEW_CODE: CODE };

describe("the private preview link's code", () => {
  test("opens only with the exact code", () => {
    assert.equal(previewCodeOk(CODE, env), true);
    assert.equal(previewCodeOk(CODE.toUpperCase(), env), false);
    assert.equal(previewCodeOk(CODE.slice(0, -1), env), false);
    assert.equal(previewCodeOk(`${CODE}0`, env), false);
    assert.equal(previewCodeOk("", env), false);
  });

  test("is off when the setting is missing, blank or too short", () => {
    assert.equal(previewCodeOk(CODE, {}), false);
    assert.equal(previewCodeOk("", { CONTENT_INTEGRITY_PREVIEW_CODE: "" }), false);
    assert.equal(previewCodeOk("short-code", { CONTENT_INTEGRITY_PREVIEW_CODE: "short-code" }), false);
  });

  test("ignores spaces around the setting, as pasted into Vercel", () => {
    assert.equal(previewCodeOk(CODE, { CONTENT_INTEGRITY_PREVIEW_CODE: ` ${CODE}\n` }), true);
  });
});

describe("where the course is shown", () => {
  test("a company workspace keeps its addresses", () => {
    const at = { company: "acme" };
    assert.equal(courseHome(at), "/org/acme/learning/content-integrity");
    assert.equal(moduleHref(at, 3), "/org/acme/learning/content-integrity/modules/3");
    assert.equal(videoHref(at, 3), "/org/acme/learning/content-integrity/modules/3/video");
    assert.equal(labHref(at, { slug: "check-2" }), "/org/acme/learning/content-integrity/labs/check-2");
    assert.equal(mediaHref(at, "1-6", "s1.jpg"), "/org/acme/learning/content-integrity/labs/1-6/media/s1.jpg");
    assert.equal(whereKey(at), "acme");
  });

  test("the preview link puts every page under its code", () => {
    const at = { preview: CODE };
    assert.equal(courseHome(at), `/course-preview/${CODE}`);
    assert.equal(moduleHref(at, 1), `/course-preview/${CODE}/modules/1`);
    assert.equal(labHref(at, { slug: "final" }), `/course-preview/${CODE}/labs/final`);
    assert.equal(mediaHref(at, "2-6", "clip.mp4"), `/course-preview/${CODE}/labs/2-6/media/clip.mp4`);
    assert.equal(whereKey(at), "preview");
  });

  test("a server action reads what it was sent, and a bare slug from an older page", () => {
    assert.deepEqual(readWhere({ preview: CODE }), { preview: CODE });
    assert.deepEqual(readWhere({ company: "acme" }), { company: "acme" });
    assert.deepEqual(readWhere("acme"), { company: "acme" });
    for (const bad of [null, undefined, "", 7, {}, { preview: "" }, { company: 3 }, []]) assert.equal(readWhere(bad), null);
  });
});
