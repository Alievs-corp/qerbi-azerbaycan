"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const clean = (path: string) => path.replace(/\/+$/, "") || "/";

/** A line across the top from the moment an internal link is clicked until its page is up, so a click never seems lost. */
export function NavProgress() {
  const path = usePathname();
  // The page the click was made on; once the path differs, the new page is here and the line goes.
  const [from, setFrom] = useState<string | null>(null);

  useEffect(() => {
    let giveUp: ReturnType<typeof setTimeout>;
    // Capture phase: next/link cancels the click, so later listeners could not tell it from a cancelled one.
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a?.href || (a.target && a.target !== "_self")) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || clean(url.pathname) === clean(location.pathname)) return;
      setFrom(path);
      clearTimeout(giveUp);
      giveUp = setTimeout(() => setFrom(null), 20000);
    };
    document.addEventListener("click", onClick, true);
    return () => { document.removeEventListener("click", onClick, true); clearTimeout(giveUp); };
  }, [path]);

  return from === path ? <div role="progressbar" aria-label="Səhifə yüklənir" className="nav-progress" /> : null;
}
