import { youtubeLink } from "@/lib/youtube";

export type YoutubeItem = { youtubeId: string; title?: string; place?: string; description?: string };

/** YouTube videos as plain links: a click opens YouTube in a new tab, and nothing is loaded from it before that. */
export function YoutubeLinks({ items, className = "" }: { items: YoutubeItem[]; className?: string }) {
  return (
    <ul className={`max-w-4xl border-b border-bone/20 ${className}`}>
      {items.map((v) => (
        <li key={v.youtubeId} data-reveal="rise" className="border-t border-bone/20">
          <a href={youtubeLink(v.youtubeId)} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 py-5">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-bone/70 transition-colors duration-300 group-hover:text-amber">
              <rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3z" />
            </svg>
            <span className="min-w-0 flex-1">
              <span className="block break-words font-display text-xl transition-colors duration-300 group-hover:text-amber">{v.title ?? "YouTube-da bax"}</span>
              {v.place && <span className="caps mt-1 block opacity-70">{v.place}</span>}
              {v.description && <span className="mt-1 block whitespace-pre-line text-[0.95rem] text-bone/70">{v.description}</span>}
              <span className="mt-1 block break-all text-sm text-bone/70 underline underline-offset-4">youtu.be/{v.youtubeId}</span>
              <span className="sr-only"> (yeni pəncərədə açılır)</span>
            </span>
            <span aria-hidden="true" className="shrink-0 text-xl text-bone/70 transition-colors duration-300 group-hover:text-amber">↗</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
