import { requireAdmin } from "@/lib/auth/guard";
import { fileResponse } from "@/lib/file-response";
import { findFile } from "@/lib/submission-files";

/** A visitor's file, for the admin only. Photos and videos open in the page; documents are always downloaded. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const file = await findFile((await params).id);
  if (!file?.ready || !file.type) return new Response("Not found", { status: 404 });
  return fileResponse(req, { ...file, type: file.type }, "private, no-store");
}
