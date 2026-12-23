import type { CSSProperties } from "react";

/**
 * A headline whose letters climb out from behind their baseline, left to right. Goes inside a [data-reveal="letters"]
 * heading, which needs the text as its aria-label too: loose letters would be read out one by one. Words stay whole when
 * lines wrap.
 */
export function Letters({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean).map((w) => Array.from(w));
  const starts = words.map((_, i) => words.slice(0, i).reduce((n, w) => n + w.length, 0));
  const total = words.reduce((n, w) => n + w.length, 0);
  // Long headlines run faster, so none takes much over a second.
  const step = Math.min(32, Math.round(900 / Math.max(total, 1)));
  return (
    <span aria-hidden="true" style={{ "--step": `${step}ms` } as CSSProperties}>
      {words.map((w, i) => (
        <span key={i}>
          {i > 0 && " "}
          <span className="ltr-word">
            {w.map((c, j) => <span key={j} className="ltr" style={{ "--c": starts[i] + j } as CSSProperties}>{c}</span>)}
          </span>
        </span>
      ))}
    </span>
  );
}
