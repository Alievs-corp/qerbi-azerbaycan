import { getAd } from "@/lib/content";
import { AdMedia } from "./AdMedia";

/** A wide ad between two parts of a page, on white. Nothing when the place has no ad. Class names and labels avoid the words ad blockers look for. */
export async function AdBanner({ place, className = "py-10 md:py-12" }: { place: string; className?: string }) {
  const ad = await getAd(place);
  if (!ad) return null;
  return (
    <aside aria-labelledby={`yer-${place}`} className={`enli-yer light px-5 md:px-10 ${className}`}>
      <span id={`yer-${place}`} className="sr-only">Reklam</span>
      <div className="mx-auto max-w-[90rem]"><AdMedia key={ad.id} ad={ad} shape="wide" /></div>
    </aside>
  );
}
