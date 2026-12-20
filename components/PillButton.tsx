import Link from "next/link";
import type { ReactNode } from "react";

type Props = { href: string; children: ReactNode; variant?: "bright" | "dark"; className?: string };

/** Primary action: a rounded pill, saffron on dark backgrounds, green on paper. */
export function PillButton({ href, children, variant = "bright", className = "" }: Props) {
  const colors = variant === "bright" ? "bg-zeferan text-ink hover:bg-white" : "bg-pine text-paper hover:bg-[var(--acc)] hover:text-[var(--on-acc)]";
  const external = /^https?:/.test(href);
  const cls = `inline-flex items-center gap-3 rounded-full px-7 py-3.5 text-[0.95rem] font-bold transition-colors ${colors} ${className}`;
  return external ? (
    <a href={href} className={cls} target="_blank" rel="noopener noreferrer">{children}</a>
  ) : (
    <Link href={href} className={cls}>{children}</Link>
  );
}
