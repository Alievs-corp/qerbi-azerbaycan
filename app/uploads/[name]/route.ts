import { readFile } from "node:fs/promises";
import { contentTypeOf, localUploadPath } from "@/lib/upload";

/** Serves images uploaded without Vercel Blob (local development). Files added after build are not served from public/. */
export async function GET(_req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  const file = localUploadPath(name);
  if (!file) return new Response("Not found", { status: 404 });
  try {
    const body = await readFile(file);
    return new Response(body, {
      headers: { "Content-Type": contentTypeOf(name), "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
