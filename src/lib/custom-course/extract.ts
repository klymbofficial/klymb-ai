import "server-only";
import { inflateRawSync } from "node:zlib";
import { LIMITS } from "@/lib/custom-course/rules";

/**
 * Reads the text out of a document a company shared. Everything is parsed as
 * data: Office files are zips read here with a small central-directory reader
 * and regular expressions (no XML parser, so no entities are expanded), with
 * the number and size of entries capped; PDFs go through pdf.js (unpdf).
 * Scanned PDFs have no text, and say so.
 */

export const DOC_KINDS = {
  pdf: "PDF", docx: "Word", pptx: "PowerPoint", xlsx: "Excel",
  txt: "Text", md: "Markdown", csv: "CSV", json: "JSON", html: "HTML", htm: "HTML",
} as const;
export type DocKind = keyof typeof DOC_KINDS;
export const ACCEPT = Object.keys(DOC_KINDS).map((k) => `.${k}`).join(",");

export function kindOf(name: string): DocKind | null {
  const ext = name.toLowerCase().split(".").pop() ?? "";
  return ext in DOC_KINDS ? (ext as DocKind) : null;
}

export type ExtractResult = { ok: true; text: string; kind: DocKind } | { ok: false; error: string };

const MAX_ENTRIES = 2000;
const MAX_ENTRY_BYTES = 30 * 1024 * 1024;
const MAX_TOTAL_BYTES = 80 * 1024 * 1024;

/** The entries of a zip, by name, inflated on demand. */
function readZip(buf: Buffer): Map<string, () => Buffer> {
  const entries = new Map<string, () => Buffer>();
  // End of central directory: search backwards for its signature.
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65_557); i -= 1) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("not a zip");
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  if (count > MAX_ENTRIES) throw new Error("too many entries");
  let total = 0;
  for (let n = 0; n < count; n += 1) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("bad central directory");
    const method = buf.readUInt16LE(p + 10);
    const compSize = buf.readUInt32LE(p + 20);
    const size = buf.readUInt32LE(p + 24);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nameLen);
    p += 46 + nameLen + extraLen + commentLen;
    if (size > MAX_ENTRY_BYTES) continue;
    total += size;
    if (total > MAX_TOTAL_BYTES) throw new Error("zip too large");
    entries.set(name, () => {
      const lNameLen = buf.readUInt16LE(local + 26);
      const lExtraLen = buf.readUInt16LE(local + 28);
      const start = local + 30 + lNameLen + lExtraLen;
      const data = buf.subarray(start, start + compSize);
      if (method === 0) return Buffer.from(data);
      if (method === 8) return inflateRawSync(data, { maxOutputLength: MAX_ENTRY_BYTES });
      throw new Error("unsupported compression");
    });
  }
  return entries;
}

const decodeEntities = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Math.min(Number(d), 0x10ffff)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(Math.min(parseInt(h, 16), 0x10ffff)))
    .replace(/&amp;/g, "&");

/** Text runs of WordprocessingML/DrawingML paragraphs, one paragraph per line. */
function paragraphsOf(xml: string, para: string, run: string): string {
  const out: string[] = [];
  const paraRe = new RegExp(`<${para}[\\s>][\\s\\S]*?</${para}>`, "g");
  const runRe = new RegExp(`<${run}(?:\\s[^>]*)?>([\\s\\S]*?)</${run}>`, "g");
  for (const p of xml.match(paraRe) ?? []) {
    const withTabs = p.replace(/<w:tab\/>/g, "\t").replace(/<w:br\/>/g, "\n");
    const text = [...withTabs.matchAll(runRe)].map((m) => m[1]).join("");
    out.push(decodeEntities(text));
  }
  return out.join("\n");
}

const natural = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

function docxText(zip: Map<string, () => Buffer>): string {
  const doc = zip.get("word/document.xml");
  if (!doc) throw new Error("no document");
  return paragraphsOf(doc().toString("utf8"), "w:p", "w:t");
}

