import { strict as assert } from "node:assert";
import { test } from "node:test";
import { HACKATHONS } from "../src/data/hackathon";
import { announcementFor } from "../src/data/hackathon/winners";
import { TROPHY } from "../src/lib/hackathon-certificate/art";
import { callName, hackathonCertificateEmail } from "../src/lib/hackathon-certificate/email";
import { PAGE_H, PAGE_W, certificateLayout, nameLines, type Measure } from "../src/lib/hackathon-certificate/layout";
import { qrCode } from "../src/lib/hackathon-certificate/qr";
import { CERTIFICATE_EVENTS, HOLD_ON_ADDRESS, NEXT_ADDRESS, awardLabel, awardsFor, certificateWords, eventDates, nameOnly, type Award, type MarkedEntry } from "../src/lib/hackathon-certificate/wording";

const [vibe, xpectrum] = HACKATHONS;
/** Half an em a letter: near enough to check that things fit. */
const measure: Measure = { width: (t, _f, size, gap) => t.length * size * 0.55 + (t.length - 1) * gap * size, bearing: () => 0 };

test("everyone who submitted gets the participation wording", () => {
  const none: Award = { place: null, problem: null };
  assert.deepEqual(certificateWords(vibe, none), { banner: "OF PARTICIPATION", reason: "for taking part in the", event: "Klymb Vibe Code Hackathon", dates: "18–20 Dec 2026", year: "26" });
  assert.equal(certificateWords(xpectrum, none).event, "Klymb × Xpectrum Workflow Hackathon");
  assert.equal(awardLabel(none), "Participation");
});

test("a winner's certificate says their place, and on Vibe Code the problem they won it in", () => {
  const second = certificateWords(vibe, { place: 2, problem: "Context War" });
  assert.equal(second.banner, "SECOND PLACE");
  assert.equal(second.reason, "for taking second place in Context War at the");
  const first = certificateWords(xpectrum, { place: 1, problem: null });
  assert.equal(first.banner, "FIRST PLACE");
  assert.equal(first.reason, "for taking first place in the");
  assert.equal(awardLabel({ place: 3, problem: "The Crisis Manager" }), "Third place, The Crisis Manager");
});

test("event dates are on India time", () => {
  assert.equal(eventDates("2026-12-18T14:30:00Z", "2026-12-20T15:15:00Z"), "18–20 Dec 2026");
  assert.equal(eventDates("2026-09-29T20:00:00Z", "2026-10-02T10:00:00Z"), "30 Sep – 2 Oct 2026");
  assert.equal(eventDates("2026-12-31T10:00:00Z", "2027-01-02T10:00:00Z"), "31 Dec 2026 – 2 Jan 2027");
});

const entry = (teamId: string, briefId: string, total: number, more: Partial<MarkedEntry> = {}): MarkedEntry => ({ teamId, code: teamId.toUpperCase(), briefId, total, marked: true, place: null, ...more });
const title = (id: string) => vibe.briefs.find((b) => b.id === id)?.title ?? id;

test("Vibe Code: the best three of each problem win; Klymb's own test team gets nothing and takes no place", () => {
  const awards = awardsFor([
    entry("a", "context-war", 90), entry("test", "context-war", 99), entry("b", "context-war", 80), entry("c", "context-war", 70), entry("d", "context-war", 60),
    entry("e", "crisis-manager", 40), entry("f", "crisis-manager", 0, { marked: false }),
  ], "problem", title, ["TEST"]);
  assert.deepEqual(awards.get("a"), { place: 1, problem: "Context War" });
  assert.deepEqual(awards.get("b"), { place: 2, problem: "Context War" });
  assert.deepEqual(awards.get("c"), { place: 3, problem: "Context War" });
  assert.deepEqual(awards.get("d"), { place: null, problem: null });
  assert.deepEqual(awards.get("e"), { place: 1, problem: "The Crisis Manager" });
  assert.deepEqual(awards.get("f"), { place: null, problem: null }, "an entry nothing has marked holds no place");
  assert.equal(awards.has("test"), false);
});

