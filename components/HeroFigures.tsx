"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";

type Props = { regions: number; people: number; from: number; to: number; timelineId: string };

const DURATION = 1100;
const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/**
 * The archive in three figures, each a way in. They count up once when they scroll into view; the server renders the
 * real numbers, so they are there without JavaScript, and the link names never change while the digits run.
 */
export function HeroFigures({ regions, people, from, to, timelineId }: Props) {
  const list = useRef<HTMLUListElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    if (reduced() || !list.current) return;
    let frame = 0;
    const count = () => {
      let start: number | undefined;
      const step = (now: number) => {
        start ??= now;
        const t = Math.min((now - start) / DURATION, 1);
        setProgress(1 - (1 - t) ** 3);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    if (typeof IntersectionObserver === "undefined") {
      count();
      return () => cancelAnimationFrame(frame);
    }
    // Same margin as RevealObserver, so the digits start as the row appears.
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      count();
    }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(list.current);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  const at = (a: number, b: number) => Math.round(a + (b - a) * progress);

  function glide(e: MouseEvent) {
    const target = document.getElementById(timelineId);
    if (!target || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduced() ? "auto" : "smooth" });
    target.focus({ preventScroll: true });
  }

  const figures = [
    { label: "Mahallar", href: "/mahallar/", value: `${regions}`, now: `${at(0, regions)}` },
    { label: "Şəxsiyyətlər", href: "/sexsiyyetler/", value: `${people}`, now: `${at(0, people)}` },
    { label: "Tarixin yolu", href: `#${timelineId}`, value: `${from} — ${to}`, now: `${from} — ${at(from, to)}`, onClick: glide },
  ];

  return (
    <ul ref={list} data-reveal="up" aria-label="Arxiv rəqəmlərlə" className="mt-10 grid max-w-4xl grid-cols-2 gap-x-5 gap-y-6 md:grid-cols-[1fr_1fr_1.7fr] md:gap-x-8">
      {figures.map(({ label, href, value, now, onClick }) => (
        <li key={href} className="last:col-span-2 md:last:col-span-1">
          <Link href={href} onClick={onClick} aria-label={`${label}: ${value}`} className="figure group block pt-4">
            <span data-figure="" className="block whitespace-nowrap text-[clamp(2.2rem,4vw,3.6rem)] font-medium leading-none tracking-tight tabular-nums">{now}</span>
            <span className="caps mt-3 flex items-center justify-between gap-3">
              <span className="nav-link">{label}</span>
              <span className="transition duration-300 group-hover:translate-x-1 group-hover:text-amber group-focus-visible:translate-x-1">→</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
