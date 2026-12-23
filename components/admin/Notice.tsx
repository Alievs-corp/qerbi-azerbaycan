"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

/** "Saved" / "deleted" message after an admin action. The action puts the time in the address, so every save shows it anew. */
export function Notice() {
  const params = useSearchParams();
  const saved = params.get("saxlandi");
  const deleted = params.get("silindi");
  if (!saved && !deleted) return null;
  return <Message key={saved ?? deleted} text={saved ? "Yadda saxlandı" : "Silindi"} />;
}

function Message({ text }: { text: string }) {
  const [shown, setShown] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShown(false), 6000);
    return () => clearTimeout(t);
  }, []);
  return shown ? <p role="status" className="fixed bottom-5 right-5 z-50 bg-pine px-5 py-3 font-semibold text-paper shadow-lg">✓ {text}</p> : null;
}
