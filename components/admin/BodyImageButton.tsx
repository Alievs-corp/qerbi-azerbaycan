"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { uploadImage } from "@/app/actions/upload";
import { ACCEPT_IMAGES, MAX_IMAGE_BYTES, UPLOAD_MESSAGES } from "@/lib/upload-rules";

type Props = { onImage: (url: string) => void; onPending?: (pending: boolean) => void };

/** Uploads one photo and hands its URL over, to be written into the text. */
export function BodyImageButton({ onImage, onPending }: Props) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const inputId = useId();
  useEffect(() => onPending?.(pending), [pending, onPending]);

  function onChoose(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) return setError(UPLOAD_MESSAGES.tooBig);
    setError("");
    const fd = new FormData();
    fd.set("file", file);
    startTransition(async () => {
      const res = await uploadImage(fd).catch(() => ({ url: undefined, error: UPLOAD_MESSAGES.failed }));
      if (res.url) onImage(res.url);
      else setError(res.error ?? UPLOAD_MESSAGES.failed);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label htmlFor={inputId} className="cursor-pointer bg-pine px-4 py-2 text-sm font-semibold text-paper hover:bg-teal">
        {pending ? "Yüklənir…" : "Mətnə şəkil qoy"}
      </label>
      <input id={inputId} type="file" accept={ACCEPT_IMAGES} onChange={onChoose} disabled={pending} aria-label="Mətnə şəkil yüklə" className="sr-only" />
      <span className="text-xs text-ink/60">Şəkil kursorun olduğu yerə düşür. JPG, PNG və ya WEBP, ən çox 4 MB.</span>
      {error && <p role="alert" className="w-full text-sm text-red-800">{error}</p>}
    </div>
  );
}
