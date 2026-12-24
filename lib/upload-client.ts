import { withBase } from "./base";
import { FILE_MESSAGES, PART_BYTES, partCount } from "./file-rules";

type Reply = { status: number; body: { id?: string; error?: string } };
/** Sends one request; rejects when the connection breaks. */
export type Send = (method: string, url: string, body: Blob | string, signal: AbortSignal, onSent: (bytes: number) => void) => Promise<Reply>;

/** XMLHttpRequest, because fetch cannot tell how much of a body has been sent. */
const sendXhr: Send = (method, url, body, signal, onSent) =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const abort = () => xhr.abort();
    signal.addEventListener("abort", abort);
    xhr.open(method, withBase(url));
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => onSent(e.loaded);
    xhr.onload = () => resolve({ status: xhr.status, body: xhr.response ?? {} });
    xhr.onerror = xhr.onabort = () => reject(new Error("connection"));
    xhr.onloadend = () => signal.removeEventListener("abort", abort);
    xhr.send(body);
  });

const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const RETRY_AFTER = [1000, 3000, 8000];

type Options = { signal: AbortSignal; onProgress: (fraction: number) => void; send?: Send; wait?: (ms: number) => Promise<void> };

/** Uploads a file part by part and returns its id. A part lost to a bad connection is sent again. Rejects with a message for the visitor. */
export async function uploadFile(file: File, { signal, onProgress, send = sendXhr, wait = pause }: Options): Promise<string> {
  async function request(method: string, url: string, body: Blob | string, onSent: (bytes: number) => void = () => {}) {
    for (let attempt = 0; ; attempt++) {
      signal.throwIfAborted();
      const res = await send(method, url, body, signal, onSent).catch(() => null);
      if (res && res.status >= 200 && res.status < 300) return res.body;
      // A refusal (4xx) stays a refusal; only lost connections and server trouble are worth another try.
      if ((res && res.status < 500) || attempt >= RETRY_AFTER.length) throw new Error(res?.body.error ?? FILE_MESSAGES.failed);
      await wait(RETRY_AFTER[attempt]);
    }
  }

  const { id } = await request("POST", "/api/material-files/", JSON.stringify({ name: file.name, size: file.size }));
  for (let n = 1; n <= partCount(file.size); n++) {
    const from = (n - 1) * PART_BYTES;
    await request("PUT", `/api/material-files/${id}/?part=${n}`, file.slice(from, from + PART_BYTES), (sent) => onProgress(Math.min(1, (from + sent) / file.size)));
  }
  return id!;
}
