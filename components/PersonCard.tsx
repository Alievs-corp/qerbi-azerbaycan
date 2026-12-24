import Link from "next/link";
import { photo } from "@/lib/photo";
import type { Person } from "@/lib/types";

export function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0).toLocaleUpperCase("az")).join("");
}

export function PersonCard({ person }: { person: Person }) {
  return (
    <Link href={`/sexsiyyetler/${person.slug}/`} className="group block">
      <div className="photo-in portrait aspect-[3/4] overflow-hidden rounded-md bg-smoke">
        {person.image ? (
          <img {...photo(person.image, "(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw")} alt="" loading="lazy"
            className="h-full w-full object-cover object-top transition duration-700" />
        ) : (
          <div aria-hidden="true" className="flex h-full items-center bg-smoke justify-center text-7xl font-medium text-bone/30">
            {initials(person.name)}
          </div>
        )}
      </div>
      <div className="mt-3 border-t border-bone/20 pt-3">
        <h3 className="card-title break-words text-base font-medium leading-tight sm:text-lg">{person.name}</h3>
        {person.years && <p className="caps mt-1.5 text-bone/55">{person.years}</p>}
        {person.excerpt && <p className="mt-2 line-clamp-3 text-[0.9rem] text-bone/65">{person.excerpt}</p>}
      </div>
    </Link>
  );
}
