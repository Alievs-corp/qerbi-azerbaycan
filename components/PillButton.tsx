import Link from "next/link";
import type { ReactNode } from "react";

type Props = { href: string; children: ReactNode; onLight?: boolean; className?: string };

/** Outline pill in small capitals: bone on the dark site, ink on light bands. */
export function PillButton({ href, children, onLight = false, className = "" }: Props) {
  const cls = `btn-line ${onLight ? "on-light" : ""} ${className}`;
  return /^https?:/.test(href) ? (
    <a data-reveal="rise" href={href} className={cls} target="_blank" rel="noopener noreferrer">{children}</a>
  ) : (
    <Link data-reveal="rise" href={href} className={cls}>{children}</Link>
  );
}
