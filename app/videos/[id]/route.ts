import { prisma } from "@/lib/db";
import { fileResponse } from "@/lib/file-response";

/** The file of a published video. Files that belong to no video, such as those visitors send, are not found here. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const file = (await prisma.video.findUnique({ where: { fileId: (await params).id }, select: { file: true } }))?.file;
  if (!file?.ready || !file.type) return new Response("Not found", { status: 404 });
  return fileResponse(req, { ...file, type: file.type }, "public, max-age=3600");
}