function pptxText(zip: Map<string, () => Buffer>): string {
  const slides = [...zip.keys()].filter((k) => /^ppt\/slides\/slide\d+\.xml$/.test(k)).sort(natural);
  return slides
    .map((k, i) => {
      const body = paragraphsOf(zip.get(k)!().toString("utf8"), "a:p", "a:t");
      const notesKey = k.replace("slides/slide", "notesSlides/notesSlide");
      const notes = zip.get(notesKey) ? paragraphsOf(zip.get(notesKey)!().toString("utf8"), "a:p", "a:t").trim() : "";
      return `Slide ${i + 1}\n${body.trim()}${notes ? `\nSpeaker notes: ${notes}` : ""}`;
    })
    .join("\n\n");
}

function xlsxText(zip: Map<string, () => Buffer>): string {
  const sharedXml = zip.get("xl/sharedStrings.xml")?.().toString("utf8") ?? "";
  const shared = (sharedXml.match(/<si>[\s\S]*?<\/si>/g) ?? []).map((si) => decodeEntities([...si.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => m[1]).join("")));
  const sheets = [...zip.keys()].filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort(natural);
  return sheets
    .map((k, i) => {
      const xml = zip.get(k)!().toString("utf8");
      const rows = (xml.match(/<row[\s>][\s\S]*?<\/row>/g) ?? []).slice(0, 5000).map((row) =>
        (row.match(/<c[\s>][\s\S]*?<\/c>|<c\s[^>]*\/>/g) ?? [])
          .map((c) => {
            const t = c.match(/\st="([^"]+)"/)?.[1];
            const v = c.match(/<v>([\s\S]*?)<\/v>/)?.[1] ?? c.match(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/)?.[1] ?? "";
            return t === "s" ? shared[Number(v)] ?? "" : decodeEntities(v);
          })
          .join("\t"),
      );
      return `Sheet ${i + 1}\n${rows.filter((r) => r.trim()).join("\n")}`;
    })
    .join("\n\n");
}

function htmlText(html: string): string {
  return decodeEntities(
    html
      .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<(br|\/p|\/div|\/h[1-6]|\/li|\/tr)\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  );
}

async function pdfText(bytes: Uint8Array): Promise<string> {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(bytes));
  const { text } = await extractText(pdf, { mergePages: false });
  return (Array.isArray(text) ? text : [text]).map((t, i) => `Page ${i + 1}\n${t}`).join("\n\n");
}

const tidy = (s: string) =>
  s.replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").replace(/[ \t]{2,}/g, " ").trim().slice(0, LIMITS.docChars);

export async function extractText(name: string, bytes: Uint8Array): Promise<ExtractResult> {
  const kind = kindOf(name);
  if (!kind) return { ok: false, error: "Use PDF, Word, PowerPoint, Excel, text, Markdown, CSV, JSON or HTML." };
  if (bytes.byteLength > LIMITS.fileBytes) return { ok: false, error: `Files can be up to ${LIMITS.fileBytes / 1024 / 1024} MB.` };
  try {
    let text: string;
    if (kind === "pdf") text = await pdfText(bytes);
    else if (kind === "docx" || kind === "pptx" || kind === "xlsx") {
      const zip = readZip(Buffer.from(bytes));
      text = kind === "docx" ? docxText(zip) : kind === "pptx" ? pptxText(zip) : xlsxText(zip);
    } else {
      const raw = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
      text = kind === "html" || kind === "htm" ? htmlText(raw) : raw;
    }
    const clean = tidy(text);
    const words = clean.replace(/^(Page|Slide|Sheet) \d+$/gm, "").trim();
    if (words.length < 20) {
      return { ok: false, error: kind === "pdf" ? "This PDF has no text in it (it may be scanned pages). Upload a text version." : "No text was found in this file." };
    }
    return { ok: true, text: clean, kind };
  } catch (e) {
    console.error("document read failed:", kind, e instanceof Error ? e.message : e);
    return { ok: false, error: "This file couldn't be read. Try saving it again, or paste the text instead." };
  }
}