test("Xpectrum: the published places win, whatever the totals", () => {
  const awards = awardsFor([entry("a", "opportunity-radar", 50, { place: 1 }), entry("b", "opportunity-radar", 90), entry("c", "x", 10, { place: 3 }), entry("d", "x", 10, { place: 4 })], "event", title);
  assert.deepEqual([...awards.values()].map((a) => a.place), [1, null, 3, null]);
  assert.ok([...awards.values()].every((a) => a.problem === null));
});

test("every hackathon has its version: black for Vibe Code, white for Xpectrum", () => {
  for (const h of HACKATHONS) assert.ok(CERTIFICATE_EVENTS[h.eventId], h.eventId);
  assert.equal(CERTIFICATE_EVENTS[vibe.eventId].look, "night");
  assert.equal(CERTIFICATE_EVENTS[xpectrum.eventId].look, "paper");
  assert.deepEqual(announcementFor(vibe.eventId)?.notCounted, ["KTESTY"]);
});

const PAGE = "https://www.klymb.ai/hackathons/certificate/KLY-7F3K-92QD";

/** Reads a QR code back the way a phone does: the mask's number, the data under it, then the letters. */
function readQr(grid: boolean[][]): string {
  const size = grid.length, version = (size - 17) / 4;
  const flips = [(x: number, y: number) => (x + y) % 2, (_: number, y: number) => y % 2, (x: number) => x % 3, (x: number, y: number) => (x + y) % 3, (x: number, y: number) => ((x / 3 | 0) + (y / 2 | 0)) % 2,
    (x: number, y: number) => (x * y) % 2 + (x * y) % 3, (x: number, y: number) => ((x * y) % 2 + (x * y) % 3) % 2, (x: number, y: number) => ((x + y) % 2 + (x * y) % 3) % 2];
  // The level (two bits, 00 for M) and mask (three) lead the format line, which is turned over with 101010000010010.
  const format = [0, 1, 2, 3, 4].map((x) => Number(grid[8][x])).join(""), lead = parseInt(format, 2) ^ 0b10101;
  assert.equal(lead >> 3, 0, "level M");
  const taken = (x: number, y: number) => (x < 9 && y < 9) || (x > size - 9 && y < 9) || (x < 9 && y > size - 9) || x === 6 || y === 6 || (version > 1 && Math.abs(x - size + 7) < 3 && Math.abs(y - size + 7) < 3);
  let bits = "", up = true;
  for (const right of Array.from({ length: (size - 1) / 2 }, (_, i) => size - 1 - 2 * i).map((x) => (x < 7 ? x - 1 : x))) {
    for (let i = 0; i < size; i++) for (const x of [right, right - 1]) {
      const y = up ? size - 1 - i : i;
      if (!taken(x, y)) bits += Number(grid[y][x] !== (flips[lead & 7](x, y) === 0));
    }
    up = !up;
  }
  const all = bits.match(/.{8}/g)!.map((b) => parseInt(b, 2));
  const [blocks, each] = [[1, 16], [1, 28], [1, 44], [2, 32], [2, 43], [4, 27]][version - 1];
  const data = Array.from({ length: blocks }, (_, b) => Array.from({ length: each }, (_, i) => all[i * blocks + b])).flat();
  const stream = data.map((v) => v.toString(2).padStart(8, "0")).join("");
  assert.equal(stream.slice(0, 4), "0100", "byte mode");
  const length = parseInt(stream.slice(4, 12), 2);
  return Buffer.from(stream.slice(12, 12 + length * 8).match(/.{8}/g)!.map((b) => parseInt(b, 2))).toString();
}

test("the QR code holds the address it is given, at every size it can be", () => {
  for (const text of ["K", "klymb.ai", "https://www.klymb.ai/hackathons", `${"https://www.klymb.ai/hackathons"}/klymb-vibe-code`, PAGE, "a".repeat(84), "b".repeat(106)]) assert.equal(readQr(qrCode(text)), text);
  assert.equal(qrCode(PAGE).length, 33);
  assert.throws(() => qrCode("a".repeat(107)));
});

