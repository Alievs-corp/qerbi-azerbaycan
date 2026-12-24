import { FILE_MESSAGES } from "@/lib/file-rules";
import { expectPart, FileError, storePart } from "@/lib/submission-files";

/** Takes one part (?part=1…) of an announced file as the raw body. */
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = Number(new URL(req.url).searchParams.get("part"));
  try {
    // Checked before reading, so nobody can make the server hold more than one part.
    const { length } = await expectPart(id, n);
    if (Number(req.headers.get("content-length")) !== length) throw new FileError(FILE_MESSAGES.failed);
    return Response.json({ done: await storePart(id, n, new Uint8Array(await req.arrayBuffer())) });
  } catch (e) {
    if (e instanceof FileError) return Response.json({ error: e.message }, { status: e.status });
    console.error("file part failed", e);
    return Response.json({ error: FILE_MESSAGES.failed }, { status: 500 });
  }
}
