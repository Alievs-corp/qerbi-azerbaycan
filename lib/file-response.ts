import "server-only";
import { type FileType, groupOf, mimeOf } from "./file-rules";
import { readStored } from "./file-store";

/** First and last byte asked for; null when the range lies outside the file. Anything unusual means the whole file. */
function byteRange(header: string | null, size: number): { start: number; end: number; partial: boolean } | null {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header ?? "");
  if (!m || (!m[1] && !m[2])) return { start: 0, end: size - 1, partial: false };
  const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  return start > end ? null : { start, end, partial: true };
}

/** Answers with a stored file, or the part of it a video player asks for. Documents are always downloaded. */
export async function fileResponse(req: Request, file: { id: string; name: string; size: number; type: string }, cacheControl: string): Promise<Response> {
  const range = byteRange(req.headers.get("range"), file.size);
  if (!range) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${file.size}` } });

  const type = file.type as FileType;
  const download = groupOf(type) === "document" || new URL(req.url).searchParams.has("download");
  const headers: Record<string, string> = {
    "Content-Type": mimeOf(type),
    "Content-Length": String(range.end - range.start + 1),
    "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(file.name)}`,
    "Accept-Ranges": "bytes",
    "Cache-Control": cacheControl,
    "X-Content-Type-Options": "nosniff",
  };
  if (range.partial) headers["Content-Range"] = `bytes ${range.start}-${range.end}/${file.size}`;
  return new Response(await readStored(file.id, range.start, range.end), { status: range.partial ? 206 : 200, headers });
}
