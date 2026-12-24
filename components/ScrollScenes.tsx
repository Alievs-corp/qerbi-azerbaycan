"use client";

import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type ReactNode } from "react";

export type Scene = { key: string; content: ReactNode; /** id for links that lead to this scene */ anchor?: string };

/** How far the page scrolls for each scene, in hundredths of the screen height. */
const STEP = 55;

/**
 * Several photo sections shown as one: the screen stays put while the page scrolls, and each photo and its text give way to
 * the next. Until the script runs, with reduced motion, or where a text would not fit the screen, they are ordinary sections
 * one under another. The text of each needs the class `scene-text`.
 */
export function ScrollScenes({ scenes }: { scenes: Scene[] }) {
  const box = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLSpanElement>(null);
  const [pinned, setPinned] = useState(false);
  const [active, setActive] = useState(0);
  const count = scenes.length;

  // Pin only if every text fits between the header and the foot of the screen.
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const check = () => {
      if (!screen.current) return;
      const room = screen.current.offsetHeight - (window.innerWidth < 768 ? 120 : 150);
      setPinned(!calm.matches && [...el.querySelectorAll<HTMLElement>(".scene-text")].every((t) => t.offsetHeight <= room));
    };
    const ro = new ResizeObserver(check);
    ro.observe(screen.current!);
    el.querySelectorAll(".scene-text").forEach((t) => ro.observe(t));
    calm.addEventListener("change", check);
    return () => { ro.disconnect(); calm.removeEventListener("change", check); };
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!pinned || !el) return;
    const follow = () => {
      // Leaving the page scrolls it once more, when the parts are already gone.
      if (!screen.current) return;
      const at = Math.min(Math.max(-el.getBoundingClientRect().top / (el.offsetHeight - screen.current.offsetHeight), 0), 1) * count;
      setActive(Math.min(Math.floor(at), count - 1));
    };
    follow();
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", follow);
    return () => { window.removeEventListener("scroll", follow); window.removeEventListener("resize", follow); };
  }, [pinned, count]);

  // The text of the new scene comes in with the same motion as everywhere else.
  const before = useRef(0);
  useEffect(() => {
    if (!pinned || before.current === active) return;
    before.current = active;
    const parts = box.current!.querySelectorAll(`.scene:nth-of-type(${active + 1}) [data-reveal]`);
    parts.forEach((p) => p.removeAttribute("data-shown"));
    void box.current!.offsetHeight;
    parts.forEach((p) => p.setAttribute("data-shown", ""));
  }, [pinned, active]);

  // Tab reaches links of scenes that are not up yet: go there.
  const onFocus = (e: FocusEvent) => {
    const i = [...box.current!.querySelectorAll(".scene")].findIndex((s) => s.contains(e.target));
    if (!pinned || i < 0 || i === active) return;
    const el = box.current!;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + ((i + 0.5) / count) * (el.offsetHeight - screen.current!.offsetHeight) });
  };

  return (
    <div ref={box} className="scenes relative bg-coal" data-pinned={pinned || undefined} onFocus={onFocus} style={pinned ? { height: `${100 + count * STEP}svh` } : undefined}>
      <span ref={screen} aria-hidden="true" className="pointer-events-none invisible absolute h-svh w-px" />
      {pinned && scenes.map((s, i) => s.anchor && (
        <span key={s.key} id={s.anchor} tabIndex={-1} className="absolute left-0 outline-none" style={{ top: `calc((100% - 100svh) * ${(i + 0.4) / count})` }} />
      ))}
      <div className={pinned ? "sticky top-0 h-svh overflow-clip" : undefined}>
        {scenes.map((s, i) => (
          <div key={s.key} id={pinned ? undefined : s.anchor} tabIndex={!pinned && s.anchor ? -1 : undefined} className="scene outline-none"
            style={{ "--from": `${Math.max(i - 0.5, 0) * 100 / count}%`, "--to": `${Math.min(i + 1.5, count) * 100 / count}%` } as CSSProperties}
            data-up={i <= active || undefined} data-live={i === active || undefined}>
            {s.content}
          </div>
        ))}
      </div>
    </div>
  );
}
