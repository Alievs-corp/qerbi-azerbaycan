import type { Block } from "@/lib/types";

/** Renders scraped content blocks; consecutive list items are grouped into one list. */
export function Prose({ blocks, className = "" }: { blocks: Block[]; className?: string }) {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === "li") {
      const items: Block[] = [];
      while (i < blocks.length && blocks[i].type === "li") items.push(blocks[i++]);
      i--;
      out.push(<ul key={i}>{items.map((it, j) => <li key={j}>{it.text}</li>)}</ul>);
    } else if (b.type === "h2") out.push(<h2 key={i}>{b.text}</h2>);
    else if (b.type === "h3") out.push(<h3 key={i}>{b.text}</h3>);
    else out.push(<p key={i}>{b.text}</p>);
  }
  return <div data-reveal="fade" className={`prose-az ${className}`}>{out}</div>;
}
