import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import fontkit, { type Font, type TypeFeatures } from "@pdf-lib/fontkit";
import {
  LineCapStyle, PDFArray, PDFDocument, PDFHexString, PDFName, PDFNumber, PDFOperator, PDFOperatorNames, PDFString, beginText, degrees, endText, lineTo, moveTo,
  popGraphicsState, pushGraphicsState, rgb, setCharacterSpacing, setFillingColor, setFontAndSize, setLineCap, setLineWidth, setStrokingColor, setTextMatrix, stroke,
  type PDFFont, type PDFPage,
} from "pdf-lib";
import { PAGE_H, PAGE_W, certificateLayout, type FontKey, type Item, type Measure } from "./layout";
import { certificateAlt, type HackathonCertificate } from "./wording";

/**
 * Draws a hackathon certificate: as an SVG for the page, the picture and the
 * share preview, and as a one-page A4 PDF whose text can still be selected
 * and searched. Set in Geist (SIL Open Font License). The fonts are traced
 * into the routes that use this in next.config.ts.
 */
const FILES: Record<FontKey, string> = { regular: "Geist-400.ttf", bold: "Geist-600.ttf", name: "Geist-650.ttf", mono: "GeistMono-600.ttf", monoBold: "GeistMono-700.ttf" };
const KEYS = Object.keys(FILES) as FontKey[];
/** Letters are spaced by hand here, so joined letters (fi, fl) would sit unevenly. */
const FEATURES: TypeFeatures = { liga: false, clig: false };

let loaded: Promise<Record<FontKey, { bytes: Buffer; font: Font }>> | null = null;
const fonts = () =>
  (loaded ??= Promise.all(KEYS.map(async (key) => {
    const bytes = await readFile(join(process.cwd(), "src/assets/fonts", FILES[key]));
    return [key, { bytes, font: fontkit.create(bytes) }] as const;
  })).then((all) => Object.fromEntries(all) as Record<FontKey, { bytes: Buffer; font: Font }>).catch((e) => {
    loaded = null;
    throw e;
  }));

const measureWith = (f: Record<FontKey, { font: Font }>): Measure => ({
  width: (text, key, size, gap) => {
    const { font } = f[key];
    const run = font.layout(text, FEATURES);
    return (run.positions.reduce((sum, p) => sum + p.xAdvance, 0) / font.unitsPerEm) * size + gap * size * Math.max(0, run.glyphs.length - 1);
  },
  bearing: (text, key, size) => (f[key].font.layout(text, FEATURES).glyphs[0]?.bbox.minX ?? 0) * (size / f[key].font.unitsPerEm),
});

const r2 = (v: number) => String(Math.round(v * 100) / 100);

