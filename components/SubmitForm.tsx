"use client";

import { type ReactNode, useActionState, useState } from "react";
import { PHONE } from "@/lib/nav";
import { type Kind, KINDS } from "@/lib/submission-rules";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

type State = { ok?: boolean; errors?: Record<string, string> };
type Props = { action: (prev: State, fd: FormData) => Promise<State>; kind?: Kind };

const EMPTY = { name: "", phone: "", email: "", kind: "Foto" as Kind, place: "", description: "", link: "" };
const input =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-[var(--acc)] focus:ring-4 focus:ring-[color-mix(in_srgb,var(--acc)_20%,transparent)] aria-[invalid=true]:border-nar";

/**
 * Public "send us material" form. Text and a link only: files go through Google Drive or Dropbox.
 * Inputs are controlled so a rejected submission keeps what was typed; WhatsApp is offered with the same text.
 */
export function SubmitForm({ action, kind }: Props) {
  const [v, setV] = useState({ ...EMPTY, kind: kind ?? EMPTY.kind });
  const [state, formAction, pending] = useActionState(action, {});
  const err = state.errors ?? {};
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setV((s) => ({ ...s, [k]: e.target.value }));

  if (state.ok) {
    return (
      <div role="status" className="rounded-3xl bg-white/80 p-8 ring-1 ring-ink/5">
        <p className="text-2xl font-bold tracking-tight">Materialınız göndərildi. Redaksiya yoxladıqdan sonra sizinlə əlaqə saxlayacaq.</p>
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
        {err[name] && <p id={`${id}-error`} role="alert" className="text-sm font-medium text-nar">{err[name]}</p>}
      </div>
    );
  };

  return (
    <form action={formAction} noValidate className="relative grid gap-5 rounded-3xl bg-white/80 p-6 ring-1 ring-ink/5 backdrop-blur md:p-8">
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
      {!kind && field("link", "Link (istəyə görə)", (a) => <input {...a} value={v.link} onChange={set("link")} type="url" inputMode="url" placeholder="https://drive.google.com/…" className={input} />,
        "Fayl yükləmək olmur: fotoları və sənədləri Google Drive və ya Dropbox-a qoyub linkini bura yazın.")}

      {/* Left empty by people; bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="sf-website">Veb sayt</label>
        <input id="sf-website" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      {err.form && <p role="alert" className="rounded-xl bg-nar/10 px-4 py-3 font-medium text-nar">{err.form}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={pending} className="rounded-full bg-pine px-7 py-3.5 font-bold text-paper transition-colors hover:bg-[var(--acc)] hover:text-[var(--on-acc)] disabled:opacity-60">
          {pending ? "Göndərilir…" : "Materialı göndər"}
        </button>
        <a href={buildWhatsAppUrl(v)} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink/80 underline-offset-4 hover:underline">
          və ya WhatsApp ilə göndərin ({PHONE.display})
        </a>
      </div>
    </form>
  );
}
