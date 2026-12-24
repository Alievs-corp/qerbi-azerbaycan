"use client";

import { useEffect, useState } from "react";
import { withBase } from "@/lib/base";

/** "12 baxış". Counts the opening once per browser tab, so a refresh does not add to it. */
export function ViewCount({ slug, initial }: { slug: string; initial: number }) {
  const [views, setViews] = useState(initial);
  useEffect(() => {
    const key = `viewed:${slug}`;
    // Storage can be blocked by the browser; the opening is then simply counted.
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
    fetch(withBase(`/api/views/${slug}/`), { method: "POST" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        setViews(((await res.json()) as { views: number }).views);
      })
      .catch(() => {
        try { sessionStorage.removeItem(key); } catch {}
      });
  }, [slug]);
  return <span className="chip">{views} baxış</span>;
}
