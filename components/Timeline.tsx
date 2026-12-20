import Link from "next/link";
import type { TimelinePoint } from "@/lib/content";

/** Dates along one gold line, oldest first; two per row on phones. */
export function Timeline({ points }: { points: TimelinePoint[] }) {
  return (
    <ol className="grid grid-cols-2 gap-y-10 border-t border-cream/25 md:grid-cols-3 lg:grid-cols-6">
      {points.map((p) => (
        <li key={p.year + p.label} className="relative pr-5 pt-6 before:absolute before:-top-[5px] before:left-0 before:size-2.5 before:rounded-full before:bg-gold">
          <span className="block font-display text-4xl leading-none text-gold">{p.year}</span>
          <Link href={`/meqaleler/${p.articleSlug}/`} className="mt-2 block text-[0.95rem] leading-snug text-cream/80 hover:text-cream hover:underline">
            {p.label}
          </Link>
        </li>
      ))}
    </ol>
  );
}
