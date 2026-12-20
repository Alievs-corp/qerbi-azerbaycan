import Link from "next/link";
import { withBase } from "@/lib/base";
import type { Person } from "@/lib/types";

export function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0).toLocaleUpperCase("az")).join("");
}

export function PersonCard({ person }: { person: Person }) {
  return (
    <Link href={`/sexsiyyetler/${person.slug}/`} className="group block">
      <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-wine-soft">
        {person.image ? (
          <img src={withBase(person.image)} alt="" loading="lazy"
            className="h-full w-full object-cover grayscale-[35%] transition duration-700 group-hover:grayscale-0" />
        ) : (
          <div aria-hidden="true" className="flex h-full items-center justify-center font-display text-7xl text-gold/60">
            {initials(person.name)}
          </div>
        )}
      </div>
      {person.years && <p className="caps mt-4 text-[0.7rem] text-gold">{person.years}</p>}
      <h3 className="mt-1.5 font-display text-3xl leading-tight group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{person.name}</h3>
      {person.excerpt && <p className="mt-2 line-clamp-3 text-[0.95rem] text-cream/70">{person.excerpt}</p>}
    </Link>
  );
}
