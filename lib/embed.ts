import { youtubeId } from "./youtube";

export const EMBED_LABELS = { youtube: "YouTube", tiktok: "TikTok", instagram: "Instagram", facebook: "Facebook" } as const;
export type Embed = {
  network: keyof typeof EMBED_LABELS;
  /** The video's page on its network; this is what the database keeps */
  url: string;
  /** Upright (9:16) rather than 16:9 */
  upright: boolean;
  /** The network starts it by itself, silently; the others wait for a press on their own button */
  autoplay: boolean;
};

const urlOf = (link: string) => {
  const s = link.trim();
  const full = /^https?:\/\//i.test(s) ? s : `https://${s}`;
  return URL.canParse(full) ? new URL(full) : null;
};
const isAt = (url: URL, host: string) => url.hostname === host || url.hostname.endsWith(`.${host}`);

/** The video behind a link from YouTube, TikTok, Instagram or Facebook, or null. */
export function parseEmbed(link: string): Embed | null {
  const url = urlOf(link);
  if (!url) return null;
  const yt = youtubeId(link);
  if (yt) {
    const upright = url.pathname.startsWith("/shorts/");
    return { network: "youtube", url: upright ? `https://www.youtube.com/shorts/${yt}` : `https://www.youtube.com/watch?v=${yt}`, upright, autoplay: true };
  }
  if (isAt(url, "tiktok.com")) {
    const m = url.pathname.match(/^\/(@[\w.-]*)\/video\/(\d{5,25})\/?$/);
    return m && { network: "tiktok", url: `https://www.tiktok.com/${m[1]}/video/${m[2]}`, upright: true, autoplay: true };
  }
  if (isAt(url, "instagram.com")) {
    const m = url.pathname.match(/^\/(?:[\w.]+\/)?(?:p|reel|reels|tv)\/([\w-]{5,40})\/?$/);
    return m && { network: "instagram", url: `https://www.instagram.com/p/${m[1]}/`, upright: true, autoplay: false };
  }
  if (isAt(url, "facebook.com")) {
    const watch = /^\/watch\/?$/.test(url.pathname) ? url.searchParams.get("v") : null;
    if (watch && /^\d{5,25}$/.test(watch)) return { network: "facebook", url: `https://www.facebook.com/watch/?v=${watch}`, upright: false, autoplay: false };
    const reel = url.pathname.match(/^\/reel\/(\d{5,25})\/?$/);
    if (reel) return { network: "facebook", url: `https://www.facebook.com/reel/${reel[1]}`, upright: true, autoplay: false };
    const m = url.pathname.match(/^\/([\w.-]+)\/videos\/(?:[^/]+\/)?(\d{5,25})\/?$/);
    return m && { network: "facebook", url: `https://www.facebook.com/${m[1]}/videos/${m[2]}/`, upright: false, autoplay: false };
  }
  return null;
}

/** Address of the network's own player. With `auto` the video starts by itself, silently, and repeats; without it the player shows its controls. */
export function playerSrc(e: Embed, auto: boolean): string {
  const id = e.url.replace(/\/$/, "").split(/[/=]/).pop()!;
  const on = auto ? "1" : "0", off = auto ? "0" : "1";
  switch (e.network) {
    case "youtube":
      return `https://www.youtube-nocookie.com/embed/${id}?${new URLSearchParams({ autoplay: on, mute: "1", loop: "1", playlist: id, controls: off, playsinline: "1", rel: "0" })}`;
    case "tiktok":
      return `https://www.tiktok.com/player/v1/${id}?${new URLSearchParams({ autoplay: on, loop: "1", controls: off, description: "0", music_info: "0", rel: "0" })}`;
    case "instagram":
      return `https://www.instagram.com/p/${id}/embed/`;
    case "facebook":
      return `https://www.facebook.com/plugins/video.php?${new URLSearchParams({ href: e.url, show_text: "false", mute: "1" })}`;
  }
}

const SHORT = [/^(vm|vt)\.tiktok\.com\//, /^(www\.|m\.)?tiktok\.com\/t\//, /^(www\.)?fb\.watch\//, /^(www\.|m\.)?facebook\.com\/share\//, /^(www\.)?instagram\.com\/share\//];
const FAMILY = ["tiktok.com", "fb.watch", "facebook.com", "instagram.com"];

/** The full address behind a short "share" link of a phone app, for `parseEmbed`. Any other link, or one that leads nowhere, comes back as it is. Only the networks' own sites are asked. */
export async function fullLink(link: string): Promise<string> {
  let url = urlOf(link);
  if (!url || !SHORT.some((r) => r.test(url!.hostname + url!.pathname))) return link;
  try {
    for (let hop = 0; hop < 4; hop++) {
      if (!FAMILY.some((h) => isAt(url!, h)) || url.port) return link;
      url.protocol = "https:";
      const res: Response = await fetch(url, { redirect: "manual", headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(5000) });
      void res.body?.cancel();
      const next: string | null = res.headers.get("location");
      if (!next) return link;
      url = new URL(next, url);
      if (parseEmbed(url.href)) return url.href;
    }
  } catch {
    // Not reachable: the form then asks for the full link.
  }
  return link;
}
