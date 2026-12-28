import { ARROW, CHEVRON, KLYMB_AI, KLYMB_K, KLYMB_WORD, PIXELS, STAR, TROPHY, TROPHY_DOT, TROPHY_K, XPECTRUM_MARK } from "./art";
import { qrCode } from "./qr";
import { HOLD_ON_ADDRESS, type HackathonCertificate } from "./wording";

/**
 * The hackathon certificate, laid out like an event ticket (the user's own
 * design, 28 Dec): "night" is the black one with a tear-off stub, "paper" the
 * white one. Scanning either opens its certificate's page: a QR code stands
 * where the design had a barcode. Both the on-screen picture and the
 * PDF are drawn from this one list of shapes (draw.ts), so they can't drift
 * apart. Pure: the caller measures text.
 */

/** A4 landscape at 96 dots an inch. Every position here is in these units, from the top left. */
export const PAGE_W = 1123;
export const PAGE_H = 794;

export type FontKey = "regular" | "bold" | "name" | "mono" | "monoBold";

export type Item =
  | { kind: "shape"; d: string; fill: string; x: number; y: number; scale: number; turn: number }
  /** Round dots on a grid from (x, y), gathered by size: `r` and `at` are in steps of the grid. */
  | { kind: "dots"; fill: string; x: number; y: number; step: number; groups: { r: number; at: [number, number][] }[] }
  /** One line of text from its pen position. `gap` is the letter spacing in ems. */
  | { kind: "text"; text: string; font: FontKey; size: number; gap: number; x: number; y: number; fill: string };

export interface Link { x: number; y: number; w: number; h: number; to: "hold-on" | "certificate" }

export interface Measure {
  /** The width of a line of text, without the space after its last letter. */
  width: (text: string, font: FontKey, size: number, gap: number) => number;
  /** The empty space a line starts with, before its first letter's ink. */
  bearing: (text: string, font: FontKey, size: number) => number;
}

const NIGHT = {
  page: "#111111", ink: "#f4f5f1", accent: "#fb4828", reason: "#cfcfcb", label: "#c2c2be", rule: "#5a5a59", tick: "#d8d8d5",
  word: "#ffffff", ai: "#f0868b", logo: [53.4, 69.3], sponsor: [660.9, 78.5], mark: [743.5, 67.3], partner: [798.4, 91],
  left: 52.8, line: [52.5, 944.6], rules: [141.2, 649.2], ticks: [59.3, 936.6],
  title: { x: 54.73, y: 206.6, step: 8.741, advance: 5.852, r: 0.478 }, slashes: 288.2, banner: [124.7, 305.5],
  square: 380.4, presented: 387.9, name: { y: 466.9, size: 64, to: 630 }, reasonAt: [52.5, 526.7], eventAt: [52.5, 564.1],
  columns: [52, 284.7, 549.7], chevrons: { x: 863, y: 689, unit: 5.95 },
  trophy: { x: 657.2, y: 232.1, step: 3.276 }, star: "#fb4828",
  stars: [[916.4, 230.9, 28.4], [644.3, 410.4, 22.3], [868.8, 482.8, 35.4]],
} as const;

const PAPER = {
  page: "#f7f8f1", ink: "#141412", accent: "#f33718", reason: "#454540", label: "#55564f", rule: "#74756e", tick: "#3a3a37",
  word: "#201e1d", ai: "#83050b", logo: [61.7, 72.5], sponsor: [312.4, 82.4], mark: [394.6, 70.8], partner: [449.4, 94.5],
  left: 62.2, line: [60.3, 1062.7], rules: [151, 647.2], ticks: [68.4, 1054.9],
  title: { x: 64.5, y: 211.8, step: 9.79, advance: 5.846, r: 0.4615 }, slashes: 303, banner: [133.8, 320],
  square: 386.4, presented: 393.5, name: { y: 474.9, size: 72, to: 684 }, reasonAt: [61.8, 532.3], eventAt: [61.8, 569.8],
  columns: [61.8, 326.7, 611.4], chevrons: { x: 957.2, y: 684.2, unit: 7.55 },
  trophy: { x: 713.1, y: 206, step: 3.819 }, star: "#141412",
  stars: [[1015.1, 204.5, 33.1], [698.3, 413.5, 26.3], [960.2, 498.3, 41.1]],
} as const;

/** The ticket stub on the right of the black one. */
const STUB = { x: 1000, page: "#f5f5f0", ink: "#131311", label: "#55564f" };

