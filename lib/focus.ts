/** The part of a landscape that must stay in view when the photo fills a frame of another shape. */
const FOCUS: Record<string, string> = {
  "/media/landscapes/hero-1.jpg": "100% 40%", // the person sitting at the right edge
};

/** Style for a cover photo: crops, and zooms, around its focus. */
export function focusStyle(src: string): { objectPosition?: string; transformOrigin?: string } {
  const at = FOCUS[src];
  return at ? { objectPosition: at, transformOrigin: at } : {};
}
