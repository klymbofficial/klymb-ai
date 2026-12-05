import { strict as assert } from "node:assert";
import { test } from "node:test";
import { certificateIdOf, certificateNameProblem, linkedInAddUrl, newCertificateId, sdCertificateBasis, tidyCertificateName } from "../src/lib/certificate";

test("a new certificate ID is KLY-XXXX-XXXX with no look-alike characters", () => {
  for (let i = 0; i < 200; i++) {
    const id = newCertificateId();
    assert.match(id, /^KLY-[2-9A-HJKMNP-TW-Z]{4}-[2-9A-HJKMNP-TW-Z]{4}$/);
  }
  assert.equal(newCertificateId(() => new Uint8Array(8)), "KLY-2222-2222");
});

test("a typed or pasted ID is read in its stored form", () => {
  assert.equal(certificateIdOf("KLY-7F3K-92QD"), "KLY-7F3K-92QD");
  assert.equal(certificateIdOf("kly 7f3k 92qd"), "KLY-7F3K-92QD");
  assert.equal(certificateIdOf("7F3K92QD"), "KLY-7F3K-92QD");
  assert.equal(certificateIdOf("KLY-7F3K"), null);
  assert.equal(certificateIdOf(42), null);
});

test("the printed name is tidied and checked", () => {
  assert.equal(tidyCertificateName("  Asha   Das "), "Asha Das");
  assert.equal(certificateNameProblem("Asha Das"), null);
  assert.equal(certificateNameProblem("Ánh O’Neil-Rao"), null);
  // English letters only: the PDF can't draw scripts like Devanagari correctly.
  assert.ok(certificateNameProblem("आशा दास"));
  assert.ok(certificateNameProblem("A"));
  assert.ok(certificateNameProblem("Asha 123"));
  assert.ok(certificateNameProblem("https://x.y"));
  assert.ok(certificateNameProblem("A".repeat(81)));
});

test("any try at 70% earns the certificate, dated by the first one, with the best score", () => {
  assert.equal(sdCertificateBasis([]), null);
  assert.equal(sdCertificateBasis([{ attempt: 1, score: 69, at: "2026-12-01T10:00:00.000Z" }]), null);
  const finals = [
    { attempt: 1, score: 40, at: "2026-12-01T10:00:00.000Z" },
    { attempt: 2, score: 50, at: "2026-12-01T11:00:00.000Z" },
    { attempt: 3, score: 60, at: "2026-12-01T12:00:00.000Z" },
    // A practice retake after the three that count still earns it.
    { attempt: 4, score: 75, at: "2026-12-03T09:00:00.000Z" },
    { attempt: 5, score: 90, at: "2026-12-04T09:00:00.000Z" },
  ];
  assert.deepEqual(sdCertificateBasis(finals), { passedAt: "2026-12-03T09:00:00.000Z", score: 90 });
});

test("the LinkedIn link fills in the course, issuer, date, ID and check link", () => {
  const url = new URL(linkedInAddUrl({ courseTitle: "System Design Essentials", issuedAt: "2026-12-05T06:00:00.000Z", id: "KLY-7F3K-92QD", verifyUrl: "https://www.klymb.ai/verify/KLY-7F3K-92QD" }));
  assert.equal(url.origin + url.pathname, "https://www.linkedin.com/profile/add");
  assert.equal(url.searchParams.get("name"), "System Design Essentials");
  assert.equal(url.searchParams.get("organizationName"), "Klymb.ai");
  assert.equal(url.searchParams.get("issueYear"), "2026");
  assert.equal(url.searchParams.get("issueMonth"), "12");
  assert.equal(url.searchParams.get("certId"), "KLY-7F3K-92QD");
  assert.equal(url.searchParams.get("certUrl"), "https://www.klymb.ai/verify/KLY-7F3K-92QD");
});
