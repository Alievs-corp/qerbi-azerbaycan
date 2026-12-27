"use client";

import { useEffect, useRef, useState } from "react";
import { uploadImage } from "@/app/actions/upload";
import { describedBy, Field, inputClass } from "@/components/admin/fields";
import { withBase } from "@/lib/base";
import { acceptFor, checkFile, FILE_MESSAGES, formatSize, limitsFor } from "@/lib/file-rules";
import { uploadFile } from "@/lib/upload-client";
import { capturePoster } from "@/lib/video-poster";

const SOURCES = [["fayl", "Fayl yüklə"], ["youtube", "YouTube linki"]] as const;
type Source = (typeof SOURCES)[number][0];
type Uploading = { name: string; size: number; progress: number };
type Props = { initial: Record<string, string>; errors: Record<string, string>; onPending: (pending: boolean) => void; /** no choice of YouTube, and no `source` in the form */ fileOnly?: boolean };

/** Uploads the still; a video without one is still a good video, so any trouble only means no still. */
async function savePoster(still: Blob): Promise<string> {
  const fd = new FormData();
  fd.set("file", new File([still], "poster.jpg", { type: "image/jpeg" }));
  return (await uploadImage(fd).catch(() => null))?.url ?? "";
}

/** Where a video comes from: a file, uploaded as soon as it is chosen, or a YouTube link. Travels with the form as `source`, `file`, `poster` and `link`. */
export function VideoField({ initial, errors, onPending, fileOnly = false }: Props) {
  const [source, setSource] = useState<Source>(!fileOnly && initial.source === "youtube" ? "youtube" : "fayl");
  const [link, setLink] = useState(initial.link ?? "");
  const [saved, setSaved] = useState({ file: initial.file ?? "", poster: initial.poster ?? "" });
  const [uploading, setUploading] = useState<Uploading | null>(null);
  const [fresh, setFresh] = useState(false);
  const [unplayable, setUnplayable] = useState(false);
  const [problem, setProblem] = useState("");
  const running = useRef<AbortController | null>(null);
  const pending = !!uploading && source === "fayl";
  useEffect(() => onPending(pending), [pending, onPending]);
  useEffect(() => () => running.current?.abort(), []);

  async function choose(file: File) {
    const wrong = checkFile("Video", file);
    setProblem(wrong ?? "");
    if (wrong) return;
    running.current?.abort();
    const { signal } = (running.current = new AbortController());
    setUnplayable(false);
    setUploading({ name: file.name, size: file.size, progress: 0 });
    try {
      const [{ still, playable }, id] = await Promise.all([
        capturePoster(file),
        uploadFile(file, { signal, onProgress: (progress) => !signal.aborted && setUploading((u) => u && { ...u, progress }) }),
      ]);
      const poster = still ? await savePoster(still) : "";
      if (signal.aborted) return;
      setSaved({ file: id, poster });
      setUnplayable(!playable);
      setFresh(true);
    } catch (e) {
      if (signal.aborted) return;
      setProblem(e instanceof Error ? e.message : FILE_MESSAGES.failed);
    }
    setUploading(null);
  }

  function cancel() {
    running.current?.abort();
    setUploading(null);
  }

  const percent = Math.floor((uploading?.progress ?? 0) * 100);
  const fileError = problem || errors.file;
  return (
    <div className="grid gap-4">
      {!fileOnly && <input type="hidden" name="source" value={source} />}
      <input type="hidden" name="file" value={saved.file} />
      <input type="hidden" name="poster" value={saved.poster} />
      {!fileOnly && <div role="group" aria-label="Video haradandır?" className="flex flex-wrap gap-2">
        {SOURCES.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={source === key} onClick={() => setSource(key)}
            className="border border-ink/25 bg-white px-4 py-2 text-sm font-semibold hover:border-ink aria-pressed:border-pine aria-pressed:bg-teal aria-pressed:text-paper">
            {label}
          </button>
        ))}
      </div>}

      {source === "youtube" ? (
        <Field id="link" label="YouTube linki" error={errors.link} hint="Videonun YouTube ünvanını yapışdırın. Məsələn: https://youtu.be/…">
          <input id="link" name="link" value={link} onChange={(e) => setLink(e.target.value)} className={inputClass}
            aria-invalid={!!errors.link} aria-describedby={describedBy("link", errors.link, true)} />
        </Field>
      ) : (
        <div className="grid gap-3">
          {saved.file && !uploading && (
            <video key={saved.file} controls preload="metadata" src={withBase(`/admin/files/${saved.file}/`)} poster={saved.poster ? withBase(saved.poster) : undefined}
              aria-label="Seçilmiş video" className="aspect-video w-full max-w-md bg-ink object-contain" />
          )}
          {uploading ? (
            <div className="grid max-w-md gap-2">
              <p className="flex justify-between gap-3 text-sm">
                <span className="min-w-0 truncate font-medium">{uploading.name}</span>
                <span className="shrink-0 text-ink/65">{formatSize(uploading.size)}</span>
              </p>
              <div className="flex items-center gap-3">
                <progress value={percent} max={100} aria-label="Video yüklənir" className="h-2 flex-1 accent-teal" />
                <span className="text-sm tabular-nums text-ink/70">{percent}%</span>
                <button type="button" onClick={cancel} className="text-sm underline hover:text-teal">Dayandır</button>
              </div>
            </div>
          ) : (
            <label className="w-fit cursor-pointer bg-pine px-4 py-2 text-sm font-semibold text-paper focus-within:ring-2 focus-within:ring-teal focus-within:ring-offset-2 hover:bg-teal">
              {saved.file ? "Başqa video seç" : "Video seç"}
              <input type="file" accept={acceptFor("Video")} aria-label="Video faylı seç" className="sr-only"
                onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void choose(file); }} />
            </label>
          )}
          {fresh && !uploading && <p className="text-sm font-medium text-ink/70">✓ Yükləndi</p>}
          {unplayable && !uploading && (
            <p role="status" className="border-l-4 border-amber-600 bg-amber-50 px-3 py-2 text-sm text-ink">
              Brauzer bu videonu oynada bilmir. Saytda da bəzi ziyarətçilərdə açılmaya bilər. Mümkünsə, MP4 formatında yükləyin.
            </p>
          )}
          <p className="text-xs text-ink/60">{limitsFor("Video")}. Ən etibarlısı MP4-dür.</p>
          {fileError && !uploading && <p role="alert" className="text-sm text-red-800">{fileError}</p>}
        </div>
      )}
    </div>
  );
}
