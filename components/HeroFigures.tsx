"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";

type Props = { regions: number; people: number; from: number; to: number; timelineId: string };

const DURATION = 1100;
const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/**
 * The archive in three figures, each a way in: the years across the top, the two counts under them.
 * They count up once when they scroll into view; the server renders the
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
    { label: "Tarixin yolu", href: `#${timelineId}`, value: `${from} — ${to}`, now: `${from} — ${at(from, to)}`, onClick: glide },
    { label: "Mahallar", href: "/mahallar/", value: `${regions}`, now: `${at(0, regions)}` },
    { label: "Şəxsiyyətlər", href: "/sexsiyyetler/", value: `${people}`, now: `${at(0, people)}` },
  ];

  return (
    <ul ref={list} data-reveal="up" aria-label="Arxiv rəqəmlərlə" className="grid max-w-xl grid-cols-2 gap-x-5 gap-y-4 md:gap-x-8 md:gap-y-6">
      {figures.map(({ label, href, value, now, onClick }) => (
        <li key={href} className="first:col-span-2">
          <Link href={href} onClick={onClick} aria-label={`${label}: ${value}`} className="figure block w-fit">
            <span data-figure="" className="block whitespace-nowrap text-[1.7rem] md:text-[clamp(2.2rem,4vw,3.6rem)] font-medium leading-none tracking-tight tabular-nums">{now}</span>
            <span className="caps nav-link mt-2 block max-md:text-[0.75rem] md:mt-3">{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
