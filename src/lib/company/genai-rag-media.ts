import { AGENTIC, GENAI, courseInfo, type EngineeringCourse } from "@/data/genai-rag/catalog";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

const mime = {
  ".mp4": "video/mp4",
  ".jpg": "image/jpeg",
  ".pdf": "application/pdf",
  ".vtt": "text/vtt; charset=utf-8",
};

// Serve the local course files outside public/. A player can seek or resume
// with a single byte range without downloading an entire lesson.
export async function serveCourseFile(request: Request, segments: string[], course: EngineeringCourse = GENAI) {
  const file = segments.join("/");
  const workbook = /^(?:[2-6]\/)?workbook\.pdf$/;
  const video = /^(?:introduction|overview|1-[1-5]|summary|([2-5])\/(?:overview|\1-[1-5]|summary))\.(?:mp4|jpg|vtt)$/;
  const moduleSix = /^6\/(?:overview|6-[1-3]|summary)\.(?:mp4|jpg|vtt)$/;
  const extra = course === AGENTIC ? moduleSix.test(file) : workbook.test(file);
  if (!extra && !video.test(file)) {
    return new Response(null, { status: 404 });
  }

  const source = path.join(process.cwd(), "course-media", courseInfo[course].media, file);
  const info = await stat(source).catch(() => null);
  if (!info?.isFile()) return new Response(null, { status: 404 });
  const { size } = info;
  const headers = new Headers({
    "Content-Type": mime[path.extname(file) as keyof typeof mime],
    "Accept-Ranges": "bytes",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, max-age=0, must-revalidate",
  });
  let start = 0;
  let end = size - 1;
  const range = request.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  if (range) {
    start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    if (range[1] && range[2]) end = Math.min(end, Number(range[2]));
    if (start > end) {
      headers.set("Content-Range", `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  }

  headers.set("Content-Length", String(end - start + 1));
  const body = request.method === "HEAD" ? null : Readable.toWeb(createReadStream(source, { start, end })) as ReadableStream<Uint8Array>;
  return new Response(body, { status: range ? 206 : 200, headers });
}
