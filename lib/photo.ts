import { getImageProps } from "next/image";
import { withBase } from "./base";

type PhotoProps = { src: string; srcSet?: string; sizes?: string };

/** Folders the image optimizer may read; next.config.ts allows the same ones. */
const OWN = /^\/(media|uploads)\//;

/** The width of a cover photo that fills the window. */
export const FULL_WIDTH = "100vw";

/**
 * Attributes for an <img>: the browser picks a copy that fits `sizes`, the width the photo is shown at. Links to the full
 * photo still open the original. Photos from other sites are left alone.
 */
export function photo(src: string, sizes: string): PhotoProps {
  if (!OWN.test(src)) return { src: withBase(src) };
  const { srcSet } = getImageProps({ src, alt: "", fill: true, sizes }).props;
  return { sizes, srcSet, src: withBase(src) };
}
