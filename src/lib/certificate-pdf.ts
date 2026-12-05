import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { certificateDate } from "@/lib/certificate";

/**
 * The certificate as a real PDF: one A4 landscape page, drawn the way
 * CertificateSheet draws it on screen, in the site's Archivo. Names are in
 * English letters (certificateNameProblem), which Archivo covers.
 * The fonts are traced into the routes that use this in next.config.ts.
 */

const W = 841.89;
const H = 595.28;
const INK = rgb(0x20 / 255, 0x1e / 255, 0x1d / 255);
const MUTED = rgb(0x5a / 255, 0x57 / 255, 0x57 / 255);
const RED = rgb(0x83 / 255, 0x05 / 255, 0x0b / 255);
const LINE = rgb(0xe3 / 255, 0xe1 / 255, 0xe0 / 255);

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

/** Text centred on x, optionally spaced out letter by letter. */
function centred(page: PDFPage, text: string, o: { x: number; y: number; size: number; font: PDFFont; color: ReturnType<typeof rgb>; spacing?: number }) {
  const spacing = o.spacing ?? 0;
  if (!spacing) {
    page.drawText(text, { x: o.x - o.font.widthOfTextAtSize(text, o.size) / 2, y: o.y, size: o.size, font: o.font, color: o.color });
    return;
  }
  const chars = Array.from(text);
  const width = chars.reduce((w, c) => w + o.font.widthOfTextAtSize(c, o.size), 0) + spacing * (chars.length - 1);
  let x = o.x - width / 2;
  for (const c of chars) {
    page.drawText(c, { x, y: o.y, size: o.size, font: o.font, color: o.color });
    x += o.font.widthOfTextAtSize(c, o.size) + spacing;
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
  const cx = W / 2;
  const pad = 42;
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: rgb(1, 1, 1) });
  page.drawRectangle({ x: 21, y: 21, width: W - 42, height: H - 42, borderColor: RED, borderOpacity: 0.25, borderWidth: 2 });

  // Header: the wordmark and the reference.
  const top = H - pad - 24;
  page.drawText("KLYMB", { x: pad + 10, y: top, size: 20, font: heavy, color: INK });
  page.drawText(".AI", { x: pad + 10 + heavy.widthOfTextAtSize("KLYMB", 20), y: top, size: 20, font: heavy, color: RED });
  page.drawText(d.id, { x: W - pad - 10 - regular.widthOfTextAtSize(d.id, 11), y: top + 4, size: 11, font: regular, color: MUTED });

  // The middle.
  centred(page, "CERTIFICATE OF COMPLETION", { x: cx, y: 410, size: 13, font: heavy, color: RED, spacing: 3.2 });
  centred(page, "This certifies that", { x: cx, y: 368, size: 15, font: regular, color: MUTED });
  const nameSize = fitSize(d.name, heavy, 46, W - 220);
  centred(page, d.name, { x: cx, y: 312, size: nameSize, font: heavy, color: INK });
  centred(page, "has completed", { x: cx, y: 272, size: 15, font: regular, color: MUTED });
  const courseSize = fitSize(d.courseTitle, heavy, 28, W - 220);
  centred(page, d.courseTitle, { x: cx, y: 236, size: courseSize, font: heavy, color: INK });
  const what = `${d.what}${d.score !== undefined ? ` with a score of ${d.score}%` : ""}.`;
  wrap(what, regular, 12.5, 470).forEach((line, i) => centred(page, line, { x: cx, y: 202 - i * 17, size: 12.5, font: regular, color: MUTED }));

  // Footer: date, issuer, where to check it.
  const rule = 108;
  page.drawLine({ start: { x: pad + 10, y: rule }, end: { x: W - pad - 10, y: rule }, thickness: 1, color: LINE });
  const col = (W - 2 * (pad + 10)) / 3;
  const cols: [string, string][] = [["Date", certificateDate(d.passedAt)], ["Issued by", "Klymb.ai"], ["Check it at", `klymb.ai/verify/${d.id}`]];
  cols.forEach(([label, value], i) => {
    const x = pad + 10 + col * i + col / 2;
    centred(page, label, { x, y: rule - 26, size: 11, font: regular, color: MUTED });
    centred(page, value, { x, y: rule - 44, size: fitSize(value, heavy, 12.5, col - 20), font: heavy, color: INK });
  });

  return pdf.save();
}

/** "Asha Das" → "klymb-certificate-asha-das.pdf". */
export const certificateFileName = (name: string) =>
  `klymb-certificate-${name.toLowerCase().normalize("NFD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/[^a-z0-9-]/g, "").replace(/^-+|-+$/g, "") || "certificate"}.pdf`;
