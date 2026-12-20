import Link from "next/link";
import type { ReactNode } from "react";

type Props = { href: string; children: ReactNode; variant?: "yellow" | "dark"; className?: string };

/** Primary action styled as a notched admission ticket. */
export function TicketButton({ href, children, variant = "yellow", className = "" }: Props) {
  const colors = variant === "yellow" ? "bg-chamomile text-pine hover:bg-white" : "bg-pine text-chamomile hover:bg-teal";
  const external = /^https?:/.test(href);
  const cls = `ticket inline-flex items-center gap-3 px-7 py-3.5 font-sans text-[0.95rem] font-semibold tracking-wide transition-colors ${colors} ${className}`;
  return external ? (
    <a href={href} className={cls} target="_blank" rel="noopener noreferrer">{children}</a>
  ) : (
    <Link href={href} className={cls}>{children}</Link>
  );
}
