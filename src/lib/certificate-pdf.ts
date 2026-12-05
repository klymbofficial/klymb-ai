import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import { certificateDate } from "@/lib/certificate";

/**
 * The certificate as a real PDF: one A4 landscape page in design B (user,
 * 5 Dec): a maroon band on the left with the wordmark and a climb line, the
 * learner and the course on white beside it. CertificateSheet draws the same
 * thing on screen. Names are in English letters (certificateNameProblem),
 * which Archivo covers. The fonts are traced into the routes that use this in
 * next.config.ts.
 */

const W = 841.89;
const H = 595.28;
const hex = (h: string) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const INK = hex("#201e1d");
const MUTED = hex("#6b6866");
const LABEL = hex("#8a8785");
const MAROON = hex("#83050b");
const RED = hex("#c8102e");
const PINK = hex("#f0868b");
const BLUSH = hex("#ffd0cd");
const LINE = hex("#e3e1e0");
const WHITE = rgb(1, 1, 1);

/** The band: its width, and the colours its fade runs through, top to bottom. */
const BAND = 247.5;
const FADE: [number, RGB][] = [[0, hex("#a50d16")], [0.55, MAROON], [1, hex("#4a0206")]];
/** The main column. */
const X = BAND + 57;
const RIGHT = W - 60;
const COL = RIGHT - X;

export interface CertificatePdfData {
  name: string;
  courseTitle: string;
  what: string;
  passedAt: string;
  id: string;
  score?: number;
}

let fonts: Promise<[Uint8Array, Uint8Array]> | null = null;
const fontFiles = () =>
  (fonts ??= Promise.all([
    readFile(join(process.cwd(), "src/assets/fonts/Archivo-900.ttf")),
    readFile(join(process.cwd(), "src/assets/fonts/Archivo-500.ttf")),
  ]).catch((e) => {
    fonts = null;
    throw e;
  }));

/** The colour at `t` (0 top, 1 bottom) along the band's fade. */
function fadeAt(t: number): RGB {
  const i = Math.max(0, FADE.findIndex(([at]) => at >= t) - 1);
  const [a, from] = FADE[i];
  const [b, to] = FADE[Math.min(i + 1, FADE.length - 1)];
  const k = b === a ? 0 : (t - a) / (b - a);
  return rgb(from.red + (to.red - from.red) * k, from.green + (to.green - from.green) * k, from.blue + (to.blue - from.blue) * k);
}

/** Text spaced out letter by letter, from x. */
function spaced(page: PDFPage, text: string, o: { x: number; y: number; size: number; font: PDFFont; color: RGB; spacing: number }) {
  let x = o.x;
  for (const c of Array.from(text)) {
    page.drawText(c, { x, y: o.y, size: o.size, font: o.font, color: o.color });
    x += o.font.widthOfTextAtSize(c, o.size) + o.spacing;
  }
}

/** The largest size, up to `max`, at which the text fits `width`. */
const fitSize = (text: string, font: PDFFont, max: number, width: number) => Math.min(max, (max * width) / Math.max(1, font.widthOfTextAtSize(text, max)));

