import { prisma } from "@/lib/db";
import { fileResponse } from "@/lib/file-response";

/** The file of a published video or an ad. Files that belong to neither, such as those visitors send, are not found here. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const query = { where: { fileId: (await params).id }, select: { file: true } };
  const file = ((await prisma.video.findUnique(query)) ?? (await prisma.ad.findUnique(query)))?.file;
  if (!file?.ready || !file.type) return new Response("Not found", { status: 404 });
  return fileResponse(req, { ...file, type: file.type }, "public, max-age=3600");
}
