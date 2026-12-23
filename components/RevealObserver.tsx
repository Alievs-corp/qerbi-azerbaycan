"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

declare global { interface Window { __motion?: boolean } }

/**
 * Runs in <head> before the first paint: html.js lets the stylesheet hide what will animate in. If the page never
 * hydrates, the class goes away again and all text is visible.
 */
export const MOTION_SCRIPT =
  'document.documentElement.classList.add("js");setTimeout(function(){window.__motion||document.documentElement.classList.remove("js")},5000)';

/** Adds data-shown to every [data-reveal] block as it scrolls into view, including blocks added later. */
export function RevealObserver() {
  const path = usePathname();
  useEffect(() => {
    window.__motion = true;
    const show = (el: Element) => el.setAttribute("data-shown", "");
    const pending = () => document.querySelectorAll("[data-reveal]:not([data-shown])");
    if (typeof IntersectionObserver === "undefined") {
      pending().forEach(show);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        // Blocks above the viewport (restored scroll, anchor links) are simply there.
        if (!e.isIntersecting && e.boundingClientRect.bottom > 0) continue;
        show(e.target);
        io.unobserve(e.target);
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    const watch = () => pending().forEach((el) => io.observe(el));
    watch();
    const added = new MutationObserver(watch);
    added.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); added.disconnect(); };
  }, [path]);
  return null;
}