/** Splits text into lines no wider than `width`. */
function wrap(text: string, font: PDFFont, size: number, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(next, size) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** The name at its size: one line while it can stay large, else two. */
function nameLines(name: string, font: PDFFont): { size: number; lines: string[] } {
  const one = fitSize(name, font, 50, COL);
  if (one >= 34) return { size: one, lines: [name] };
  for (let size = 40; size >= 22; size -= 1) {
    const lines = wrap(name, font, size, COL);
    if (lines.length <= 2 && lines.every((l) => font.widthOfTextAtSize(l, size) <= COL)) return { size, lines };
  }
  return { size: fitSize(name, font, 50, COL), lines: [name] };
}

export async function certificatePdf(d: CertificatePdfData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const [heavyBytes, regularBytes] = await fontFiles();
  const heavy = await pdf.embedFont(heavyBytes, { subset: true });
  const regular = await pdf.embedFont(regularBytes, { subset: true });
  pdf.setTitle(`${d.courseTitle} certificate: ${d.name}`);
  pdf.setAuthor("Klymb.ai");
  pdf.setSubject(`Certificate of completion ${d.id}`);
  pdf.setCreator("Klymb.ai");

  const page = pdf.addPage([W, H]);
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: WHITE });

  // The band, faded top to bottom (PDF has no gradient here). Each step is
  // drawn from the bottom up to its top edge, over the one before, so no
  // seam shows between steps.
  const steps = 160;
  for (let i = 0; i < steps; i++) {
    const top = H - (i * H) / steps;
    page.drawRectangle({ x: 0, y: 0, width: BAND, height: top, color: fadeAt((i + 0.5) / steps) });
  }

  // The wordmark, "Klymb." with its dot.
  page.drawText("Klymb", { x: 36, y: H - 78, size: 30, font: heavy, color: WHITE });
  page.drawText(".", { x: 36 + heavy.widthOfTextAtSize("Klymb", 30), y: H - 78, size: 30, font: heavy, color: PINK });

  // "Certificate of completion".
  spaced(page, "CERTIFICATE", { x: 36, y: 392, size: 10.5, font: heavy, color: BLUSH, spacing: 3.2 });
  page.drawText("of", { x: 36, y: 352, size: 33, font: heavy, color: WHITE });
  page.drawText("completion", { x: 36, y: 318, size: fitSize("completion", heavy, 33, BAND - 60), font: heavy, color: WHITE });

  // The climb: a ridge with its summit marked.
  const ridge: [number, number][] = [[0, 150], [70, 70], [110, 120], [180, 30], [250, 130], [290, 95], [330, 140]].map(([x, y]) => [x * 0.75, (210 - y) * 0.75]);
  const toPath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${H - y}`).join(" ");
  page.drawSvgPath(`${toPath(ridge)} L${BAND} ${H} L0 ${H} Z`, { x: 0, y: H, color: rgb(0, 0, 0), opacity: 0.22 });
  page.drawSvgPath(toPath(ridge), { x: 0, y: H, borderColor: PINK, borderWidth: 2.25 });
  page.drawCircle({ x: ridge[3][0], y: ridge[3][1], size: 5.25, color: WHITE });

  // The learner and the course, centred in the space above the footer.
  const name = nameLines(d.name, heavy);
  const nameLead = name.size * 1.02;
  const courseSize = fitSize(d.courseTitle, heavy, 27, COL);
  const what = wrap(`${d.what}${d.score !== undefined ? ` with a score of ${d.score}%` : ""}.`, regular, 12, 420);
  const blocks: { h: number; draw: (top: number) => void }[] = [
    { h: 13.5 + 12, draw: (t) => page.drawText("This certifies that", { x: X, y: t - 11, size: 13.5, font: regular, color: MUTED }) },
    { h: nameLead * name.lines.length, draw: (t) => name.lines.forEach((l, i) => page.drawText(l, { x: X, y: t - name.size * 0.78 - i * nameLead, size: name.size, font: heavy, color: INK })) },
    { h: 18 + 4.5 + 24, draw: (t) => page.drawRectangle({ x: X, y: t - 18 - 4.5, width: 54, height: 4.5, color: RED }) },
    { h: 13.5 + 8, draw: (t) => page.drawText("has completed", { x: X, y: t - 11, size: 13.5, font: regular, color: MUTED }) },
    { h: courseSize * 1.1 + 12, draw: (t) => page.drawText(d.courseTitle, { x: X, y: t - courseSize * 0.8, size: courseSize, font: heavy, color: MAROON }) },
    { h: what.length * 18, draw: (t) => what.forEach((l, i) => page.drawText(l, { x: X, y: t - 10 - i * 18, size: 12, font: regular, color: MUTED })) },
  ];
  const total = blocks.reduce((s, b) => s + b.h, 0);
  let top = (H - 40 + 120) / 2 + total / 2;
  for (const b of blocks) {
    b.draw(top);
    top -= b.h;
  }

  // Footer: date, reference, and where to check it.
  page.drawLine({ start: { x: X, y: 91 }, end: { x: RIGHT, y: 91 }, thickness: 0.75, color: LINE });
  const widths = [0.9, 0.9, 1.6].map((f) => ((COL - 36) * f) / 3.4);
  const cols: [string, string][] = [["Date", certificateDate(d.passedAt)], ["Certificate ID", d.id], ["Check it at", `klymb.ai/verify/${d.id}`]];
  let x = X;
  cols.forEach(([label, value], i) => {
    spaced(page, label.toUpperCase(), { x, y: 67, size: 9, font: regular, color: LABEL, spacing: 1.1 });
    page.drawText(value, { x, y: 51, size: fitSize(value, heavy, 12, widths[i]), font: heavy, color: INK });
    x += widths[i] + 18;
  });

  return pdf.save();
}

/** "Asha Das" → "klymb-certificate-asha-das.pdf". */
export const certificateFileName = (name: string) =>
  `klymb-certificate-${name.toLowerCase().normalize("NFD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/[^a-z0-9-]/g, "").replace(/^-+|-+$/g, "") || "certificate"}.pdf`;
