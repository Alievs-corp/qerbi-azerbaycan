import Link from "next/link";
import type { TimelinePoint } from "@/lib/content";

/** Dates along one thin line, oldest first; two per row on phones. The link covers its whole column, year included. */
export function Timeline({ points }: { points: TimelinePoint[] }) {
  return (
    <ol data-reveal="up" className="grid grid-cols-2 gap-y-10 border-t border-bone/40 md:grid-cols-3 lg:grid-cols-6">
      {points.map((p) => (
        <li key={p.year + p.label} className="group relative pr-5 pt-6 before:absolute before:-top-[4px] before:left-0 before:size-[7px] before:rounded-full before:bg-amber">
          <span className="nav-link block text-[2.4rem] font-medium leading-none tracking-tight">{p.year}</span>
          <Link href={`/meqaleler/${p.articleSlug}/`} className="nav-link caps mt-3 block text-bone/90 after:absolute after:inset-0">
            {p.label}
          </Link>
        </li>
      ))}
    </ol>
  );
}
