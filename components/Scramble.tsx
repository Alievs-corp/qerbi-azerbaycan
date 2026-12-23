"use client";

import { useEffect, useRef } from "react";

const LETTERS = "ABCÇDEƏFGĞHXIİKQLMNOÖPRSŞTUÜVYZ";
const RUN = 7;

/** Short copy that types itself in behind a few random letters. The real text keeps the layout and is what gets read out. */
export function Scramble({ text, duration = 1100 }: { text: string; duration?: number }) {
  const root = useRef<HTMLSpanElement>(null);
  const fx = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current, over = fx.current;
    if (!el || !over) return;
    const finish = () => { over.textContent = ""; el.setAttribute("data-scramble", "done"); };
    if (typeof IntersectionObserver === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    let frame = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      let start = 0;
      const tick = (now: number) => {
        start ||= now;
        const at = Math.floor(((now - start) / duration) * text.length);
        if (at >= text.length) return finish();
        const noise = text.slice(at, at + RUN).replace(/\S/g, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]);
        over.textContent = text.slice(0, at) + noise;
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, [text, duration]);

  return (
    <span ref={root} className="scramble block">
      <span className="scr-real">{text}</span>
      <span ref={fx} aria-hidden="true" className="scr-fx" />
    </span>
  );
}
