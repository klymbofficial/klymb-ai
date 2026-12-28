import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { CONSENT_COOKIE, CONSENT_VERSION, type ConsentChoice } from "@/lib/consent";
import { META_PIXEL_ID, metaJoinLead, metaWebinarLead } from "@/lib/meta-pixel";

/** A browser with just enough in it for the pixel: a cookie, a head, and a window. */
function browser(choice: ConsentChoice | null) {
  const scripts: string[] = [];
  const cookie = choice ? `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify({ choice, version: CONSENT_VERSION }))}` : "";
  const win: { fbq?: { queue: unknown[][] } } = {};
  Object.assign(globalThis, { window: win, document: { cookie, createElement: () => ({}), head: { appendChild: (s: { src: string }) => scripts.push(s.src) } } });
  return { scripts, sent: () => win.fbq?.queue ?? [] };
}

afterEach(() => { Reflect.deleteProperty(globalThis, "window"); Reflect.deleteProperty(globalThis, "document"); });

const SLUG = "claude-global-2026-12-26";

test("a saved seat or waitlist place reaches Meta as a Lead once the visitor has tapped OK", () => {
  for (const state of ["confirmed", "waiting"]) {
    const b = browser("all");
    metaWebinarLead(state, SLUG);
    assert.deepEqual(b.sent(), [["init", META_PIXEL_ID], ["track", "Lead", { content_name: SLUG }]]);
    assert.deepEqual(b.scripts, ["https://connect.facebook.net/en_US/fbevents.js"]);
  }
});

test("a cancelled seat and the answer bots get are not Leads", () => {
  for (const state of ["cancelled", undefined]) {
    const b = browser("all");
    metaWebinarLead(state, SLUG);
    assert.deepEqual(b.sent(), []);
  }
});

test("nothing loads or is sent without an OK", () => {
  for (const choice of ["necessary", null] as const) {
    const b = browser(choice);
    metaWebinarLead("confirmed", SLUG);
    assert.deepEqual(b.sent(), []);
    assert.deepEqual(b.scripts, []);
  }
});

test("a saved join form is a Lead, with only the course name; an unsaved one is not", () => {
  const b = browser("all");
  metaJoinLead(true);
  assert.deepEqual(b.sent(), [["init", META_PIXEL_ID], ["track", "Lead", { content_name: "System Design" }]]);
  for (const saved of [false, undefined]) {
    const none = browser("all");
    metaJoinLead(saved);
    assert.deepEqual(none.sent(), []);
  }
  const refused = browser("necessary");
  metaJoinLead(true);
  assert.deepEqual(refused.sent(), []);
});