/** One line of text as an outline, so the picture needs no font. */
function outline(font: Font, t: Extract<Item, { kind: "text" }>): string {
  const k = t.size / font.unitsPerEm;
  const run = font.layout(t.text, FEATURES);
  let pen = 0, d = "";
  run.glyphs.forEach((glyph, i) => {
    const at = (x: number, y: number) => `${r2(t.x + pen + x * k)} ${r2(t.y - y * k)}`;
    for (const { command, args: a } of (glyph.path as unknown as { commands: { command: string; args: number[] }[] }).commands) {
      if (command === "moveTo") d += `M${at(a[0], a[1])}`;
      else if (command === "lineTo") d += `L${at(a[0], a[1])}`;
      else if (command === "quadraticCurveTo") d += `Q${at(a[0], a[1])} ${at(a[2], a[3])}`;
      else if (command === "bezierCurveTo") d += `C${at(a[0], a[1])} ${at(a[2], a[3])} ${at(a[4], a[5])}`;
      else d += "Z";
    }
    pen += run.positions[i].xAdvance * k + t.gap * t.size;
  });
  return d;
}

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export async function hackathonCertificateSvg(c: HackathonCertificate): Promise<string> {
  const f = await fonts();
  const { page, items } = certificateLayout({ ...c, measure: measureWith(f) });
  const body = items.map((it) => {
    if (it.kind === "text") return `<path fill="${it.fill}" d="${outline(f[it.font].font, it)}"/>`;
    if (it.kind === "dots") return `<g fill="none" stroke="${it.fill}" stroke-linecap="round" transform="translate(${r2(it.x)} ${r2(it.y)}) scale(${it.step})">${it.groups.map((g) => `<path stroke-width="${Number((g.r * 2).toFixed(3))}" d="${g.at.map(([x, y]) => `M${r2(x)} ${y}h.01`).join("")}"/>`).join("")}</g>`;
    const move = it.x || it.y || it.scale !== 1 || it.turn ? ` transform="translate(${r2(it.x)} ${r2(it.y)})${it.turn ? ` rotate(${it.turn})` : ""} scale(${Number(it.scale.toFixed(5))})"` : "";
    return `<path fill="${it.fill}"${move} d="${it.d}"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE_W} ${PAGE_H}" width="${PAGE_W}" height="${PAGE_H}" role="img" aria-label="${escape(certificateAlt(c))}"><path fill="${page}" d="M0 0H${PAGE_W}V${PAGE_H}H0Z"/>${body.join("")}</svg>`;
}

/** One line of words in the certificate's typeface, drawn like the certificate's own, to stand beside it in a picture. */
export async function certificateLineSvg(text: string, size: number, fill: string): Promise<{ svg: string; width: number; height: number }> {
  const f = await fonts(), gap = -0.02;
  const width = Math.ceil(measureWith(f).width(text, "bold", size, gap)), height = Math.ceil(size);
  // The baseline sits where capitals and tails (p, g, y) both fit.
  const d = outline(f.bold.font, { kind: "text", text, font: "bold", size, gap, x: 0, y: size * 0.76, fill });
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><path fill="${fill}" d="${d}"/></svg>`, width, height };
}

const W = 841.89;
const H = 595.28;
/** One layout unit in points. */
const PT = W / PAGE_W;
const colour = (h: string) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);

/** Real text at its pen position, spaced and kerned exactly as in the picture. */
function drawLine(pdf: PDFDocument, page: PDFPage, font: PDFFont, key: PDFName, shaped: Font, t: Extract<Item, { kind: "text" }>) {
  const run = shaped.layout(t.text, FEATURES);
  // Four hex digits a letter, in the order the letters were shaped.
  const codes = font.encodeText(t.text).asString().match(/.{4}/g) ?? [];
  const line = PDFArray.withContext(pdf.context);
  codes.forEach((code, i) => {
    line.push(PDFHexString.of(code));
    const kern = run.glyphs[i].advanceWidth - run.positions[i].xAdvance;
    if (kern) line.push(PDFNumber.of((kern * 1000) / shaped.unitsPerEm));
  });
  const x = t.x * PT, y = H - t.y * PT;
  page.pushOperators(
    pushGraphicsState(), beginText(), setFillingColor(colour(t.fill)), setFontAndSize(key, t.size * PT), setCharacterSpacing(t.gap * t.size * PT),
    setTextMatrix(1, 0, 0, 1, x, y),
    PDFOperator.of(PDFOperatorNames.ShowTextAdjusted, [line]), endText(), popGraphicsState(),
  );
}

export async function hackathonCertificatePdf(c: HackathonCertificate, holdOnUrl: string): Promise<Uint8Array> {
  const f = await fonts();
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const embedded = Object.fromEntries(await Promise.all(KEYS.map(async (key) => [key, await pdf.embedFont(f[key].bytes, { subset: true, features: FEATURES })]))) as Record<FontKey, PDFFont>;
  pdf.setTitle(`${c.words.event} certificate: ${c.name}`);
  pdf.setAuthor("Klymb.ai");
  pdf.setCreator("Klymb.ai");
  pdf.setSubject(`${certificateAlt(c)} ${c.id}`);
  pdf.setLanguage("en");

  const page = pdf.addPage([W, H]);
  const keys = Object.fromEntries(KEYS.map((key) => [key, page.node.newFontDictionary(embedded[key].name, embedded[key].ref)])) as Record<FontKey, PDFName>;
  const { page: paper, items, links } = certificateLayout({ ...c, measure: measureWith(f) });
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: colour(paper) });
  for (const it of items) {
    if (it.kind === "shape") page.drawSvgPath(it.d, { x: it.x * PT, y: H - it.y * PT, scale: it.scale * PT, rotate: degrees(-it.turn), color: colour(it.fill), borderWidth: 0 });
    else if (it.kind === "text") drawLine(pdf, page, embedded[it.font], keys[it.font], f[it.font].font, it);
    else {
      // A line of no length with round ends is a dot: far smaller than drawing thousands of circles.
      page.pushOperators(pushGraphicsState(), setLineCap(LineCapStyle.Round), setStrokingColor(colour(it.fill)));
      const at = ([i, j]: [number, number]) => [(it.x + i * it.step) * PT, H - (it.y + j * it.step) * PT] as const;
      for (const g of it.groups) page.pushOperators(setLineWidth(g.r * 2 * it.step * PT), ...g.at.flatMap((d) => [moveTo(...at(d)), lineTo(...at(d))]), stroke());
      page.pushOperators(popGraphicsState());
    }
  }
  page.node.set(PDFName.of("Annots"), pdf.context.obj(links.map((l) => pdf.context.register(pdf.context.obj({
    Type: "Annot", Subtype: "Link", Border: [0, 0, 0], Rect: [l.x * PT, H - (l.y + l.h) * PT, (l.x + l.w) * PT, H - l.y * PT],
    A: { Type: "Action", S: "URI", URI: PDFString.of(l.to === "hold-on" ? holdOnUrl : c.link) },
  })))));
  return pdf.save();
}
