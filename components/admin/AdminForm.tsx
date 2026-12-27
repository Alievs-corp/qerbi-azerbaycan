"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { AdMediaField } from "@/components/admin/AdMediaField";
import { CheckField } from "@/components/admin/CheckField";
import { ImageField } from "@/components/admin/ImageField";
import { PagesField } from "@/components/admin/PagesField";
import { VideoField } from "@/components/admin/VideoField";
import { describedBy, Field, inputClass } from "@/components/admin/fields";
import type { FieldDef } from "@/components/admin/forms";
import { SocialFields } from "@/components/admin/SocialFields";
import { typedValues, useEarlyInput } from "@/lib/early-input";
import { azSlug } from "@/lib/slug";
import { SOCIAL_KEYS } from "@/lib/social";
import type { FormState } from "@/lib/validation";

/** Kinds that keep their own state. */
const OWN_STATE = new Set<FieldDef["kind"]>(["image", "video", "pages", "ad", "check"]);

type Props = {
  fields: FieldDef[];
  initial: Record<string, string>;
  action: (state: FormState, fd: FormData) => Promise<FormState>;
  submitLabel: string;
  cancelHref: string;
};

/** Generic admin form with controlled inputs (a failed save keeps what was typed). */
export function AdminForm({ fields, initial, action, submitLabel, cancelHref }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const [uploading, setUploading] = useState(false);
  const [v, setV] = useState(initial);
  const form = useEarlyInput<HTMLFormElement>((el) =>
    setV((x) => ({ ...x, ...typedValues(el, fields.filter((f) => !OWN_STATE.has(f.kind)).flatMap((f) => (f.kind === "socials" ? SOCIAL_KEYS : f.name))) })));
  const e = state.errors ?? {};
  const set = (k: string, val: string) => setV((x) => ({ ...x, [k]: val }));

  return (
    <form ref={form} action={formAction} className="mt-8 grid max-w-3xl gap-6" noValidate>
      {e.form && <p role="alert" className="border-l-4 border-red-800 bg-red-50 px-4 py-3 text-red-900">{e.form}</p>}
      {fields.map((f) => {
        const err = e[f.name];
        if (f.kind === "video") return <VideoField key={f.name} initial={initial} errors={e} onPending={setUploading} />;
        if (f.kind === "pages") return <PagesField key={f.name} name={f.name} initial={initial[f.name] ?? ""} error={err} {...(f.groups && { groups: f.groups, hint: String(f.hint ?? "") })} />;
        if (f.kind === "ad") return <AdMediaField key={f.name} initial={initial} errors={e} onPending={setUploading} />;
        if (f.kind === "check") return <CheckField key={f.name} name={f.name} label={f.label} initial={initial[f.name] === "on"} />;
        if (f.kind === "image") {
          return (
            <div key={f.name}>
              <ImageField name={f.name} defaultValue={v[f.name]} label={f.label} onPending={setUploading} />
              {err && <p role="alert" className="mt-1 text-sm text-red-800">{err}</p>}
            </div>
          );
        }
        if (f.kind === "socials") return <SocialFields key={f.name} values={v} errors={e} onChange={set} />;
        const auto = f.kind === "slug" && f.from ? azSlug(v[f.from] ?? "") : "";
        const hint = f.kind === "slug" ? <>Boş qalsa addan yaranır: <code>{f.path}{v[f.name] || auto || "…"}/</code></> : f.hint;
        const common = {
          id: f.name, name: f.name, value: v[f.name] ?? "",
          "aria-invalid": !!err, "aria-describedby": describedBy(f.name, err, !!hint),
        };
        return (
          <Field key={f.name} id={f.name} label={f.label} error={err} hint={hint}>
            {f.kind === "textarea" ? (
              <textarea {...common} rows={f.rows ?? 12} onChange={(x) => set(f.name, x.target.value)} className={`${inputClass} leading-relaxed`} />
            ) : (
              <input {...common} type={f.kind === "date" ? "date" : undefined} placeholder={auto || undefined} onChange={(x) => set(f.name, x.target.value)}
                className={`${inputClass} ${f.large ? "font-display text-xl" : ""}`} />
            )}
          </Field>
        );
      })}
      <div className="flex flex-wrap items-center gap-4 border-t border-ink/15 pt-6">
        <button disabled={pending || uploading} className="bg-pine px-6 py-3 font-semibold text-paper hover:bg-teal disabled:opacity-60">
          {uploading ? (fields.some((f) => f.kind === "ad") ? "Fayl yüklənir…" : fields.some((f) => f.kind === "video") ? "Video yüklənir…" : "Şəkil yüklənir…") : pending ? "Saxlanılır…" : submitLabel}
        </button>
        <Link href={cancelHref} className="underline hover:text-teal">Ləğv et</Link>
      </div>
    </form>
  );
}