/** Where the pixels of a word sit, in pixels, with the letters `advance` apart. */
const pixels = (text: string, advance: number) =>
  Array.from(text).flatMap((c, i) => (PIXELS[c] ?? []).flatMap((row, r) => Array.from(row).flatMap((on, col): [number, number][] => (on === "X" ? [[i * advance + col, r]] : []))));

const n = (v: number) => String(Math.round(v * 100) / 100);

/** The name on one line while that can stay large, else on two of about the same length. */
export function nameLines(name: string, size: number, width: number, measure: Measure): { size: number; lines: string[] } {
  const wide = (text: string, at: number) => measure.width(text, "name", at, NAME_GAP);
  const one = Math.min(size, (size * width) / Math.max(1, wide(name, size)));
  const words = name.split(" ");
  if (one >= 42 || words.length < 2) return { size: one, lines: [name] };
  // The break that leaves the longer line shortest.
  const breaks = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  const lines = breaks.reduce((best, b) => (Math.max(...b.map((l) => wide(l, size))) < Math.max(...best.map((l) => wide(l, size))) ? b : best));
  return { size: Math.min(48, (size * width) / Math.max(...lines.map((l) => wide(l, size)))), lines };
}
const NAME_GAP = -0.064;
/** Between an address and the arrow after it. */
const ARROW_GAP = 7.5;

