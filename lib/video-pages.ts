import { isGroup, NAV, type NavLink } from "./nav";

/** Every page a video can be shown on: the home page and the menu, grouped as in the menu. */
export const VIDEO_PAGES: { group?: string; pages: NavLink[] }[] = [
  { pages: [{ label: "Ana səhifə", href: "/" }, ...NAV.filter((i): i is NavLink => !isGroup(i))] },
  ...NAV.filter(isGroup).map((g) => ({ group: g.label, pages: g.children })),
];

/** Ticked for a new video; the database gives the same to a video saved without any. */
export const DEFAULT_VIDEO_PAGES = ["/", "/foto-video/"];

const PATHS = new Set(VIDEO_PAGES.flatMap((g) => g.pages.map((p) => p.href)));
export const isVideoPage = (path: string) => PATHS.has(path);
