import { strict as assert } from "node:assert";
import { test } from "node:test";
import { navTourId, placeCard, TOUR_STEPS, tourKey } from "../src/lib/company/tour";

const view = { width: 1280, height: 800 };
const card = { width: 336, height: 200 };

test("the admin tour has eight steps, a welcome and a finish", () => {
  assert.equal(TOUR_STEPS.length, 8);
  assert.equal(TOUR_STEPS[0].target, null);
  assert.equal(TOUR_STEPS[TOUR_STEPS.length - 1].target, null);
  assert.equal(new Set(TOUR_STEPS.map((s) => s.id)).size, TOUR_STEPS.length);
});

test("sidebar targets are named from the link's icon", () => {
  assert.equal(navTourId("learning"), "nav-learning");
  for (const s of TOUR_STEPS.filter((x) => x.target?.startsWith("nav-"))) assert.equal(s.page, null);
});

test("Escape skips and the arrows move", () => {
  assert.equal(tourKey("Escape"), "skip");
  assert.equal(tourKey("ArrowRight"), "next");
  assert.equal(tourKey("ArrowLeft"), "back");
  assert.equal(tourKey("Enter"), null);
});

test("a sidebar link gets the card on its right", () => {
  const p = placeCard({ top: 100, left: 12, width: 216, height: 40 }, card, view);
  assert.equal(p.side, "right");
  assert.equal(p.left, 12 + 216 + 12);
});

test("a button at the right edge gets the card below it, inside the screen", () => {
  const p = placeCard({ top: 40, left: 1100, width: 160, height: 40 }, card, view);
  assert.equal(p.side, "bottom");
  assert.ok(p.left + card.width <= view.width - 12);
});

test("a button near the bottom gets the card above it", () => {
  const p = placeCard({ top: 700, left: 1100, width: 160, height: 40 }, card, view);
  assert.equal(p.side, "top");
  assert.equal(p.top, 700 - 12 - card.height);
});

test("on a phone the card always stays on screen", () => {
  const phone = { width: 375, height: 667 };
  const p = placeCard({ top: 300, left: 20, width: 335, height: 300 }, { width: 351, height: 220 }, phone);
  assert.ok(p.left >= 12 && p.left + 351 <= phone.width - 12 + 0.5);
  assert.ok(p.top >= 12 && p.top + 220 <= phone.height - 12);
});