export function certificateLayout(p: HackathonCertificate & { measure: Measure }): { page: string; items: Item[]; links: Link[] } {
  const { words, measure } = p;
  const L = p.look === "night" ? NIGHT : PAPER;
  const items: Item[] = [];
  const links: Link[] = [];
  const shape = (d: string, fill: string, x = 0, y = 0, scale = 1, turn = 0) => items.push({ kind: "shape", d, fill, x, y, scale, turn });
  const box = (x: number, y: number, w: number, h: number, fill: string) => shape(`M${n(x)} ${n(y)}H${n(x + w)}V${n(y + h)}H${n(x)}Z`, fill);
  const text = (t: string, font: FontKey, size: number, gap: number, x: number, y: number, fill: string) =>
    items.push({ kind: "text", text: t, font, size, gap, x, y, fill });

  // The top row: Klymb, then the sponsor, small.
  shape(KLYMB_WORD, L.word, L.logo[0] - 60 * 0.0362, L.logo[1] - 60 * 0.0362, 0.0362);
  shape(KLYMB_AI, L.ai, L.logo[0] - 60 * 0.0362, L.logo[1] - 60 * 0.0362, 0.0362);
  text("SPONSORED", "mono", 11.5, 0.074, L.sponsor[0], L.sponsor[1], L.label);
  text("BY", "mono", 11.5, 0.074, L.sponsor[0], L.sponsor[1] + 14.7, L.label);
  shape(XPECTRUM_MARK, L.ink, L.mark[0], L.mark[1], 0.0558);
  text("Xpectrum AI", "name", 26, -0.043, L.partner[0], L.partner[1], L.ink);
  if (p.look === "paper") box(280.6, 69, 1.5, 32.5, "#c6c7c0");

  // The two hairlines, each with a tick near either end.
  for (const y of L.rules) {
    box(L.line[0], y - 0.5, L.line[1] - L.line[0], 1, L.rule);
    for (const x of L.ticks) box(x - 1, y - 7, 2, 14, L.tick);
  }

  // CERTIFICATE, in dots, and what it is for.
  items.push({ kind: "dots", fill: L.ink, x: L.title.x, y: L.title.y, step: L.title.step, groups: [{ r: L.title.r, at: pixels("CERTIFICATE", L.title.advance) }] });
  for (const i of [0, 1, 2]) shape("M9.7 0H19.7L10 19.4H0Z", L.accent, L.left + i * 17.65, L.slashes);
  text(words.banner, "monoBold", 24, 0.158, L.banner[0], L.banner[1], L.accent);

  // Who, and for what. A name on two lines pushes the lines under it down.
  box(L.left, L.square, 7.4, 7.4, L.accent);
  text("PRESENTED TO", "mono", 12.5, 0.132, L.left + 18.5, L.presented, L.label);
  const name = nameLines(p.name, L.name.size, L.name.to - L.left, measure);
  const lead = name.size * 1.02;
  const last = name.lines.length > 1 ? L.presented + 25 + name.size * 0.71 + lead : L.name.y;
  // Whatever its first letter, the name's ink starts in line with the text around it.
  name.lines.forEach((line, i) => text(line, "name", name.size, NAME_GAP, L.left - measure.bearing(line, "name", name.size), last - lead * (name.lines.length - 1 - i), L.ink));
  const down = last - L.name.y;
  text(words.reason, "regular", 20, -0.014, L.reasonAt[0], L.reasonAt[1] + down, L.reason);
  text(words.event, "bold", 28, -0.0285, L.eventAt[0], L.eventAt[1] + down, L.ink);

  // The foot: the dates, who issued it, and the weekend again.
  const foot: [string, string][] = [["EVENT DATES", words.dates], ["ISSUED BY", "Klymb.ai"], ["RELIVE THE 48 HOURS", HOLD_ON_ADDRESS]];
  foot.forEach(([label, value], i) => {
    text(label, "mono", 12, 0.122, L.columns[i], 694.5, L.label);
    text(value, "bold", 20, -0.03, L.columns[i], 725.6, L.ink);
  });
  const arrow = L.columns[2] + measure.width(HOLD_ON_ADDRESS, "bold", 20, -0.03) + ARROW_GAP;
  shape(ARROW, L.accent, arrow, 718, 0.75);
  links.push({ x: L.columns[2], y: 682, w: arrow + 10 - L.columns[2], h: 50, to: "hold-on" });
  [L.ink, L.ink, L.accent].forEach((fill, i) => shape(CHEVRON, fill, L.chevrons.x + i * 5 * L.chevrons.unit, L.chevrons.y, L.chevrons.unit));

  // The trophy, with Klymb's K on the cup, and its stars.
  const T = L.trophy;
  const groups = new Map<number, [number, number][]>();
  TROPHY.forEach((row, j) => Array.from(row).forEach((c, i) => {
    const level = parseInt(c, 16);
    if (level) groups.set(level, [...(groups.get(level) ?? []), [i, j]]);
  }));
  items.push({ kind: "dots", fill: p.look === "night" ? L.ink : L.accent, ...T, groups: [...groups].sort((a, b) => a[0] - b[0]).map(([level, at]) => ({ r: (level / 15) * TROPHY_DOT, at })) });
  const k = TROPHY_K.scale * T.step, turn = (TROPHY_K.turn * Math.PI) / 180;
  // The K turns about its own middle, (430, 404) in the wordmark's units.
  shape(KLYMB_K, L.page, T.x + TROPHY_K.x * T.step - k * (430 * Math.cos(turn) - 404 * Math.sin(turn)), T.y + TROPHY_K.y * T.step - k * (430 * Math.sin(turn) + 404 * Math.cos(turn)), k, TROPHY_K.turn);
  for (const [x, y, size] of L.stars) shape(STAR, L.star, x, y, size / 100);

  // The code that opens the certificate's page, and its number: on the stub, or at the top right.
  // Each module is a whole number of dots in the picture, and has its four modules of empty space.
  const code = qrCode(p.link);
  const cells = code.map((row, y) => row.map((on, x) => {
    if (!on || row[x - 1]) return "";
    const end = row.indexOf(false, x), w = (end < 0 ? row.length : end) - x;
    return `M${x} ${y}h${w}v1h${-w}Z`;
  }).join("")).join("");
  if (p.look === "night") {
    const q = { x: 1012, y: 348, size: 99 };
    box(STUB.x, 0, PAGE_W - STUB.x, PAGE_H, STUB.page);
    shape(KLYMB_K, STUB.ink, 1035.9 - 60 * 0.06744, 43.7 - 60 * 0.06744, 0.06744);
    shape(cells, STUB.ink, q.x, q.y, q.size / code.length);
    // Both lines are spaced out to the code's width.
    for (const [line, y, fill] of [["SCAN TO VIEW", 333.5, STUB.label], [p.id, 470, STUB.ink]] as const) {
      text(line, "mono", 11.5, (q.size - measure.width(line, "mono", 11.5, 0)) / (11.5 * (line.length - 1)), q.x, y, fill);
    }
    shape(pixels(words.year, 5.293).map(([x, y]) => `M${n(x)} ${y}h1v1h-1Z`).join(""), STUB.ink, 1031.7, 702.6, 5.688);
    links.push({ x: q.x, y: 322, w: q.size, h: 152, to: "certificate" });
  } else {
    const q = { x: 979, y: 46, size: 82.5 }, right = q.x - 16;
    shape(cells, L.ink, q.x, q.y, q.size / code.length);
    text("SCAN TO VIEW", "mono", 12, 0.122, right - measure.width("SCAN TO VIEW", "mono", 12, 0.122), 80.5, L.label);
    text(p.id, "mono", 14.7, 0.05, right - measure.width(p.id, "mono", 14.7, 0.05), 100.5, L.ink);
    links.push({ x: right - 130, y: q.y, w: 130 + 16 + q.size, h: q.size, to: "certificate" });
  }
  return { page: L.page, items, links };
}
