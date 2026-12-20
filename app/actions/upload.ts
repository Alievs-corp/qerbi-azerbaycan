"use server";

import { requireAdmin } from "@/lib/auth/guard";
import { saveImage, UploadError } from "@/lib/upload";
import { UPLOAD_MESSAGES } from "@/lib/upload-rules";

export type UploadResult = { url: string; error?: undefined } | { url?: undefined; error: string };

export async function uploadImage(formData: FormData): Promise<UploadResult> {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File)) return { error: UPLOAD_MESSAGES.empty };
  try {
    return { url: await saveImage(file) };
  } catch (e) {
    if (e instanceof UploadError) return { error: e.message };
    throw e;
  }
}
