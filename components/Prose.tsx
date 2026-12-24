import type { Block } from "@/lib/types";
import { photo } from "@/lib/photo";
import { Letters } from "./Letters";

/** Renders scraped content blocks; consecutive list items are grouped into one list. Each paragraph comes in as it is reached. */
export function Prose({ blocks, className = "" }: { blocks: Block[]; className?: string }) {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === "li") {
      const items: Block[] = [];
      while (i < blocks.length && blocks[i].type === "li") items.push(blocks[i++]);
      i--;
      out.push(<ul key={i}>{items.map((it, j) => <li key={j} data-reveal="rise">{it.text}</li>)}</ul>);
    } else if (b.type === "h2") out.push(<h2 key={i} data-reveal="letters" aria-label={b.text}><Letters text={b.text} /></h2>);
    else if (b.type === "h3") out.push(<h3 key={i} data-reveal="letters" aria-label={b.text}><Letters text={b.text} /></h3>);
    else if (b.type === "img") out.push(
      <figure key={i} data-reveal="rise">
        <img {...photo(b.src, "(min-width: 768px) 65vw, 100vw")} alt="" loading="lazy" />
        {b.text && <figcaption>{b.text}</figcaption>}
      </figure>,
    );
    else out.push(<p key={i} data-reveal="rise">{b.text}</p>);
  }
  return <div className={`prose-az ${className}`}>{out}</div>;
}
