"use client";

import { useEffect, useState } from "react";
import { describedBy, Field, inputClass } from "@/components/admin/fields";
import { ImageField } from "@/components/admin/ImageField";
import { VideoField } from "@/components/admin/VideoField";

const SOURCES = [["fayl", "Video faylı"], ["link", "Sosial şəbəkə linki"], ["sekil", "Şəkil"]] as const;
type Source = (typeof SOURCES)[number][0];
type Props = { initial: Record<string, string>; errors: Record<string, string>; onPending: (pending: boolean) => void };

/** What an ad shows: a video file, a video on a social network, or a picture. All stay mounted, so changing one's mind loses no upload; `source` says which counts. */
export function AdMediaField({ initial, errors, onPending }: Props) {
  const [source, setSource] = useState<Source>(SOURCES.find(([key]) => key === initial.source)?.[0] ?? "fayl");
  const [embed, setEmbed] = useState(initial.embed ?? "");
  const [video, setVideo] = useState(false);
  const [image, setImage] = useState(false);
  const pending = source === "fayl" ? video : source === "sekil" && image;
  useEffect(() => onPending(pending), [pending, onPending]);
  return (
    <div className="grid gap-4">
      <input type="hidden" name="source" value={source} />
      <div role="group" aria-label="Reklam nədir?" className="flex flex-wrap gap-2">
        {SOURCES.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={source === key} onClick={() => setSource(key)}
            className="border border-ink/25 bg-white px-4 py-2 text-sm font-semibold hover:border-ink aria-pressed:border-pine aria-pressed:bg-teal aria-pressed:text-paper">
            {label}
          </button>
        ))}
      </div>
      <div hidden={source !== "fayl"}><VideoField fileOnly initial={initial} errors={errors} onPending={setVideo} /></div>
      <div hidden={source !== "link"}>
        <Field id="embed" label="Videonun linki" error={errors.embed}
          hint="YouTube, TikTok, Instagram və ya Facebook videosunda «Paylaş» → «Linki köçür» edib bura yapışdırın. Video hamıya açıq olmalıdır. YouTube və TikTok səssiz özü oynayır, Instagram və Facebook-da ziyarətçi oynatma düyməsini basır. Instagram dik yer üçün uyğundur və öz kartı kimi görünür, bəzi videolar isə yalnız Instagram-da açılır.">
          <input id="embed" name="embed" value={embed} onChange={(e) => setEmbed(e.target.value)} className={inputClass} inputMode="url" placeholder="https://"
            aria-invalid={!!errors.embed} aria-describedby={describedBy("embed", errors.embed, true)} />
        </Field>
      </div>
      <div hidden={source !== "sekil"}>
        <ImageField whole name="image" defaultValue={initial.image} label="Reklam şəkli" onPending={setImage} />
        {errors.image && <p role="alert" className="mt-1 text-sm text-red-800">{errors.image}</p>}
      </div>
    </div>
  );
}
