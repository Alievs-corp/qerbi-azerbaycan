import Link from "next/link";
import type { TimelinePoint } from "@/lib/content";

/** Dates along one thin line, oldest first; two per row on phones. */
export function Timeline({ points }: { points: TimelinePoint[] }) {
  return (
    <ol data-reveal="up" className="grid grid-cols-2 gap-y-10 border-t border-bone/20 md:grid-cols-3 lg:grid-cols-6">
      {points.map((p) => (
        <li key={p.year + p.label} className="relative pr-5 pt-6 before:absolute before:-top-[4px] before:left-0 before:size-[7px] before:rounded-full before:bg-sage">
          <span className="block text-[2.4rem] font-medium leading-none tracking-tight">{p.year}</span>
          <Link href={`/meqaleler/${p.articleSlug}/`} className="caps mt-3 block text-bone/65 hover:text-bone">
            {p.label}
          </Link>
        </li>
      ))}
    </ol>
  );
}
