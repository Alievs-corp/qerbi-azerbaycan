"use client";

import { useEffect, useRef, useState } from "react";
import { acceptFor, checkFile, FILE_MESSAGES, formatSize, limitsFor, MAX_FILES } from "@/lib/file-rules";
import type { Kind } from "@/lib/submission-rules";
import { uploadFile } from "@/lib/upload-client";

type Item = { key: number; name: string; size: number; progress: number; id?: string; error?: string };
type Props = { kind: Kind; error?: string; onPending: (pending: boolean) => void };

/** Files of the public form. Each one uploads as soon as it is chosen, one after another; finished ones travel with the form as hidden ids. */
export function FilesField({ kind, error, onPending }: Props) {
  const [items, setItems] = useState<Item[]>([]);
  const [notice, setNotice] = useState("");
  const [over, setOver] = useState(false);
  const aborts = useRef(new Map<number, AbortController>());
  const queue = useRef(Promise.resolve());
  const nextKey = useRef(1);
  const pending = items.some((i) => !i.id && !i.error);
  useEffect(() => onPending(pending), [pending, onPending]);
  useEffect(() => {
    const running = aborts.current;
    return () => running.forEach((a) => a.abort());
  }, []);

  const patch = (key: number, change: Partial<Item>) => setItems((all) => all.map((i) => (i.key === key ? { ...i, ...change } : i)));

  function add(files: File[]) {
    const room = MAX_FILES - items.length;
    setNotice(files.length > room ? FILE_MESSAGES.tooMany : "");
    for (const file of files.slice(0, room)) {
      const key = nextKey.current++;
      const problem = checkFile(kind, file) ?? undefined;
      setItems((all) => [...all, { key, name: file.name, size: file.size, progress: 0, error: problem }]);
      if (problem) continue;
      const abort = new AbortController();
      aborts.current.set(key, abort);
      queue.current = queue.current.then(async () => {
        if (abort.signal.aborted) return;
        try {
          patch(key, { id: await uploadFile(file, { signal: abort.signal, onProgress: (progress) => patch(key, { progress }) }) });
        } catch (e) {
          patch(key, { error: e instanceof Error ? e.message : FILE_MESSAGES.failed });
        }
      });
    }
  }

  function remove(key: number) {
    aborts.current.get(key)?.abort();
    aborts.current.delete(key);
    setItems((all) => all.filter((i) => i.key !== key));
    setNotice("");
  }

  return (
    <div role="group" aria-labelledby="sf-files-label" className="grid gap-1.5">
      <p id="sf-files-label" className="text-sm font-semibold text-ink/80">Fayllar (istəyə görə)</p>
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add([...e.dataTransfer.files]); }}
        className={`grid justify-items-center gap-3 rounded-md border-2 border-dashed px-4 py-6 text-center transition-colors ${over ? "border-night bg-white" : "border-ink/25 bg-white/60"}`}
      >
        <label className="cursor-pointer rounded-full border border-ink/30 bg-white px-6 py-3 font-semibold transition-colors focus-within:ring-4 focus-within:ring-night/25 hover:border-ink">
          Fayl seçin
          <input
            type="file" multiple accept={acceptFor(kind)} aria-describedby="sf-files-hint" className="sr-only"
            onChange={(e) => { const chosen = [...(e.target.files ?? [])]; e.target.value = ""; add(chosen); }}
          />
        </label>
        <p id="sf-files-hint" className="text-sm text-ink/65">Və ya faylları bura atın. {limitsFor(kind)}. Ən çox {MAX_FILES} fayl.</p>
      </div>

      {items.length > 0 && (
        <ul className="mt-1 grid gap-2">
          {items.map((i) => {
            // The kind may have been changed since the file was chosen.
            const problem = i.error ?? checkFile(kind, i);
            const percent = Math.floor(i.progress * 100);
            return (
              <li key={i.key} className="grid gap-2 rounded-md bg-white px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="min-w-0 flex-1 truncate font-medium">{i.name}</span>
                  <span className="shrink-0 text-sm text-ink/65">{formatSize(i.size)}</span>
                  <button type="button" onClick={() => remove(i.key)} aria-label={`${i.name} faylını sil`} className="-my-2 -mr-2 grid size-10 shrink-0 place-items-center rounded-full text-xl leading-none hover:bg-ink/10">×</button>
                </div>
                {problem ? (
                  <p role="alert" className="text-sm font-medium text-red-800">{problem}</p>
                ) : i.id ? (
                  <p className="text-sm font-medium text-ink/70">✓ Yükləndi</p>
                ) : (
                  <div className="flex items-center gap-3">
                    <progress value={percent} max={100} aria-label={`${i.name} yüklənir`} className="h-2 flex-1 accent-ink" />
                    <span className="text-sm tabular-nums text-ink/70">{percent}%</span>
                  </div>
                )}
                {i.id && <input type="hidden" name="files" value={i.id} />}
              </li>
            );
          })}
        </ul>
      )}
      {(notice || error) && <p role="alert" className="text-sm font-medium text-red-800">{notice || error}</p>}
    </div>
  );
}
