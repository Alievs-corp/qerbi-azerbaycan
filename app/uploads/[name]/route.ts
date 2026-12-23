import { readFile } from "node:fs/promises";
import { getUpload, s3Bucket } from "@/lib/s3";
import { contentTypeOf, localUploadPath } from "@/lib/upload";

/** Serves uploaded images from the private bucket, or from disk without one. Files added after build are not served from public/. */
export async function GET(_req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  const file = localUploadPath(name);
  if (!file) return new Response("Not found", { status: 404 });
  try {
    const body = s3Bucket() ? await getUpload(name) : await readFile(file);
    if (!body) return new Response("Not found", { status: 404 });
    return new Response(body, {
      headers: { "Content-Type": contentTypeOf(name), "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch (e) {
    if (s3Bucket()) console.error("upload read failed", e);
    return new Response("Not found", { status: 404 });
  }
}
