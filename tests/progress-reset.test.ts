import assert from "node:assert/strict";
import { test } from "node:test";
import { readResetScope, revokesCertificate } from "../src/lib/company/progress-reset-rules";

const SD = { hasFinal: true, unitIds: ["0-0", "0-1", "1-0"] };
const AI = { hasFinal: false, unitIds: ["1", "2"] };

test("the whole course, on either course", () => {
  assert.deepEqual(readResetScope(SD, { what: "all" }), { what: "all", ids: [] });
  assert.deepEqual(readResetScope(AI, { what: "all", ids: ["9"] }), { what: "all", ids: [] });
});

test("final tries only where there is a final", () => {
  assert.deepEqual(readResetScope(SD, { what: "final" }), { what: "final", ids: [] });
  assert.equal(readResetScope(AI, { what: "final" }), null);
});

test("chosen units must be known and at least one; kept in course order, once each", () => {
  assert.deepEqual(readResetScope(SD, { what: "units", ids: ["1-0", "0-0", "1-0"] }), { what: "units", ids: ["0-0", "1-0"] });
  assert.equal(readResetScope(SD, { what: "units", ids: [] }), null);
  assert.equal(readResetScope(SD, { what: "units", ids: ["0-9"] }), null);
  assert.equal(readResetScope(AI, { what: "units", ids: "1" }), null);
  assert.equal(readResetScope(AI, { what: "units", ids: [1] }), null);
  assert.equal(readResetScope(SD, { what: "everything" }), null);
});

test("only resetting the final takes the certificate back", () => {
  assert.equal(revokesCertificate({ what: "all", ids: [] }), true);
  assert.equal(revokesCertificate({ what: "final", ids: [] }), true);
  assert.equal(revokesCertificate({ what: "units", ids: ["0-0"] }), false);
});
