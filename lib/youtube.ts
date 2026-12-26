const HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "www.youtube-nocookie.com"]);

/** The video code in a YouTube link of any usual shape (watch, youtu.be, shorts, live, embed), or null. */
export function youtubeId(link: string): string | null {
  const s = link.trim();
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
  } catch {
    return null;
  }
  const code = url.hostname === "youtu.be" ? url.pathname.slice(1).replace(/\/$/, "")
    : !HOSTS.has(url.hostname) ? null
    : url.searchParams.get("v") ?? url.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)\/?$/)?.[1];
  return code && /^[\w-]{11}$/.test(code) ? code : null;
}

export const youtubeLink = (id: string) => `https://www.youtube.com/watch?v=${id}`;
/** Video codes as the links the admin edits, one per line. */
export const youtubeLines = (ids: string[]) => ids.map(youtubeLink).join("\n");
export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const youtubePlayer = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
