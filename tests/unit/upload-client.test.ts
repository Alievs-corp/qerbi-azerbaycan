import { describe, expect, it, vi } from "vitest";
import { PART_BYTES } from "@/lib/file-rules";
import { type Send, uploadFile } from "@/lib/upload-client";

const file = new File([new Uint8Array(PART_BYTES + 10)], "toy.mp4");
const run = (send: Send, signal = new AbortController().signal, onProgress = vi.fn()) => uploadFile(file, { signal, onProgress, send, wait: async () => {} });

describe("uploadFile", () => {
  it("announces the file, then sends each part and reports progress", async () => {
    const calls: [string, string, number][] = [];
    const onProgress = vi.fn();
    const id = await run(async (method, url, body, _s, onSent) => {
      calls.push([method, url, typeof body === "string" ? 0 : body.size]);
      if (typeof body !== "string") onSent(body.size);
      return { status: 200, body: { id: "abc" } };
    }, undefined, onProgress);
    expect(id).toBe("abc");
    expect(calls).toEqual([["POST", "/api/material-files/", 0], ["PUT", "/api/material-files/abc/?part=1", PART_BYTES], ["PUT", "/api/material-files/abc/?part=2", 10]]);
    expect(onProgress).toHaveBeenLastCalledWith(1);
  });
  it("sends a part again after a lost connection or server trouble", async () => {
    let tries = 0;
    const id = await run(async (method) => {
      if (method === "PUT" && ++tries === 1) throw new Error("connection");
      return tries === 2 ? { status: 502, body: {} } : { status: 200, body: { id: "abc" } };
    });
    expect([id, tries]).toEqual(["abc", 4]);
  });
  it("gives up at once on a refusal, with the server's words", async () => {
    const send = vi.fn<Send>(async () => ({ status: 400, body: { error: "Bu fayl növü qəbul edilmir" } }));
    await expect(run(send)).rejects.toThrow("Bu fayl növü qəbul edilmir");
    expect(send).toHaveBeenCalledTimes(1);
  });
  it("gives up after four tries", async () => {
    const send = vi.fn<Send>(async () => Promise.reject(new Error("connection")));
    await expect(run(send)).rejects.toThrow("Fayl yüklənmədi. Yenidən cəhd edin.");
    expect(send).toHaveBeenCalledTimes(4);
  });
  it("stops when the file is removed", async () => {
    const abort = new AbortController();
    const send = vi.fn<Send>(async () => { abort.abort(); return { status: 200, body: { id: "abc" } }; });
    await expect(run(send, abort.signal)).rejects.toThrow();
    expect(send).toHaveBeenCalledTimes(1);
  });
});
