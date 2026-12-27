import { getAd } from "@/lib/content";
import { AdMedia } from "./AdMedia";

/** A wide ad between two parts of a page, on white. Nothing when the place has no ad. */
export async function AdBanner({ place, className = "py-10 md:py-12" }: { place: string; className?: string }) {
  const ad = await getAd(place);
  if (!ad) return null;
  return (
    <aside aria-label="Reklam" className={`wide-ad light px-5 md:px-10 ${className}`}>
      <div className="mx-auto max-w-[90rem]"><AdMedia key={ad.id} ad={ad} shape="wide" /></div>
    </aside>
  );
}
