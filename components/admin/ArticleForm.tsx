"use client";

import Link from "next/link";
import { useActionState, useLayoutEffect, useRef, useState } from "react";
import { BodyImageButton } from "@/components/admin/BodyImageButton";
import { GalleryField } from "@/components/admin/GalleryField";
import { ImageField } from "@/components/admin/ImageField";
import { describedBy, Field, inputClass } from "@/components/admin/fields";
import { VIDEOS_FIELD } from "@/components/admin/forms";
import { typedValues, useEarlyInput } from "@/lib/early-input";
import { insertImage } from "@/lib/blocks";
import { azSlug } from "@/lib/slug";
import type { FormState } from "@/lib/validation";

export type ArticleFormValues = {
  title: string; slug: string; date: string; categories: string[]; image: string; images: string[]; author: string; body: string; videos: string; published: boolean;
};

const EMPTY: ArticleFormValues = {
  title: "", slug: "", date: new Date().toISOString().slice(0, 10), categories: ["tarix"], image: "", images: [], author: "", body: "", videos: "", published: true,
};

type Props = { action: (state: FormState, fd: FormData) => Promise<FormState>; initial?: ArticleFormValues; submitLabel: string };

/** Inputs are controlled so a failed save keeps what the admin typed. */
export function ArticleForm({ action, initial = EMPTY, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const [uploading, setUploading] = useState(false);
  const [uploadingMore, setUploadingMore] = useState(false);
  const [uploadingToBody, setUploadingToBody] = useState(false);
  const [v, setV] = useState(initial);
  const set = <K extends keyof ArticleFormValues>(k: K, val: ArticleFormValues[K]) => setV((x) => ({ ...x, [k]: val }));
  const form = useEarlyInput<HTMLFormElement>((el) => {
    const data = new FormData(el);
    setV((x) => ({
      ...x, ...typedValues(el, ["title", "slug", "date", "author", "body", "videos"]),
      categories: data.getAll("categories").map(String), published: data.has("published"),
    }));
  });
  const body = useRef<HTMLTextAreaElement>(null);
  const bodyTouched = useRef(false);
  const caret = useRef<number | null>(null);
  function putInBody(url: string) {
    const el = body.current;
    if (!el) return;
    const next = insertImage(el.value, bodyTouched.current ? el.selectionStart : el.value.length, url);
    caret.current = next.caret;
    set("body", next.text);
  }
  // Once the new text is in the box, the cursor goes to the photo's caption.
  useLayoutEffect(() => {
    if (caret.current === null) return;
    body.current?.focus();
    body.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  }, [v.body]);
  const busy = uploading || uploadingMore || uploadingToBody;
  const e = state.errors ?? {};
  const toggleCategory = (c: string) =>
    set("categories", v.categories.includes(c) ? v.categories.filter((x) => x !== c) : [...v.categories, c]);

  return (
    <form ref={form} action={formAction} className="mt-8 grid max-w-3xl gap-6" noValidate>
      {e.form && <p role="alert" className="border-l-4 border-red-800 bg-red-50 px-4 py-3 text-red-900">{e.form}</p>}

      <Field id="title" label="Başlıq" error={e.title}>
        <input id="title" name="title" value={v.title} onChange={(x) => set("title", x.target.value)} required
          aria-invalid={!!e.title} aria-describedby={describedBy("title", e.title)} className={`${inputClass} font-display text-xl`} />
      </Field>

      <Field id="slug" label="Ünvan (slug)" error={e.slug}
        hint={<>Boş qalsa başlıqdan yaranır: <code>/meqaleler/{v.slug || azSlug(v.title) || "…"}/</code></>}>
        <input id="slug" name="slug" value={v.slug} onChange={(x) => set("slug", x.target.value)} placeholder={azSlug(v.title)}
          aria-invalid={!!e.slug} aria-describedby={describedBy("slug", e.slug, true)} className={inputClass} />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="date" label="Tarix" error={e.date}>
          <input id="date" name="date" type="date" value={v.date} onChange={(x) => set("date", x.target.value)}
            aria-invalid={!!e.date} aria-describedby={describedBy("date", e.date)} className={inputClass} />
        </Field>
        <Field id="author" label="Müəllif (istəyə görə)" error={e.author}>
          <input id="author" name="author" value={v.author} onChange={(x) => set("author", x.target.value)}
            aria-invalid={!!e.author} className={inputClass} />
        </Field>
      </div>

      <fieldset className="grid gap-2">
        <legend className="text-sm font-medium text-ink/80">Bölmə</legend>
        <div className="flex flex-wrap gap-5">
          {[["tarix", "Tariximiz"], ["medeni-irs", "Mədəni irsimiz"]].map(([value, label]) => (
            <label key={value} className="flex items-center gap-2">
              <input type="checkbox" name="categories" value={value} checked={v.categories.includes(value)} onChange={() => toggleCategory(value)} className="size-4 accent-teal" />
              {label}
            </label>
          ))}
        </div>
        {e.categories && <p role="alert" className="text-sm text-red-800">{e.categories}</p>}
      </fieldset>

      <div>
        <ImageField name="image" label="Əsas şəkil" defaultValue={v.image} onPending={setUploading} />
        {e.image && <p role="alert" className="mt-1 text-sm text-red-800">{e.image}</p>}
      </div>

      <div>
        <GalleryField name="images" defaultValue={v.images} onPending={setUploadingMore} />
        {e.images && <p role="alert" className="mt-1 text-sm text-red-800">{e.images}</p>}
      </div>

      <Field id="body" label="Mətn" error={e.body}
        hint={<>Paraqraflar arasında boş sətir qoyun. <code>## </code> ilə başlayan sətir başlıq, <code>### </code> kiçik başlıq, <code>- </code> ilə başlayan sətirlər siyahı olur. Şəkil <code>![izah](ünvan)</code> sətridir: izahı kvadrat mötərizədə yazın, yerini dəyişmək üçün sətri köçürün.</>}>
        <BodyImageButton onImage={putInBody} onPending={setUploadingToBody} />
        <textarea ref={body} onFocus={() => { bodyTouched.current = true; }} id="body" name="body" value={v.body} onChange={(x) => set("body", x.target.value)} rows={18}
          aria-invalid={!!e.body} aria-describedby={describedBy("body", e.body, true)} className={`${inputClass} font-sans leading-relaxed`} />
      </Field>

      <Field id="videos" label={VIDEOS_FIELD.label} error={e.videos} hint={VIDEOS_FIELD.hint}>
        <textarea id="videos" name="videos" value={v.videos} onChange={(x) => set("videos", x.target.value)} rows={VIDEOS_FIELD.rows}
          aria-invalid={!!e.videos} aria-describedby={describedBy("videos", e.videos, true)} className={`${inputClass} leading-relaxed`} />
      </Field>

      <label className="flex items-center gap-2">
        <input type="checkbox" name="published" checked={v.published} onChange={(x) => set("published", x.target.checked)} className="size-4 accent-teal" />
        Saytda göstər (dərc olunub)
      </label>

      <div className="flex flex-wrap items-center gap-4 border-t border-ink/15 pt-6">
        <button disabled={pending || busy} className="bg-pine px-6 py-3 font-semibold text-paper hover:bg-teal disabled:opacity-60">
          {busy ? "Şəkil yüklənir…" : pending ? "Saxlanılır…" : submitLabel}
        </button>
        <Link href="/admin/meqaleler/" className="underline hover:text-teal">Ləğv et</Link>
      </div>
    </form>
  );
}