test("the QR code opens that certificate's own page, large enough and with room round it", () => {
  for (const h of HACKATHONS) {
    const { look } = CERTIFICATE_EVENTS[h.eventId];
    const { items, links } = certificateLayout({ look, name: "Asha Rao", id: "KLY-7F3K-92QD", words: certificateWords(h, { place: null, problem: null }), link: PAGE, measure });
    const cells = qrCode(PAGE).map((row, y) => row.map((on, x) => (on && !row[x - 1] ? `M${x} ${y}h` : "")).join("")).join("");
    const code = items.find((i) => i.kind === "shape" && i.d.replace(/(h\d+)v1h-\d+Z/g, "h") === cells);
    assert.ok(code?.kind === "shape", "the code is drawn");
    assert.ok(code.scale >= 2.5, "each module is at least 0.66 mm on paper");
    const edge = 33 * code.scale, quiet = 4 * code.scale;
    assert.ok(code.x - quiet >= (look === "night" ? 1000 : 0) && code.x + edge + quiet <= PAGE_W);
    // Nothing else is printed in the empty space it needs.
    for (const t of items.flatMap((i) => (i.kind === "text" ? [i] : []))) {
      const w = measure.width(t.text, t.font, t.size, t.gap);
      assert.ok(t.x + w <= code.x - quiet || t.x >= code.x + edge + quiet || t.y <= code.y - quiet || t.y - t.size * 0.72 >= code.y + edge + quiet, t.text);
    }
    assert.ok(links.some((l) => l.to === "certificate" && l.x <= code.x && l.x + l.w >= code.x + edge && l.y <= code.y && l.y + l.h >= code.y + edge), "in the PDF, a click there opens it too");
  }
});

test("a name is as large as it can be, and never wider than its space", () => {
  assert.deepEqual(nameLines("Asha Rao", 64, 577, measure), { size: 64, lines: ["Asha Rao"] });
  for (const name of ["Om", "Venkata Satya Sai Krishna Reddy", "Thiruvenkatasubramanian", "A".repeat(80), `${"Ab ".repeat(26)}Cd`]) {
    const { size, lines } = nameLines(name, 64, 577, measure);
    assert.equal(lines.join(" "), name);
    assert.ok(lines.length <= 2);
    for (const l of lines) assert.ok(measure.width(l, "name", size, -0.064) <= 577.01, `${name}: ${l}`);
  }
  assert.deepEqual(nameLines("Venkata Satya Sai Krishna Reddy", 64, 577, measure).lines, ["Venkata Satya", "Sai Krishna Reddy"]);
});

test("every certificate names Xpectrum as the sponsor, once, and stays on the page", () => {
  assert.equal(TROPHY.length, 103);
  for (const h of HACKATHONS) {
    for (const award of [{ place: null, problem: null }, { place: 1, problem: h.briefs[0].title }] as Award[]) {
      const { look } = CERTIFICATE_EVENTS[h.eventId];
      const { items, links } = certificateLayout({ look, name: "Asha Rao", id: "KLY-7F3K-92QD", words: certificateWords(h, award), link: PAGE, measure });
      const texts = items.flatMap((i) => (i.kind === "text" ? [i] : []));
      const said = texts.map((t) => t.text);
      assert.equal(said.filter((t) => t === "Xpectrum AI").length, 1);
      assert.ok(said.includes("SPONSORED") && said.includes("Asha Rao") && said.includes("KLY-7F3K-92QD") && said.includes(h.name));
      for (const t of texts) {
        const w = measure.width(t.text, t.font, t.size, t.gap);
        assert.ok(t.x > 0 && t.y > 0 && t.y < PAGE_H && t.x + w < PAGE_W, t.text);
      }
      assert.deepEqual(links.map((l) => l.to).sort(), ["certificate", "hold-on"]);
      // Hold On's address, with its arrow just after it, and a click anywhere on it opens the page. It ends on the next hackathon, so that isn't printed too.
      const address = texts.find((t) => t.text === HOLD_ON_ADDRESS);
      assert.ok(address && said.includes("RELIVE THE 48 HOURS") && !said.includes(NEXT_ADDRESS));
      const end = address.x + measure.width(address.text, address.font, address.size, address.gap), link = links.find((l) => l.to === "hold-on")!;
      assert.ok(link.x <= address.x && link.x + link.w > end && link.x + link.w < end + 20);
    }
  }
});

