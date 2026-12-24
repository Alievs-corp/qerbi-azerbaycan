import type { ReactNode } from "react";
import type { SocialLink } from "@/lib/social";

const ICONS: Record<SocialLink["network"], ReactNode> = {
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17 7h.01" /></>,
  facebook: <path d="M17 3h-3a4 4 0 0 0-4 4v3H7v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z" />,
  youtube: <><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3z" /></>,
  tiktok: <path d="M10 11a4.5 4.5 0 1 0 4 4.5V3c.3 3 2.2 5 5 5" />,
  telegram: <path d="M21 4 3 11l6 2.5L11.5 20 21 4zM9 13.5 21 4" />,
  other: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" /></>,
};

/** The project's social networks as buttons; nothing at all while no link is saved. */
export function SocialLinks({ links, className = "" }: { links: SocialLink[]; className?: string }) {
  if (!links.length) return null;
  return (
    <ul aria-label="Sosial şəbəkələr" className={`flex flex-wrap gap-2 ${className}`}>
      {links.map((l) => (
        <li key={l.network}>
          <a href={l.url} target="_blank" rel="noopener noreferrer" className="btn-line">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[l.network]}</svg>
            {/* Names are not Azerbaijani: in capitals they keep "I" instead of "İ". */}
            <span lang="en">{l.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
