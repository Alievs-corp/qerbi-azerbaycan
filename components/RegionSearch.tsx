"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { useEarlyInput } from "@/lib/early-input";
import { azSlug } from "@/lib/slug";

export type SearchItem = { name: string; href: string; summary: string; kind: "mahal" | "kənd" };

/** Finds regions and villages by name; ignores case and Azerbaijani diacritics (goyce → Göyçə). */
export function RegionSearch({ items }: { items: SearchItem[] }) {
  const [q, setQ] = useState("");
  const box = useEarlyInput<HTMLInputElement>((el) => setQ(el.value));
  const id = useId();
  const needle = azSlug(q);
  const hits = needle ? items.filter((i) => azSlug(i.name).includes(needle)).slice(0, 30) : [];
  return (
    <div>
      <label data-reveal="rise" htmlFor={id} className="block font-display text-2xl">Mahal və ya kənd axtarın</label>
      <input ref={box} id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Məsələn: Göyçə, Cil, Ağkilsə"
        className="mt-3 block w-full max-w-xl border-b border-bone/40 bg-transparent py-3 text-xl outline-none placeholder:text-bone/40 focus:border-amber" />
      {needle && (
        <div aria-live="polite" className="mt-6">
          {hits.length === 0 ? (
            <p className="text-bone/70">Heç nə tapılmadı</p>
          ) : (
            <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
              {hits.map((h) => (
                <li key={h.href}>
                  <Link href={h.href} className="group block">
                    <span className="font-display text-2xl transition-colors duration-300 group-hover:text-amber">{h.name}</span>{" "}
                    <span className="text-sm text-bone/60">{h.kind}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
