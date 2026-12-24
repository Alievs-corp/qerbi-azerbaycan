"use client";

import { Children, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type Props = { label: string; children: ReactNode; interval?: number };

const arrow = "grid size-11 place-items-center rounded-full border border-ink/30 transition-colors duration-300 hover:border-amber hover:bg-amber hover:text-coal active:bg-amber aria-disabled:pointer-events-none aria-disabled:opacity-55";

/** Drawn, not typed: phones take the characters ← and → from fonts where the two can differ in size. */
const ArrowIcon = ({ back = false }: { back?: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`size-5 ${back ? "-scale-x-100" : ""}`}>
    <path d="M4 12h16m-6-6 6 6-6 6" />
  </svg>
);

/**
 * A row of cards shown a screenful at a time: arrows, dots and swiping instead of a scrollbar. It moves on by itself while in
 * view, waits under the mouse or keyboard focus, and stops for good once the visitor has moved it. Still a scrolling list
 * underneath, so touch, trackpad and Tab work as usual.
 */
export function CardSlider({ label, children, interval = 5000 }: Props) {
  const list = useRef<HTMLUListElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [atStart, setAtStart] = useState(true);
  const [used, setUsed] = useState(false);
  const [held, setHeld] = useState(false);

  const measure = useCallback(() => {
    const el = list.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card?.offsetWidth) return null;
    const width = card.offsetWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);
    const step = width * Math.max(1, Math.floor(el.clientWidth / width));
    const max = el.scrollWidth - el.clientWidth;
    return { el, step, max, pages: max > 4 ? Math.ceil((max - 4) / step) + 1 : 1 };
  }, []);

  const slide = useCallback((m: NonNullable<ReturnType<typeof measure>>, left: number) => {
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    m.el.scrollTo({ left: Math.max(0, Math.min(left, m.max)), behavior: calm ? "auto" : "smooth" });
  }, []);

  // Dots and the timer: to a page, going round after the last one.
  const go = useCallback((to: number) => {
    const m = measure();
    if (m) slide(m, (to % m.pages) * m.step);
  }, [measure, slide]);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const sync = () => {
      const m = measure();
      if (!m) return;
      setPages(m.pages);
      setAtStart(el.scrollLeft <= 4);
      setPage(el.scrollLeft >= m.max - 4 ? m.pages - 1 : Math.min(Math.round(el.scrollLeft / m.step), m.pages - 1));
    };
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => { el.removeEventListener("scroll", sync); window.removeEventListener("resize", sync); };
  }, [measure]);

  useEffect(() => {
    if (used || held || pages < 2 || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      const r = list.current?.getBoundingClientRect();
      if (r && !document.hidden && r.top < window.innerHeight && r.bottom > 0) go(page + 1);
    }, interval);
    return () => clearInterval(timer);
  }, [used, held, pages, page, interval, go]);

  const move = (to: number) => { setUsed(true); go(to); };
  // Arrows: a screenful from where the row is now, never round the ends, so each only ever moves its own way.
  const turn = (way: 1 | -1) => {
    setUsed(true);
    const m = measure();
    if (m) slide(m, m.el.scrollLeft + way * m.step);
  };
  return (
    <div role="group" aria-label={label} className="mx-auto mt-14 max-w-[90rem]"
      onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <ul ref={list} data-reveal="fade" onPointerDown={() => setUsed(true)} onWheel={(e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) setUsed(true); }}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {Children.map(children, (child, i) => (
          <li style={{ "--stagger": `${Math.min(i, 5) * 160}ms` } as CSSProperties} className="w-[60vw] shrink-0 snap-start sm:w-[15rem] lg:w-[16rem]">{child}</li>
        ))}
      </ul>
      <div className={`mt-8 flex items-center justify-between gap-6 ${pages < 2 ? "invisible" : ""}`}>
        <div className="flex">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" aria-label={`Slayd ${i + 1}`} aria-current={i === page || undefined} onClick={() => move(i)} className="group/dot grid h-8 place-items-center px-1">
              <span className={`block h-2 rounded-full transition-all duration-500 ${i === page ? "w-8 bg-amber" : "w-2 bg-ink/25 group-hover/dot:bg-ink/50"}`} />
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" aria-label="Əvvəlki" aria-disabled={atStart} onClick={() => turn(-1)} className={arrow}><ArrowIcon back /></button>
          <button type="button" aria-label="Növbəti" aria-disabled={page === pages - 1} onClick={() => turn(1)} className={arrow}><ArrowIcon /></button>
        </div>
      </div>
    </div>
  );
}
