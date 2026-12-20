import type { ReactNode } from "react";

type Props = {
  text: string;
  /** Character indices (in `text`) rendered as italic swash letters. Default: first letter of each word of 5+ letters. */
  accents?: number[];
  as?: "h1" | "h2";
  tone?: "light" | "dark";
  className?: string;
};

function defaultAccents(text: string): number[] {
  const out: number[] = [];
  for (const m of text.matchAll(/\p{L}+/gu)) if (m[0].length >= 5) out.push(m.index!);
  return out;
}

/** Big poster-style serif title: upright capitals with a few italic letters, as in the reference design. */
export function DisplayTitle({ text, accents, as: Tag = "h2", tone = "light", className = "" }: Props) {
  const marks = new Set(accents ?? defaultAccents(text));
  const parts: ReactNode[] = [];
  let run = "";
  // Iterate the original string so indices match `accents`; uppercase per character.
  Array.from(text).forEach((ch, i) => {
    const up = ch.toLocaleUpperCase("az");
    if (marks.has(i)) {
      if (run) parts.push(run);
      run = "";
      parts.push(<em key={i} className="display-accent">{up}</em>);
    } else run += up;
  });
  if (run) parts.push(run);
  return (
    <Tag aria-label={text} className={`display-title ${tone === "dark" ? "text-ink" : "text-chamomile"} ${className}`}>
      <span aria-hidden="true">{parts}</span>
    </Tag>
  );
}
