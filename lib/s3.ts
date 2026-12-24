import "server-only";
import { GetObjectCommand, NoSuchKey, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

/** Admin uploads and submission files go to a private S3 bucket (Hetzner Object Storage) when S3_BUCKET is set. */
export const s3Bucket = () => process.env.S3_BUCKET || "";

let client: S3Client | undefined;
export const s3 = () =>
  (client ??= new S3Client({
    endpoint: process.env.S3_ENDPOINT,
    region: process.env.S3_REGION,
    credentials: { accessKeyId: process.env.S3_ACCESS_KEY ?? "", secretAccessKey: process.env.S3_SECRET_KEY ?? "" },
  }));

export async function putUpload(name: string, body: Uint8Array, contentType: string): Promise<void> {
  await s3().send(new PutObjectCommand({ Bucket: s3Bucket(), Key: `uploads/${name}`, Body: body, ContentType: contentType }));
}

/** The stored bytes, or null when the bucket has no such object. */
export async function getUpload(name: string): Promise<Uint8Array<ArrayBuffer> | null> {
  try {
    const res = await s3().send(new GetObjectCommand({ Bucket: s3Bucket(), Key: `uploads/${name}` }));
    return res.Body ? new Uint8Array(await res.Body.transformToByteArray()) : null;
  } catch (e) {
    if (e instanceof NoSuchKey) return null;
    throw e;
  }
}
