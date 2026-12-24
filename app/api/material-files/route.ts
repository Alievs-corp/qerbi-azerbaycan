import { after } from "next/server";
import { FILE_MESSAGES } from "@/lib/file-rules";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { cleanUpExpired, FileError, startFile } from "@/lib/submission-files";

const HOUR = 60 * 60 * 1000;

/** Announces a file of the public form ({name, size}) and returns the id its parts are sent to. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (typeof body?.name !== "string" || !Number.isInteger(body.size)) return Response.json({ error: FILE_MESSAGES.failed }, { status: 400 });
  if (!rateLimit(`files:${await clientIp()}`, 25, HOUR)) return Response.json({ error: FILE_MESSAGES.tooOften }, { status: 429 });
  after(() => cleanUpExpired().catch((e) => console.error("file cleanup failed", e)));
  try {
    return Response.json({ id: await startFile(body.name, body.size) });
  } catch (e) {
    if (e instanceof FileError) return Response.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
