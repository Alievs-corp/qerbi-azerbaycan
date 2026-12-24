/** Social network links. Typed in the admin panel (/admin/elaqe/); an empty one is not shown on the site. */
export const NETWORKS = {
  instagram: { label: "Instagram", hosts: ["instagram.com"], example: "https://www.instagram.com/hesab_adi" },
  facebook: { label: "Facebook", hosts: ["facebook.com", "fb.com"], example: "https://www.facebook.com/sehife_adi" },
  youtube: { label: "YouTube", hosts: ["youtube.com", "youtu.be"], example: "https://www.youtube.com/@kanal_adi" },
  tiktok: { label: "TikTok", hosts: ["tiktok.com"], example: "https://www.tiktok.com/@hesab_adi" },
  telegram: { label: "Telegram", hosts: ["t.me", "telegram.me"], example: "https://t.me/kanal_adi" },
} as const;

export type Network = keyof typeof NETWORKS;
export const NETWORK_KEYS = Object.keys(NETWORKS) as Network[];

/** `otherSocial` is a link to any network that is not in the list. */
export type SocialKey = Network | "otherSocial";
export const SOCIAL_KEYS: SocialKey[] = [...NETWORK_KEYS, "otherSocial"];
export type Socials = Record<SocialKey, string>;
export const NO_SOCIALS: Socials = { instagram: "", facebook: "", youtube: "", tiktok: "", telegram: "", otherSocial: "" };

export type SocialLink = { network: Network | "other"; label: string; url: string };

const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");

/** "instagram.com/ad" → "https://instagram.com/ad"; null when it is not a link to a page of `network` (or, without one, of any site). */
export function socialUrl(typed: string, network?: Network): string | null {
  const s = typed.trim();
  if (/[\s"'<>]/.test(s)) return null;
  const full = /^[a-z][a-z\d+.-]*:/i.test(s) ? s.replace(/^http:/i, "https:") : `https://${s}`;
  if (!URL.canParse(full)) return null;
  const url = new URL(full);
  if (url.protocol !== "https:" || url.username || url.password || !url.hostname.includes(".")) return null;
  if (network) {
    const known = NETWORKS[network].hosts.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`));
    // The network's own front page is not the project's account.
    if (!known || (url.pathname === "/" && !url.search)) return null;
  }
  return url.href;
}

/** The links that are filled in, in a fixed order. */
export function socialLinks(s: Socials): SocialLink[] {
  const links: SocialLink[] = NETWORK_KEYS.filter((k) => s[k]).map((k) => ({ network: k, label: NETWORKS[k].label, url: s[k] }));
  if (s.otherSocial) links.push({ network: "other", label: hostOf(s.otherSocial), url: s.otherSocial });
  return links;
}
