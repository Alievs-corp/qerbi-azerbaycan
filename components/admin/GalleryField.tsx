"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { uploadImage } from "@/app/actions/upload";
import { withBase } from "@/lib/base";
import { ACCEPT_IMAGES, MAX_GALLERY_IMAGES, MAX_IMAGE_BYTES, UPLOAD_MESSAGES } from "@/lib/upload-rules";

type Props = { name: string; defaultValue?: string[]; onPending?: (pending: boolean) => void };

/** Several photos for one article: uploads on choose and keeps each URL in a hidden input named `name`. */
export function GalleryField({ name, defaultValue = [], onPending }: Props) {
  const [urls, setUrls] = useState(defaultValue);
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();
  const inputId = useId();
  useEffect(() => onPending?.(pending), [pending, onPending]);

  function onChoose(e: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])];
    e.target.value = "";
    if (!files.length) return;
    if (urls.length + files.length > MAX_GALLERY_IMAGES) return setErrors([UPLOAD_MESSAGES.tooMany]);
    setErrors([]);
    startTransition(async () => {
      // One request per photo: the server accepts about 4 MB at a time.
      for (const file of files) {
        const fd = new FormData();
        fd.set("file", file);
        const res = file.size > MAX_IMAGE_BYTES
          ? { url: undefined, error: UPLOAD_MESSAGES.tooBig }
          : await uploadImage(fd).catch(() => ({ url: undefined, error: UPLOAD_MESSAGES.failed }));
        if (res.url) setUrls((x) => [...x, res.url]);
        else setErrors((x) => [...x, `${file.name}: ${res.error}`]);
      }
    });
  }

  return (
    <fieldset className="grid gap-3">
      <legend className="text-sm font-medium text-ink/80">Əlavə şəkillər (istəyə görə)</legend>
      {urls.length > 0 && (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {urls.map((url, i) => (
            <li key={url}>
              <input type="hidden" name={name} value={url} />
              <img src={withBase(url)} alt="" className="aspect-[4/3] w-full border border-ink/15 object-cover" />
              <button type="button" onClick={() => setUrls((x) => x.filter((u) => u !== url))} aria-label={`${i + 1}-ci əlavə şəkli sil`}
                className="mt-1 text-sm underline hover:text-teal">Sil</button>
            </li>
          ))}
        </ul>
      )}
      <div>
        <label htmlFor={inputId} className="inline-block cursor-pointer bg-pine px-4 py-2 text-sm font-semibold text-paper hover:bg-teal">
          {pending ? "Yüklənir…" : "Şəkillər əlavə et"}
        </label>
        <input id={inputId} type="file" multiple accept={ACCEPT_IMAGES} onChange={onChoose} disabled={pending} aria-label="Əlavə şəkillər yüklə" className="sr-only" />
      </div>
      <p className="text-xs text-ink/60">Mətnin altında görünür. Bir neçəsini birdən seçmək olar: JPG, PNG və ya WEBP, hər biri ən çox 4 MB, cəmi {MAX_GALLERY_IMAGES} şəkil.</p>
      {errors.length > 0 && <div role="alert" className="text-sm text-red-800">{errors.map((x, i) => <p key={i}>{x}</p>)}</div>}
    </fieldset>
  );
}
