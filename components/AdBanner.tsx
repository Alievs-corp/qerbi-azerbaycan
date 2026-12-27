import type { AdPlace } from "@/lib/ads";
import { getAd } from "@/lib/content";
import { AdMedia } from "./AdMedia";

/** A wide ad between two parts of a page, on white. Nothing when the place has no ad. */
export async function AdBanner({ place }: { place: AdPlace }) {
  const ad = await getAd(place);
  if (!ad) return null;
  return (
    <aside aria-label="Reklam" className="light px-5 py-10 md:px-10 md:py-14">
      <div className="mx-auto max-w-[90rem]"><AdMedia key={ad.id} ad={ad} shape="wide" /></div>
    </aside>
  );
}
