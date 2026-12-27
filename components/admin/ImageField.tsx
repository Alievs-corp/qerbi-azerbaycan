"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { uploadImage } from "@/app/actions/upload";
import { withBase } from "@/lib/base";
import { ACCEPT_IMAGES, MAX_IMAGE_BYTES, UPLOAD_MESSAGES } from "@/lib/upload-rules";

type Props = { name: string; defaultValue?: string; label?: string; onPending?: (pending: boolean) => void; /** preview the whole picture in its own shape */ whole?: boolean };

/** Image picker for admin forms: uploads on choose, previews, and keeps the URL in a hidden input named `name`. `onPending` lets the form hold back saving until the photo is in. */
export function ImageField({ name, defaultValue = "", label = "Şəkil", onPending, whole = false }: Props) {
  const [url, setUrl] = useState(defaultValue);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const inputId = useId();
  useEffect(() => onPending?.(pending), [pending, onPending]);

  function onChoose(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) return setError(UPLOAD_MESSAGES.tooBig);
    const fd = new FormData();
    fd.set("file", file);
    startTransition(async () => {
      const res = await uploadImage(fd).catch(() => ({ url: undefined, error: UPLOAD_MESSAGES.failed }));
      if (res.url) {
        setUrl(res.url);
        setError("");
      } else setError(res.error ?? UPLOAD_MESSAGES.badType);
    });
  }

  return (
    <fieldset className="grid gap-3">
      <legend className="text-sm font-medium text-ink/80">{label}</legend>
      <input type="hidden" name={name} value={url} />
      {url ? (
        <img src={withBase(url)} alt="" className={whole ? "max-h-80 max-w-full border border-ink/15 object-contain" : "aspect-[4/3] w-full max-w-xs border border-ink/15 object-cover"} />
      ) : (
        <p className="text-sm text-ink/60">Şəkil yoxdur.</p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor={inputId} className="cursor-pointer bg-pine px-4 py-2 text-sm font-semibold text-paper hover:bg-teal">
          {pending ? "Yüklənir…" : url ? "Başqa şəkil seç" : "Şəkil seç"}
        </label>
        <input id={inputId} type="file" accept={ACCEPT_IMAGES} onChange={onChoose} disabled={pending} aria-label="Şəkil yüklə" className="sr-only" />
        {url && <button type="button" onClick={() => setUrl("")} className="text-sm underline hover:text-teal">Şəkli sil</button>}
      </div>
      <p className="text-xs text-ink/60">JPG, PNG və ya WEBP, ən çox 4 MB.</p>
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
    </fieldset>
  );
}