const NEXT = { name: "Next Hackathon", url: "https://www.klymb.ai/next?utm_source=certificate-email&utm_medium=email#register" };
const emailFor = (h: (typeof HACKATHONS)[number], award: Award, name = "Asha Rao", next: typeof NEXT | null = NEXT) => hackathonCertificateEmail({
  certificate: { look: CERTIFICATE_EVENTS[h.eventId].look, name, id: "KLY-7F3K-92QD", words: certificateWords(h, award), link: PAGE }, award,
  url: PAGE, pictureUrl: `${PAGE}/picture?for=email&v=2`, verifyUrl: "https://www.klymb.ai/verify/KLY-7F3K-92QD", siteUrl: "https://www.klymb.ai", supportEmail: "help@example.test", next,
});

test("the email says what the certificate is for, links to it, and names the sponsor", () => {
  const winner = emailFor(vibe, { place: 2, problem: "Context War" });
  assert.equal(winner.subject, "Second place: your Klymb Vibe Code Hackathon certificate");
  assert.ok(winner.text.startsWith("Congratulations, Asha.\n\nYou took second place in Context War at the Klymb Vibe Code Hackathon."));
  assert.ok(emailFor(xpectrum, { place: 1, problem: null }).text.includes("You took first place in the Klymb × Xpectrum Workflow Hackathon."));
  const participant = emailFor(xpectrum, { place: null, problem: null });
  assert.equal(participant.subject, "Your Klymb × Xpectrum Workflow Hackathon certificate");
  assert.ok(participant.text.startsWith("Asha, your certificate is ready.\n\nThank you for taking part in the Klymb × Xpectrum Workflow Hackathon"));
  for (const mail of [winner, participant]) {
    for (const body of [mail.text, mail.html.replaceAll("&nbsp;", " ")]) {
      for (const part of ["Sponsored by Xpectrum AI", "18–20 Dec 2026", PAGE, "https://www.klymb.ai/verify/KLY-7F3K-92QD".slice(12), "help@example.test"]) assert.ok(body.includes(part), part);
    }
  }
});

test("the email invites them to the next hackathon while it is open, a winner in other words", () => {
  const none: Award = { place: null, problem: null };
  const participant = emailFor(vibe, none), winner = emailFor(vibe, { place: 1, problem: "Context War" });
  for (const mail of [participant, winner]) {
    assert.ok(mail.text.includes(`Next Hackathon is open for registration.`) && mail.text.includes(`Register: ${NEXT.url}`));
    assert.ok(mail.html.includes("Next Hackathon is open for registration.") && mail.html.includes(NEXT.url.replace("&", "&#38;")));
    // Their certificate comes first.
    assert.ok(mail.html.indexOf(">Get your certificate<") < mail.html.indexOf(">Register now<"));
  }
  assert.ok(participant.text.includes("You can be the next winner.") && !winner.text.includes("You can be the next winner."));
  for (const body of Object.values(emailFor(vibe, none, "Asha Rao", null))) assert.ok(!/next winner|Register now|open for registration|NEXT HACKATHON/.test(body));
});

test("the email shows a name as text, never as markup", () => {
  const { html } = emailFor(vibe, { place: null, problem: null }, '<b>Asha</b> "Rao"');
  assert.ok(!html.includes("<b>Asha") && html.includes("&#60;b&#62;Asha"));
  assert.ok(html.includes("picture?for=email&#38;v=2"));
});

test("a person is greeted by their first name, not an initial", () => {
  for (const [name, called] of [["Asha Rao", "Asha"], ["K Asha Rao", "Asha"], ["K. Rao", "Rao"], ["A", "A"]]) assert.equal(callName(name), called);
});

test("a handle or roll number typed into a name is left out of the suggested one", () => {
  for (const [typed, name] of [["Asha Rao (asha99)", "Asha Rao"], ["[07] Asha", "Asha"], ["Asha 0042", "Asha"], ["J. D'Souza-Rao", "J. D'Souza-Rao"], ["12345", ""]]) assert.equal(nameOnly(typed), name);
});
