"use client";

import { type ReactNode, useActionState, useState } from "react";
import { FilesField } from "@/components/FilesField";
import { withBase } from "@/lib/base";
import type { ContactInfo } from "@/lib/contact";
import { typedValues, useEarlyInput } from "@/lib/early-input";
import { type Kind, KINDS } from "@/lib/submission-rules";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

type State = { ok?: boolean; errors?: Record<string, string> };
type Props = { action: (prev: State, fd: FormData) => Promise<State>; kind?: Kind; contact: ContactInfo };

const EMPTY = { name: "", phone: "", email: "", kind: "Foto" as Kind, place: "", description: "", link: "", youtube: "" };
const input =
  "w-full rounded-md border border-ink/15 bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-night focus:ring-4 focus:ring-night/15 aria-[invalid=true]:border-red-700";

/**
 * Public "send us material" form. Files upload while the form is being filled in; anything bigger goes as a link.
 * Inputs are controlled so a rejected submission keeps what was typed; WhatsApp is offered with the same text.
 */
export function SubmitForm({ action, kind, contact }: Props) {
  const [v, setV] = useState({ ...EMPTY, kind: kind ?? EMPTY.kind });
  const [uploading, setUploading] = useState(false);
  const [state, formAction, pending] = useActionState(action, {});
  const form = useEarlyInput<HTMLFormElement>((el) => setV((s) => ({ ...s, ...typedValues(el, Object.keys(EMPTY)) })));
  const err = state.errors ?? {};
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setV((s) => ({ ...s, [k]: e.target.value }));

  if (state.ok) {
    return (
      <div role="status" className="rounded-xl bg-bone p-8 text-ink">
        <p className="font-display text-3xl leading-tight text-ink">Materialınız göndərildi. Redaksiya yoxladıqdan sonra sizinlə əlaqə saxlayacaq.</p>
      </div>
    );
  }

  const field = (name: keyof typeof EMPTY, label: string, control: (aria: object) => ReactNode, hint?: ReactNode) => {
    const id = `sf-${name}`;
    const aria = {
      id, name, "aria-invalid": err[name] ? true : undefined,
      "aria-describedby": [hint && `${id}-hint`, err[name] && `${id}-error`].filter(Boolean).join(" ") || undefined,
    };
    return (
      <div className="grid gap-1.5">
        <label htmlFor={id} className="text-sm font-semibold text-ink/80">{label}</label>
        {control(aria)}
        {hint && <p id={`${id}-hint`} className="text-sm text-ink/60">{hint}</p>}
        {err[name] && <p id={`${id}-error`} role="alert" className="text-sm font-medium text-red-800">{err[name]}</p>}
      </div>
    );
  };

  return (
    <form ref={form} data-reveal="rise" action={formAction} noValidate className="relative grid gap-5 rounded-xl bg-bone p-6 text-ink md:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        {field("name", "Adınız", (a) => <input {...a} value={v.name} onChange={set("name")} autoComplete="name" required className={input} />)}
        {field("phone", "Telefon", (a) => <input {...a} value={v.phone} onChange={set("phone")} type="tel" autoComplete="tel" required className={input} />)}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {field("email", "E-poçt (istəyə görə)", (a) => <input {...a} value={v.email} onChange={set("email")} type="email" autoComplete="email" className={input} />)}
        {kind
          ? <input type="hidden" name="kind" value={kind} />
          : field("kind", "Materialın növü", (a) => (
              <select {...a} value={v.kind} onChange={set("kind")} className={input}>
                {KINDS.map((k) => <option key={k}>{k}</option>)}
              </select>
            ))}
      </div>
      {!kind && field("place", "Hansı kənd və ya mahal (istəyə görə)", (a) => <input {...a} value={v.place} onChange={set("place")} placeholder="Məsələn: Göyçə, Ağkilsə" className={input} />)}
      {field("description", kind ? "Müraciətiniz" : "Material haqqında", (a) => <textarea {...a} value={v.description} onChange={set("description")} rows={6} required className={input} />)}
      {!kind && <FilesField kind={v.kind} error={err.files} onPending={setUploading} />}
      {!kind && field("youtube", "YouTube linki (istəyə görə)", (a) => <input {...a} value={v.youtube} onChange={set("youtube")} type="url" inputMode="url" placeholder="https://youtu.be/…" className={input} />,
        "Videonuz YouTube-dadırsa, linkini bura yapışdırın.")}
      {!kind && field("link", "Başqa link (istəyə görə)", (a) => <input {...a} value={v.link} onChange={set("link")} type="url" inputMode="url" placeholder="https://drive.google.com/…" className={input} />,
        "Faylınız daha böyükdürsə, onu Google Drive və ya Dropbox-a qoyub linkini bura yazın.")}

      {/* Left empty by people; bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="sf-website">Veb sayt</label>
        <input id="sf-website" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      {err.form && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-medium text-red-800">{err.form}</p>}
      {/* In a new tab, so nothing typed or uploaded is lost. */}
      <p className="text-sm text-ink/70">
        Məlumatlarınızı yalnız materialı yoxlamaq və sizinlə əlaqə saxlamaq üçün istifadə edirik.{" "}
        <a href={withBase("/mexfilik/")} target="_blank" rel="noopener" aria-label="Məxfilik haqqında ətraflı (yeni pəncərədə açılır)" className="font-semibold underline underline-offset-4">Ətraflı</a>
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={pending || uploading} className="caps rounded-full bg-ink px-8 py-4 text-bone transition-colors hover:bg-coal disabled:opacity-60">
          {pending ? "Göndərilir…" : uploading ? "Fayl yüklənir…" : "Materialı göndər"}
        </button>
        <a href={buildWhatsAppUrl(v, contact.whatsappUrl)} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink/80 underline-offset-4 hover:underline">
          və ya WhatsApp ilə göndərin
        </a>
      </div>
    </form>
  );
}
