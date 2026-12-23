import Link from "next/link";
import { withBase } from "@/lib/base";
import type { Person } from "@/lib/types";

export const stripPeople = (people: Person[]) => people.filter((p) => p.image);

/**
 * A slowly drifting row of portraits with small captions. The row is drawn twice so the loop is seamless; the second copy
 * is hidden from screen readers and the keyboard. It pauses on hover/focus and becomes a plain scrollable row with reduced motion.
 */
export function PeopleStrip({ people }: { people: Person[] }) {
  const list = stripPeople(people);
  const row = (copy: boolean) => (
    <ul data-copy={copy ? "true" : undefined} aria-hidden={copy || undefined} className="flex shrink-0 gap-3 pr-3">
      {list.map((p) => (
        <li key={p.slug} className="w-44 shrink-0 md:w-56">
          <Link href={`/sexsiyyetler/${p.slug}/`} tabIndex={copy ? -1 : undefined} className="group block">
            <div className="aspect-[3/4] overflow-hidden bg-smoke">
              <img src={withBase(p.image!)} alt="" loading="lazy"
                className="h-full w-full object-cover grayscale transition duration-700 group-hover:scale-[1.03] group-hover:grayscale-0" />
            </div>
            <p className="caps mt-3 text-bone group-hover:text-sage">{p.name}</p>
            {p.years && <p className="caps mt-0.5 text-bone/45">{p.years}</p>}
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee overflow-hidden">
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
