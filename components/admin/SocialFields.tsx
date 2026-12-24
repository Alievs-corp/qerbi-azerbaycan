"use client";

import { useRef, useState } from "react";
import { describedBy, Field, inputClass } from "@/components/admin/fields";
import { NETWORKS, SOCIAL_KEYS, type SocialKey } from "@/lib/social";

const labelOf = (k: SocialKey) => (k === "otherSocial" ? "Başqa şəbəkə" : NETWORKS[k].label);
const hintOf = (k: SocialKey) => (k === "otherSocial" ? "Saytda ünvanın adı ilə görünür, məsələn: linkedin.com" : `Məsələn: ${NETWORKS[k].example}`);

type Props = { values: Record<string, string>; errors: Record<string, string | undefined>; onChange: (name: string, value: string) => void };

/** Only the networks in use take up room; the others are picked from a list. A network without an input is saved as empty. */
export function SocialFields({ values, errors, onChange }: Props) {
  const [shown, setShown] = useState<SocialKey[]>(() => SOCIAL_KEYS.filter((k) => values[k]));
  const [choosing, setChoosing] = useState(false);
  const [added, setAdded] = useState<SocialKey>();
  const group = useRef<HTMLFieldSetElement>(null);
  const left = SOCIAL_KEYS.filter((k) => !shown.includes(k));

  function add(k: SocialKey) {
    setShown((x) => [...x, k]);
    setAdded(k);
    setChoosing(false);
  }
  function remove(k: SocialKey) {
    onChange(k, "");
    setShown((x) => x.filter((y) => y !== k));
    group.current?.focus(); // The button that had the focus is gone.
  }

  return (
    <fieldset ref={group} tabIndex={-1} className="grid gap-4 outline-none">
      <legend className="mb-1.5 text-sm font-medium text-ink/80">Sosial şəbəkə linkləri (istəyə görə)</legend>
      {shown.map((k) => (
        <Field key={k} id={k} label={labelOf(k)} error={errors[k]} hint={hintOf(k)}>
          <div className="flex items-center gap-3">
            <input id={k} name={k} value={values[k] ?? ""} onChange={(e) => onChange(k, e.target.value)} autoFocus={k === added}
              aria-invalid={!!errors[k]} aria-describedby={describedBy(k, errors[k], true)} className={inputClass} />
            <button type="button" onClick={() => remove(k)} aria-label={`${labelOf(k)} linkini sil`} className="py-2 text-sm underline hover:text-teal">Sil</button>
          </div>
        </Field>
      ))}
      {left.length > 0 && <div>
        <button type="button" onClick={() => setChoosing((x) => !x)} aria-expanded={choosing} aria-controls="social-choices"
          className="border border-ink/25 bg-white px-4 py-2 text-sm font-semibold hover:border-teal hover:text-teal">
          <span aria-hidden="true">{choosing ? "− " : "+ "}</span>Sosial şəbəkə linki əlavə et
        </button>
        <div id="social-choices" role="group" aria-label="Şəbəkəni seçin" hidden={!choosing} className="mt-3">
          <div className="flex flex-wrap gap-2">
            {left.map((k) => (
              <button key={k} type="button" onClick={() => add(k)} className="border border-ink/25 px-3 py-2 text-sm hover:border-teal hover:bg-white hover:text-teal">{labelOf(k)}</button>
            ))}
          </div>
        </div>
      </div>}
    </fieldset>
  );
}
