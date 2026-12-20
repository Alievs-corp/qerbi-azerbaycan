import Link from "next/link";
import type { TimelinePoint } from "@/lib/content";

// Points along the road, oldest at the bottom (x%, y% of the box). The SVG path passes through each.
const SPOTS = [
  [42, 90], [60, 73], [36, 56], [66, 39], [40, 23], [62, 7],
] as const;
const ROAD =
  "M46,100 C42,95 40,93 42,90 C46,83 62,78 60,73 C58,65 34,62 36,56 C38,49 66,45 66,39 C66,31 40,29 40,23 C40,16 62,13 62,7 C62,4 61,2 59,0";

/** The reference's mountain road: dated stops climbing toward the present. On small screens it is a plain list. */
export function RoadTimeline({ points }: { points: TimelinePoint[] }) {
  const stops = points.slice(0, SPOTS.length);
  return (
    <div className="relative lg:h-full lg:min-h-[34rem]">
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="road-draw absolute inset-0 hidden h-full w-full lg:block">
        <path d={ROAD} fill="none" stroke="#0f2a26" strokeOpacity="0.55" strokeWidth="14" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        <path d={ROAD} fill="none" stroke="#f3eea0" strokeOpacity="0.8" strokeWidth="1.5" strokeDasharray="6 7" vectorEffect="non-scaling-stroke" />
      </svg>
      <ol className="grid gap-5 lg:block">
        {stops.map((p, i) => {
          const [x, y] = SPOTS[i];
          const labelLeft = x > 50;
          return (
            <li key={p.year + p.label}
              style={{ "--x": `${x}%`, "--y": `${y}%`, animationDelay: `${0.6 + i * 0.35}s` } as React.CSSProperties}
              className="stop-in flex items-center gap-4 lg:absolute lg:left-[var(--x)] lg:top-[var(--y)] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:gap-0">
              <span className="shrink-0 rounded-full bg-nar px-3 py-1.5 font-display text-base leading-none text-white shadow-[0_0_0_4px_rgb(200_50_74/0.25)]">{p.year}</span>
              <Link href={`/meqaleler/${p.articleSlug}/`}
                className={`max-w-[15rem] text-[0.95rem] leading-snug text-paper hover:text-zeferan lg:absolute lg:w-56 lg:max-w-none ${labelLeft ? "lg:right-full lg:mr-4 lg:text-right" : "lg:left-full lg:ml-4"}`}>
                {p.label}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
