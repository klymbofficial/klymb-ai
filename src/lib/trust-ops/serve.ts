import "server-only";
import { open, stat } from "node:fs/promises";
import path from "node:path";
import { brandStorageMode } from "@/lib/company/brand-storage-mode";
import { signedLink } from "@/lib/r2";

/**
 * Hands over one private course file (user, 15 + 17 Dec): on Vercel a
 * redirect to a signed R2 link that dies in `seconds`; on a laptop the copy
 * in .data/ (byte ranges too, so video seeks), so trying it never needs the
 * real bucket. Callers check who is asking first.
 */
export async function serveCourseFile(req: Request, key: string, type: string, opts: { seconds?: number; download?: string } = {}): Promise<Response> {
  const head = { "Content-Type": type, "Cache-Control": "private, no-store", "Accept-Ranges": "bytes" } as Record<string, string>;
  if (opts.download) head["Content-Disposition"] = `attachment; filename="${opts.download.replace(/["\\]/g, "")}"`;
  if (brandStorageMode() === "local") {
    const file = path.join(process.cwd(), ".data", key);
    const size = (await stat(file).catch(() => null))?.size;
    if (size !== undefined) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
      let start = 0;
      let end = size - 1;
      if (m) {
        if (m[1]) { start = Number(m[1]); if (m[2]) end = Math.min(end, Number(m[2])); }
        else if (m[2]) start = Math.max(0, size - Number(m[2]));
        if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
      }
      const fh = await open(file);
      try {
        const buf = Buffer.alloc(end - start + 1);
        await fh.read(buf, 0, buf.length, start);
        return new Response(new Uint8Array(buf), {
          status: m ? 206 : 200,
          headers: { ...head, "Content-Length": String(buf.length), ...(m ? { "Content-Range": `bytes ${start}-${end}/${size}` } : {}) },
        });
      } finally {
        await fh.close();
      }
    }
  }
  const url = await signedLink(key, opts.seconds ?? 15 * 60, opts.download);
  if (!url) return new Response(`This file isn't on this machine. Put it in .data/${key}`, { status: 404 });
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, no-store" } });
}
