/**
 * Finding the passages of a company's documents that matter for a lesson:
 * documents are cut into passages of about 900 characters at paragraph
 * breaks, and ranked with BM25 against a query. Pure, so it can be tested.
 */

export interface Doc { name: string; text: string }
export interface Passage { doc: string; index: number; text: string }

const STOP = new Set("a an and are as at be but by for from has have how in is it its of on or that the this to was were what when which who will with you your we our they their not can should must may".split(" "));

export function tokens(s: string): string[] {
  return (s.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((t) => t.length > 1 && !STOP.has(t));
}

/** Cuts a document into passages near `size` characters, at paragraph or sentence breaks. */
export function passages(doc: Doc, size = 900): Passage[] {
  const paras = doc.text.replace(/\r\n/g, "\n").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const out: Passage[] = [];
  let cur = "";
  const push = () => { if (cur.trim()) out.push({ doc: doc.name, index: out.length, text: cur.trim() }); cur = ""; };
  for (const p of paras) {
    if (p.length > size * 1.5) {
      push();
      const sentences = p.split(/(?<=[.!?])\s+/);
      for (const s of sentences) {
        if (cur.length + s.length > size && cur) push();
        cur += (cur ? " " : "") + s;
      }
      push();
      continue;
    }
    if (cur.length + p.length > size && cur) push();
    cur += (cur ? "\n\n" : "") + p;
  }
  push();
  return out;
}

/** Ranks passages against `query` with BM25 (k1 1.5, b 0.75). Highest first. */
export function rank(all: Passage[], query: string): { passage: Passage; score: number }[] {
  const q = [...new Set(tokens(query))];
  if (!q.length || !all.length) return all.map((passage) => ({ passage, score: 0 }));
  const docs = all.map((p) => tokens(p.text));
  const avg = docs.reduce((a, d) => a + d.length, 0) / docs.length || 1;
  const df = new Map<string, number>();
  for (const d of docs) for (const t of new Set(d)) df.set(t, (df.get(t) ?? 0) + 1);
  const N = docs.length;
  return all
    .map((passage, i) => {
      const d = docs[i];
      const tf = new Map<string, number>();
      for (const t of d) tf.set(t, (tf.get(t) ?? 0) + 1);
      let score = 0;
      for (const t of q) {
        const f = tf.get(t);
        if (!f) continue;
        const n = df.get(t) ?? 0;
        const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
        score += idf * ((f * 2.5) / (f + 1.5 * (1 - 0.75 + (0.75 * d.length) / avg)));
      }
      return { passage, score };
    })
    .sort((a, b) => b.score - a.score);
}

/** The best passages for `query`, up to about `budget` characters, in document order. */
export function bestPassages(docs: Doc[], query: string, budget = 9000): Passage[] {
  const ranked = rank(docs.flatMap((d) => passages(d)), query).filter((r) => r.score > 0);
  const picked: Passage[] = [];
  let used = 0;
  for (const { passage } of ranked) {
    if (used + passage.text.length > budget) continue;
    picked.push(passage);
    used += passage.text.length;
    if (used > budget * 0.95) break;
  }
  return picked;
}

/** Headings in a document: short lines in title case, all caps, or Markdown "#". */
function headings(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 2 && l.length < 90 && (/^#{1,4}\s/.test(l) || (/^[A-Z0-9][^.!?]*$/.test(l) && l.split(" ").length <= 10)))
    .slice(0, 40);
}

/**
 * The material the outline is designed from. Everything when it fits in
 * `budget` characters; otherwise, per document, its headings, the passages
 * most relevant to the goal, and passages spread across it.
 */
export function outlineMaterial(docs: Doc[], goal: string, budget = 60_000): string {
  const whole = docs.map((d) => `=== ${d.name} ===\n${d.text}`).join("\n\n");
  if (whole.length <= budget) return whole;
  const share = Math.floor(budget / Math.max(1, docs.length));
  return docs
    .map((d) => {
      const ps = passages(d);
      const heads = headings(d.text).join("\n");
      const best = rank(ps, goal).slice(0, 40).map((r) => r.passage);
      const spread = ps.filter((_, i) => i % Math.max(1, Math.floor(ps.length / 6)) === 0);
      const chosen = new Map<number, Passage>();
      let used = heads.length;
      for (const p of [...best.slice(0, 6), ...spread, ...best.slice(6)]) {
        if (chosen.has(p.index) || used + p.text.length > share) continue;
        chosen.set(p.index, p);
        used += p.text.length;
      }
      const body = [...chosen.values()].sort((a, b) => a.index - b.index).map((p) => p.text).join("\n…\n");
      return `=== ${d.name} (excerpts) ===\nHeadings:\n${heads || "(none found)"}\n\n${body}`;
    })
    .join("\n\n");
}
