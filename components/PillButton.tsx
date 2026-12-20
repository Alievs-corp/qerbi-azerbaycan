import Link from "next/link";
import type { ReactNode } from "react";

type Props = { href: string; children: ReactNode; onCream?: boolean; className?: string };

/** Outline pill in spaced capitals: cream on the wine background, wine on cream panels. */
export function PillButton({ href, children, onCream = false, className = "" }: Props) {
  const cls = `btn-line ${onCream ? "on-cream text-wine" : ""} ${className}`;
  return /^https?:/.test(href) ? (
    <a href={href} className={cls} target="_blank" rel="noopener noreferrer">{children}</a>
  ) : (
    <Link href={href} className={cls}>{children}</Link>
  );
}
